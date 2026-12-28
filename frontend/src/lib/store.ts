import fs from "fs";
import path from "path";
import { del, get, list, put } from "@vercel/blob";
import { normalizeRequestStatus, type RequestStatus } from "@/lib/status";
import type { DocumentMeta } from "@/lib/order";

/**
 * Persistence for service requests + the trending banner.
 *
 * Two backends, chosen by environment (server-only — never import this
 * from a client component):
 *
 * 1. Supabase (production): when SUPABASE_SERVICE_ROLE_KEY is set together
 *    with SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL as the URL fallback),
 *    reads/writes go to PostgREST tables `service_requests` and
 *    `site_settings` (see frontend/supabase/schema.sql) using the
 *    service-role key, which bypasses RLS. The service-role key is read
 *    ONLY from SUPABASE_SERVICE_ROLE_KEY — never from a NEXT_PUBLIC_*
 *    variable, which would ship it to the browser.
 *
 * 2. Local JSON file (development): frontend/data/db.json. Used when
 *    Supabase is not configured and the filesystem is persistent.
 *
 * On Vercel production without Supabase the filesystem is ephemeral, so
 * writes would silently vanish. Instead of fake success, write
 * operations throw StoreUnavailableError and the API routes return an
 * honest 500. Reads degrade gracefully: the admin list is empty and the
 * public trending banner falls back to the default below.
 */

export type ServiceRequest = {
  id: string;
  /** Human-friendly order reference shown to the customer (DH360-…). */
  reference?: string;
  name: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  /** Catalogue service id when ordered via /order ("" for legacy leads). */
  serviceId?: string;
  service: string;
  note: string;
  deadline?: string;
  /** Allowlisted service-specific information from the order form. */
  extraFields?: Record<string, string>;
  /** Document metadata; `uploaded` is true only for real server storage. */
  documents?: DocumentMeta[];
  /**
   * Order source. Website orders are "website" (or unset on old records).
   * Facebook/manual orders are recorded by the admin himself with
   * separate accounting fields below — admin-only, never accepted from
   * the public order API and never returned by the status lookup.
   */
  source?: string;
  totalAmount?: number;
  advancePaid?: number;
  paymentMethod?: string;
  paymentStatus?: string;
  /** ISO delivery date+time for manual orders. */
  deliveryAt?: string;
  status: RequestStatus;
  createdAt: string;
};

export type TrendingBanner = {
  badgeBn: string;
  badgeEn: string;
  seasonBn: string;
  seasonEn: string;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  href: string;
};

export type Database = {
  requests: ServiceRequest[];
  trending: TrendingBanner;
};

export const DEFAULT_TRENDING: TrendingBanner = {
  badgeBn: "চলমান ট্রেন্ডিং আবেদন",
  badgeEn: "TRENDING NOW",
  seasonBn: "ভর্তি ২০২৬–২৭",
  seasonEn: "Admission 2026–27",
  titleBn: "জাতীয় বিশ্ববিদ্যালয় অনার্স ভর্তি",
  titleEn: "NU Honours Admission",
  subtitleBn: "কলেজ চয়েস ও অনলাইন আবেদন চলছে",
  subtitleEn: "College choice & online form open",
  href: "/admissions/national-university",
};

const TRENDING_KEYS = Object.keys(DEFAULT_TRENDING) as (keyof TrendingBanner)[];

/** Thrown when no durable backend is available for a write. */
export class StoreUnavailableError extends Error {
  constructor() {
    super(
      "No durable storage configured. Connect a private Vercel Blob " +
        "store (BLOB_READ_WRITE_TOKEN) or set SUPABASE_URL and " +
        "SUPABASE_SERVICE_ROLE_KEY."
    );
    this.name = "StoreUnavailableError";
  }
}

export type StorageMode = "supabase" | "blob" | "file" | "unavailable";

/** Vercel Blob (private store) configured via BLOB_READ_WRITE_TOKEN. */
export function blobConfigured(): boolean {
  return Boolean((process.env.BLOB_READ_WRITE_TOKEN || "").trim());
}

export type SupabaseConfig = { url: string; serviceRoleKey: string };

export function supabaseConfig(): SupabaseConfig | null {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "")
    .trim()
    .replace(/\/+$/, "");
  // Server-only secret: deliberately NOT read from any NEXT_PUBLIC_* var.
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !serviceRoleKey) return null;
  return { url, serviceRoleKey };
}

function isEphemeralProduction(): boolean {
  return process.env.NODE_ENV === "production" && Boolean(process.env.VERCEL);
}

