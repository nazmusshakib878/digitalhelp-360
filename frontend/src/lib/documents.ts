import { randomUUID } from "crypto";
import { head, put } from "@vercel/blob";
import { blobConfigured, supabaseConfig } from "@/lib/store";
import type { DocumentMeta, DocumentRef } from "@/lib/order";

/**
 * Server-side customer document storage (Supabase Storage, private bucket).
 * Server-only — never import from a client component.
 *
 * When SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set, order documents
 * are uploaded to the private bucket (default `customer-documents`, the
 * bucket created by frontend/supabase/schema.sql; override with
 * SUPABASE_DOCUMENTS_BUCKET) under `orders/<order-id>/<file>`. Files are
 * never public: the admin API hands out short-lived signed URLs only.
 *
 * When Supabase is not configured this module reports unavailable and the
 * order flow honestly falls back to a WhatsApp handoff — it never fakes
 * an upload.
 */

export function documentStorageAvailable(): boolean {
  return supabaseConfig() !== null || blobConfigured();
}

function bucketName(): string {
  return (process.env.SUPABASE_DOCUMENTS_BUCKET || "customer-documents").trim();
}

function safeFileName(name: string): string {
  const cleaned = name
    .normalize("NFKD")
    .replace(/[^\w.\-]+/g, "_")
    .replace(/_+/g, "_")
    .slice(-80);
  return cleaned || "document";
}

/**
 * Upload all files for an order. Throws on the first failure so the API
 * can return an honest error instead of a half-saved order.
 */
export async function uploadOrderDocuments(
  orderId: string,
  files: File[]
): Promise<DocumentMeta[]> {
  const config = supabaseConfig();
  if (!config && blobConfigured()) {
    // Private Vercel Blob store: documents/<order-id>/<file>, never public.
    const metas: DocumentMeta[] = [];
    for (const file of files) {
      const storagePath = `documents/${orderId}/${randomUUID()}-${safeFileName(file.name)}`;
      await put(storagePath, file, {
        access: "private",
        contentType: file.type || "application/octet-stream",
        addRandomSuffix: false,
        allowOverwrite: false,
      });
      metas.push({
        name: file.name,
        size: file.size,
        type: file.type,
        uploaded: true,
        storagePath,
      });
    }
    return metas;
  }
  if (!config) throw new Error("Document storage is not configured");
  const bucket = bucketName();
  const metas: DocumentMeta[] = [];
  for (const file of files) {
    const storagePath = `orders/${orderId}/${randomUUID()}-${safeFileName(file.name)}`;
    const res = await fetch(
      `${config.url}/storage/v1/object/${bucket}/${storagePath
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`,
      {
        method: "POST",
        headers: {
          apikey: config.serviceRoleKey,
          Authorization: `Bearer ${config.serviceRoleKey}`,
          "Content-Type": file.type || "application/octet-stream",
          "x-upsert": "false",
        },
        body: Buffer.from(await file.arrayBuffer()),
        cache: "no-store",
      }
    );
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(
        `Document upload failed for order ${orderId}: ${res.status} ${detail.slice(0, 300)}`
      );
      throw new Error(`Document upload failed with status ${res.status}`);
    }
    metas.push({
      name: file.name,
      size: file.size,
      type: file.type,
      uploaded: true,
      storagePath,
    });
  }
  return metas;
}

/** Short-lived signed URL for one stored document (admin use only). */
export async function signedDocumentUrl(
  storagePath: string,
  expiresInSeconds = 3600
): Promise<string | null> {
  if (!supabaseConfig() && blobConfigured()) {
    // Private Blob documents download through the authenticated admin
    // route, which streams them after requireAdmin checks.
    return `/api/admin/documents?path=${encodeURIComponent(storagePath)}`;
  }
  const config = supabaseConfig();
  if (!config) return null;
  try {
    const res = await fetch(
      `${config.url}/storage/v1/object/sign/${bucketName()}/${storagePath
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`,
      {
        method: "POST",
        headers: {
          apikey: config.serviceRoleKey,
          Authorization: `Bearer ${config.serviceRoleKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ expiresIn: expiresInSeconds }),
        cache: "no-store",
      }
    );
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as {
      signedURL?: string;
    } | null;
    if (!data?.signedURL) return null;
    return data.signedURL.startsWith("http")
      ? data.signedURL
      : `${config.url}/storage/v1${data.signedURL}`;
  } catch {
    return null;
  }
}

/**
 * Verify direct-to-Blob uploads really exist in the private store with
 * the declared size, then turn refs into document metadata. Throws when
 * any blob is missing or mismatched — never fakes an upload.
 */
export async function verifyDocumentRefs(
  refs: DocumentRef[]
): Promise<DocumentMeta[]> {
  if (!blobConfigured()) throw new Error("Document storage is not configured");
  const metas: DocumentMeta[] = [];
  for (const ref of refs) {
    const blob = await head(ref.pathname);
    if (!blob || blob.size !== ref.size) {
      throw new Error(`Uploaded document missing or size mismatch: ${ref.name}`);
    }
    metas.push({
      name: ref.name,
      size: ref.size,
      type: blob.contentType || ref.type,
      uploaded: true,
      storagePath: ref.pathname,
    });
  }
  return metas;
}
