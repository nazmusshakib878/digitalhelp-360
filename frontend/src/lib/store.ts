import fs from "fs";
import path from "path";
import type { RequestStatus } from "@/lib/status";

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
  name: string;
  phone: string;
  service: string;
  note: string;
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
      "No durable storage configured. Set SUPABASE_URL and " +
        "SUPABASE_SERVICE_ROLE_KEY (see frontend/supabase/schema.sql)."
    );
    this.name = "StoreUnavailableError";
  }
}

export type StorageMode = "supabase" | "file" | "unavailable";

function supabaseConfig(): { url: string; serviceRoleKey: string } | null {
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
  return isEphemeralProduction() ? "unavailable" : "file";
}

/* ------------------------------------------------------------------ */
/* Supabase (PostgREST) backend                                        */
/* ------------------------------------------------------------------ */

type ServiceRequestRow = {
  id: string;
  name: string;
  phone: string;
  service: string;
  note: string | null;
  status: RequestStatus;
  created_at: string;
};

function rowToRequest(row: ServiceRequestRow): ServiceRequest {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    service: row.service,
    note: row.note ?? "",
    status: row.status,
    createdAt: row.created_at,
  };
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

const REQUEST_COLUMNS = "id,name,phone,service,note,status,created_at";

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
    const rows = await supabaseFetch<ServiceRequestRow[]>(
      config,
      `service_requests?select=${REQUEST_COLUMNS}&order=created_at.desc&limit=1000`
    );
    return rows.map(rowToRequest);
  }
  if (isEphemeralProduction()) return [];
  return readFileDb().requests;
}

export async function createRequest(
  request: ServiceRequest
): Promise<ServiceRequest> {
  const config = supabaseConfig();
  if (config) {
    const rows = await supabaseFetch<ServiceRequestRow[]>(
      config,
      `service_requests?select=${REQUEST_COLUMNS}`,
      {
        method: "POST",
        prefer: "return=representation",
        body: {
          id: request.id,
          name: request.name,
          phone: request.phone,
          service: request.service,
          note: request.note,
          status: request.status,
          created_at: request.createdAt,
        },
      }
    );
    return rows[0] ? rowToRequest(rows[0]) : request;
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
    const rows = await supabaseFetch<ServiceRequestRow[]>(
      config,
      `service_requests?id=eq.${encodeURIComponent(id)}&select=${REQUEST_COLUMNS}`,
      { method: "PATCH", prefer: "return=representation", body: { status } }
    );
    return rows[0] ? rowToRequest(rows[0]) : null;
  }
  if (isEphemeralProduction()) throw new StoreUnavailableError();
  const db = readFileDb();
  const found = db.requests.find((r) => r.id === id);
  if (!found) return null;
  found.status = status;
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
  if (isEphemeralProduction()) throw new StoreUnavailableError();
  const db = readFileDb();
  db.trending = { ...db.trending, ...update };
  writeFileDb(db);
  return db.trending;
}