export function storageMode(): StorageMode {
  if (supabaseConfig()) return "supabase";
  if (blobConfigured()) return "blob";
  return isEphemeralProduction() ? "unavailable" : "file";
}

/* ------------------------------------------------------------------ */
/* Vercel Blob (private store) backend                                 */
/* One private JSON blob per order: orders/<id>.json — no shared-file  */
/* race, never a public URL. Documents live under documents/<id>/.     */
/* ------------------------------------------------------------------ */

const ORDER_PREFIX = "orders/";
const TRENDING_PATH = "settings/trending.json";

function orderPath(id: string): string {
  return `${ORDER_PREFIX}${id}.json`;
}

async function blobReadJson<T>(pathname: string): Promise<T | null> {
  const result = await get(pathname, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  const text = await new Response(result.stream).text();
  return JSON.parse(text) as T;
}

async function blobWriteJson(
  pathname: string,
  value: unknown,
  allowOverwrite: boolean
): Promise<void> {
  await put(pathname, JSON.stringify(value), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite,
    cacheControlMaxAge: 0,
  });
}

async function blobListRequests(): Promise<ServiceRequest[]> {
  const pathnames: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: ORDER_PREFIX, limit: 1000, cursor });
    for (const blob of page.blobs) {
      if (blob.pathname.endsWith(".json")) pathnames.push(blob.pathname);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  const requests: ServiceRequest[] = [];
  for (let i = 0; i < pathnames.length; i += 20) {
    const batch = await Promise.all(
      pathnames.slice(i, i + 20).map(async (pathname) => {
        try {
          return await blobReadJson<ServiceRequest>(pathname);
        } catch (err) {
          console.error(`Failed to read order blob ${pathname}:`, err);
          return null;
        }
      })
    );
    for (const r of batch) if (r && r.id) requests.push(r);
  }
  return requests
    .map((r) => ({ ...r, status: normalizeRequestStatus(r.status) ?? "pending" }))
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
}


/* ------------------------------------------------------------------ */
/* Supabase (PostgREST) backend                                        */
/* ------------------------------------------------------------------ */

type ServiceRequestRow = {
  id: string;
  reference?: string | null;
  name: string;
  phone: string;
  whatsapp?: string | null;
  email?: string | null;
  service_id?: string | null;
  service: string;
  note: string | null;
  deadline?: string | null;
  extra_fields?: Record<string, string> | null;
  documents?: DocumentMeta[] | null;
  status: string;
  created_at: string;
};

/** Manual-order accounting is folded into extra_fields on Supabase
 *  (no dedicated columns yet) under __-prefixed keys. */
const MANUAL_META_KEYS = [
  "__source",
  "__totalAmount",
  "__advancePaid",
  "__paymentMethod",
  "__paymentStatus",
  "__deliveryAt",
] as const;

function manualMetaFromExtra(
  extra: Record<string, string>
): Partial<ServiceRequest> {
  if (!extra.__source) return {};
  const num = (v: string | undefined) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };
  return {
    source: extra.__source,
    totalAmount: num(extra.__totalAmount),
    advancePaid: num(extra.__advancePaid),
    paymentMethod: extra.__paymentMethod || undefined,
    paymentStatus: extra.__paymentStatus || undefined,
    deliveryAt: extra.__deliveryAt || undefined,
  };
}

function extraWithManualMeta(request: ServiceRequest): Record<string, string> {
  const extra = { ...(request.extraFields ?? {}) };
  if (request.source && request.source !== "website") {
    extra.__source = request.source;
    extra.__totalAmount = String(request.totalAmount ?? 0);
    extra.__advancePaid = String(request.advancePaid ?? 0);
    extra.__paymentMethod = request.paymentMethod ?? "";
    extra.__paymentStatus = request.paymentStatus ?? "";
    extra.__deliveryAt = request.deliveryAt ?? "";
  }
  return extra;
}

function rowToRequest(row: ServiceRequestRow): ServiceRequest {
  const rawExtra =
    row.extra_fields && typeof row.extra_fields === "object"
      ? row.extra_fields
      : {};
  const extraFields = Object.fromEntries(
    Object.entries(rawExtra).filter(
      ([k]) => !(MANUAL_META_KEYS as readonly string[]).includes(k)
    )
  );
  return {
    ...manualMetaFromExtra(rawExtra),
    id: row.id,
    reference: row.reference ?? undefined,
    name: row.name,
    phone: row.phone,
    whatsapp: row.whatsapp ?? "",
    email: row.email ?? "",
    serviceId: row.service_id ?? "",
    service: row.service,
    note: row.note ?? "",
    deadline: row.deadline ?? "",
    extraFields,
    documents: Array.isArray(row.documents) ? row.documents : [],
    status: normalizeRequestStatus(row.status) ?? "pending",
    createdAt: row.created_at,
  };
}

/** DB check constraint historically allowed in_progress; write that value
 *  so inserts keep working before schema.sql is re-run (it now allows both). */
function statusForDb(status: RequestStatus): string {
  return status === "in_processing" ? "in_progress" : status;
}

async function supabaseFetch<T>(
  config: { url: string; serviceRoleKey: string },
  pathAndQuery: string,
  init: { method?: string; body?: unknown; prefer?: string } = {}
): Promise<T> {
  const res = await fetch(`${config.url}/rest/v1/${pathAndQuery}`, {
    method: init.method ?? "GET",
    headers: {
      apikey: config.serviceRoleKey,
      Authorization: `Bearer ${config.serviceRoleKey}`,
      "Content-Type": "application/json",
      ...(init.prefer ? { Prefer: init.prefer } : {}),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });
  if (!res.ok) {
    // Log details server-side only; callers return a generic 500.
    const detail = await res.text().catch(() => "");
    console.error(
      `Supabase request failed: ${init.method ?? "GET"} ${pathAndQuery} -> ${res.status} ${detail.slice(0, 500)}`
    );
    throw new Error(`Supabase request failed with status ${res.status}`);
  }
  // return=minimal / 204 responses have an empty body.
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

const REQUEST_COLUMNS =
  "id,reference,name,phone,whatsapp,email,service_id,service,note,deadline,extra_fields,documents,status,created_at";
const LEGACY_REQUEST_COLUMNS = "id,name,phone,service,note,status,created_at";

/* ------------------------------------------------------------------ */
/* Local file backend (development / persistent-disk hosting)          */
/* ------------------------------------------------------------------ */

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "db.json");

function readFileDb(): Database {
  if (!fs.existsSync(DB_PATH)) {
    const seeded: Database = { requests: [], trending: { ...DEFAULT_TRENDING } };
    writeFileDb(seeded);
    return seeded;
  }
  // A corrupt/unreadable file throws (honest 500) instead of silently
  // resetting to empty and overwriting real requests on the next write.
  const parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as Partial<Database>;
  return {
    requests: Array.isArray(parsed.requests) ? parsed.requests : [],
    trending: sanitizeTrending(parsed.trending),
  };
}

function writeFileDb(db: Database): void {
  fs.mkdirSync(DB_DIR, { recursive: true });
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf-8");
  fs.renameSync(tmpPath, DB_PATH);
}

function sanitizeTrending(value: unknown): TrendingBanner {
  const banner = { ...DEFAULT_TRENDING };
  if (value && typeof value === "object") {
    for (const key of TRENDING_KEYS) {
      const field = (value as Record<string, unknown>)[key];
      if (typeof field === "string") banner[key] = field;
    }
  }
  return banner;
}

/* ------------------------------------------------------------------ */
/* Public async API used by the API routes                             */
/* ------------------------------------------------------------------ */

export async function listRequests(): Promise<ServiceRequest[]> {
  const config = supabaseConfig();
  if (config) {
    try {
      const rows = await supabaseFetch<ServiceRequestRow[]>(
        config,
        `service_requests?select=${REQUEST_COLUMNS}&order=created_at.desc&limit=1000`
      );
      return rows.map(rowToRequest);
    } catch {
      // Extended columns missing (schema.sql not re-run yet): legacy read.
      const rows = await supabaseFetch<ServiceRequestRow[]>(
        config,
        `service_requests?select=${LEGACY_REQUEST_COLUMNS}&order=created_at.desc&limit=1000`
      );
      return rows.map(rowToRequest);
    }
  }
  if (blobConfigured()) return blobListRequests();
  if (isEphemeralProduction()) return [];
  return readFileDb().requests.map((r) => ({
    ...r,
    status: normalizeRequestStatus(r.status) ?? "pending",
  }));
}

/** Find one order by its human reference or internal id (status lookup). */
export async function findRequestByReference(
  referenceOrId: string
): Promise<ServiceRequest | null> {
  const needle = referenceOrId.trim().toLowerCase();
  if (!needle) return null;
  const all = await listRequests();
  return (
    all.find(
      (r) =>
        r.id.toLowerCase() === needle ||
        (r.reference ?? "").toLowerCase() === needle
    ) ?? null
  );
}

export async function createRequest(
  request: ServiceRequest
): Promise<ServiceRequest> {
  const config = supabaseConfig();
  if (config) {
    try {
      const rows = await supabaseFetch<ServiceRequestRow[]>(
        config,
        `service_requests?select=${REQUEST_COLUMNS}`,
        {
          method: "POST",
          prefer: "return=representation",
          body: {
            id: request.id,
            reference: request.reference ?? null,
            name: request.name,
            phone: request.phone,
            whatsapp: request.whatsapp ?? "",
            email: request.email ?? "",
            service_id: request.serviceId ?? "",
            service: request.service,
            note: request.note,
            deadline: request.deadline ?? "",
            extra_fields: extraWithManualMeta(request),
            documents: request.documents ?? [],
            status: statusForDb(request.status),
            created_at: request.createdAt,
          },
        }
      );
      return rows[0] ? { ...request, ...rowToRequest(rows[0]) } : request;
    } catch (err) {
      // Extended columns missing (schema.sql not re-run yet): save the
      // order with legacy columns and fold the extra info into the note
      // (DB caps note at 1000 chars) instead of losing the order.
      console.error(
        "Extended service_requests insert failed, retrying legacy:",
        err
      );
      const summary = [
        request.reference ? `Ref: ${request.reference}` : null,
        request.whatsapp ? `WhatsApp: ${request.whatsapp}` : null,
        request.email ? `Email: ${request.email}` : null,
        request.deadline ? `Deadline: ${request.deadline}` : null,
        ...Object.entries(request.extraFields ?? {}).map(
          ([k, v]) => `${k}: ${v}`
        ),
        ...(request.documents ?? []).map(
          (d) => `Doc: ${d.name}${d.uploaded ? " (uploaded)" : " (WhatsApp)"}`
        ),
        request.note || null,
      ]
        .filter(Boolean)
        .join("; ")
        .slice(0, 1000);
      const rows = await supabaseFetch<ServiceRequestRow[]>(
        config,
        `service_requests?select=${LEGACY_REQUEST_COLUMNS}`,
        {
          method: "POST",
          prefer: "return=representation",
          body: {
            id: request.id,
            name: request.name,
            phone: request.phone,
            service: request.service,
            note: summary,
            status: statusForDb(request.status),
            created_at: request.createdAt,
          },
        }
      );
      return rows[0] ? { ...request, note: summary } : request;
    }
  }
  if (blobConfigured()) {
    try {
      await blobWriteJson(orderPath(request.id), request, false);
    } catch {
      // Idempotent retry: same order id already saved.
      const existing = await blobReadJson<ServiceRequest>(orderPath(request.id));
      if (existing) return existing;
      throw new Error("Failed to save order to Blob storage");
    }
    return request;
  }
  if (isEphemeralProduction()) throw new StoreUnavailableError();
  const db = readFileDb();
  db.requests.unshift(request);
  writeFileDb(db);
  return request;
}

export async function updateRequestStatus(
  id: string,
  status: RequestStatus
): Promise<ServiceRequest | null> {
  const config = supabaseConfig();
  if (config) {
    let rows: ServiceRequestRow[];
    try {
      rows = await supabaseFetch<ServiceRequestRow[]>(
        config,
        `service_requests?id=eq.${encodeURIComponent(id)}&select=${REQUEST_COLUMNS}`,
        {
          method: "PATCH",
          prefer: "return=representation",
          body: { status: statusForDb(status) },
        }
      );
    } catch {
      rows = await supabaseFetch<ServiceRequestRow[]>(
        config,
        `service_requests?id=eq.${encodeURIComponent(id)}&select=${LEGACY_REQUEST_COLUMNS}`,
        {
          method: "PATCH",
          prefer: "return=representation",
          body: { status: statusForDb(status) },
        }
      );
    }
    return rows[0] ? rowToRequest(rows[0]) : null;
  }
  if (blobConfigured()) {
    const found = await blobReadJson<ServiceRequest>(orderPath(id));
    if (!found) return null;
    found.status = status;
    await blobWriteJson(orderPath(id), found, true);
    return found;
  }
  if (isEphemeralProduction()) throw new StoreUnavailableError();
  const db = readFileDb();
  const found = db.requests.find((r) => r.id === id);
  if (!found) return null;
  found.status = status;
  writeFileDb(db);
  return found;
}

/** Merge editable fields into one order (admin manual-order edit). */
export async function updateRequestFields(
  id: string,
  patch: Partial<ServiceRequest>
): Promise<ServiceRequest | null> {
  const config = supabaseConfig();
  if (config) {
    const all = await listRequests();
    const found = all.find((r) => r.id === id);
    if (!found) return null;
    const next = { ...found, ...patch, id: found.id };
    const rows = await supabaseFetch<ServiceRequestRow[]>(
      config,
      `service_requests?id=eq.${encodeURIComponent(id)}&select=${REQUEST_COLUMNS}`,
      {
        method: "PATCH",
        prefer: "return=representation",
        body: {
          name: next.name,
          phone: next.phone,
          whatsapp: next.whatsapp ?? "",
          service_id: next.serviceId ?? "",
          service: next.service,
          note: next.note,
          extra_fields: extraWithManualMeta(next),
          status: statusForDb(next.status),
        },
      }
    );
    return rows[0] ? { ...next, ...rowToRequest(rows[0]) } : null;
  }
  if (blobConfigured()) {
    const found = await blobReadJson<ServiceRequest>(orderPath(id));
    if (!found) return null;
    const next = { ...found, ...patch, id: found.id };
    await blobWriteJson(orderPath(id), next, true);
    return next;
  }
  if (isEphemeralProduction()) throw new StoreUnavailableError();
  const db = readFileDb();
  const found = db.requests.find((r) => r.id === id);
  if (!found) return null;
  Object.assign(found, patch, { id: found.id });
  writeFileDb(db);
  return found;
}

export async function deleteRequest(id: string): Promise<boolean> {
  const config = supabaseConfig();
  if (config) {
    const rows = await supabaseFetch<ServiceRequestRow[]>(
      config,
      `service_requests?id=eq.${encodeURIComponent(id)}&select=id`,
      { method: "DELETE", prefer: "return=representation" }
    );
    return rows.length > 0;
  }
  if (blobConfigured()) {
    const found = await blobReadJson<ServiceRequest>(orderPath(id));
    if (!found) return false;
    await del(orderPath(id));
    // Best effort: remove the order's private document blobs too.
    try {
      const docs = await list({ prefix: `documents/${id}/`, limit: 1000 });
      if (docs.blobs.length > 0) {
        await del(docs.blobs.map((b) => b.pathname));
      }
    } catch (err) {
      console.error(`Failed to delete documents for order ${id}:`, err);
    }
    return true;
  }
  if (isEphemeralProduction()) throw new StoreUnavailableError();
  const db = readFileDb();
  const before = db.requests.length;
  db.requests = db.requests.filter((r) => r.id !== id);
  if (db.requests.length === before) return false;
  writeFileDb(db);
  return true;
}

/** Public read: falls back to the default banner on any failure. */
export async function getTrending(): Promise<TrendingBanner> {
  try {
    return await getTrendingStrict();
  } catch (err) {
    console.error("Trending banner read failed, serving default:", err);
    return { ...DEFAULT_TRENDING };
  }
}

async function getTrendingStrict(): Promise<TrendingBanner> {
  const config = supabaseConfig();
  if (config) {
    const rows = await supabaseFetch<{ value: unknown }[]>(
      config,
      "site_settings?key=eq.trending_banner&select=value&limit=1"
    );
    return sanitizeTrending(rows[0]?.value);
  }
  if (blobConfigured()) {
    const stored = await blobReadJson<Partial<TrendingBanner>>(TRENDING_PATH);
    return sanitizeTrending(stored);
  }
  if (isEphemeralProduction()) return { ...DEFAULT_TRENDING };
  return readFileDb().trending;
}

export async function updateTrending(
  update: Partial<TrendingBanner>
): Promise<TrendingBanner> {
  const config = supabaseConfig();
  if (config) {
    const next = { ...(await getTrendingStrict()), ...update };
    await supabaseFetch(config, "site_settings", {
      method: "POST",
      prefer: "resolution=merge-duplicates,return=minimal",
      body: {
        key: "trending_banner",
        value: next,
        updated_at: new Date().toISOString(),
      },
    });
    return next;
  }
  if (blobConfigured()) {
    const next = { ...(await getTrendingStrict()), ...update };
    await blobWriteJson(TRENDING_PATH, next, true);
    return next;
  }
  if (isEphemeralProduction()) throw new StoreUnavailableError();
  const db = readFileDb();
  db.trending = { ...db.trending, ...update };
  writeFileDb(db);
  return db.trending;
}
