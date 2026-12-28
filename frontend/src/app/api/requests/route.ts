import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import {
  createRequest,
  listRequests,
  storageMode,
  StoreUnavailableError,
  ServiceRequest,
} from "@/lib/store";
import { requireAdmin } from "@/lib/admin-auth";
import { SERVICES } from "@/data/services";
import {
  DocumentMeta,
  makeOrderReference,
  validateDocumentRefs,
  validateFiles,
  validateOrderPayload,
} from "@/lib/order";
import {
  configuredNotificationChannels,
  notifyOwnerNewOrder,
  whatsappNotificationConfigured,
} from "@/lib/notify-owner";
import { checkBotSignals, checkOrderHistory } from "@/lib/anti-fake";
import {
  documentStorageAvailable,
  signedDocumentUrl,
  uploadOrderDocuments,
  verifyDocumentRefs,
} from "@/lib/documents";

// Best-effort per-IP rate limit (serverless instances are ephemeral;
// per-WhatsApp-number limit below is durable via stored orders).
const ipHits = new Map<string, number[]>();
function ipRateLimited(req: Request): boolean {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const hits = (ipHits.get(ip) ?? []).filter((t) => now - t < 60 * 60 * 1000);
  hits.push(now);
  ipHits.set(ip, hits);
  return hits.length > 10;
}

export async function GET(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const requests = await listRequests();
    // Attach short-lived signed URLs for really-uploaded documents.
    // Best effort: a failed sign leaves the file name visible in admin.
    for (const request of requests) {
      for (const doc of request.documents ?? []) {
        if (doc.uploaded && doc.storagePath) {
          doc.signedUrl =
            (await signedDocumentUrl(doc.storagePath)) ?? undefined;
        }
      }
    }
    return NextResponse.json(
      {
        requests,
        storage: storageMode(),
        documentStorage: documentStorageAvailable(),
        whatsappNotification: whatsappNotificationConfigured(),
        notificationChannels: configuredNotificationChannels(),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Failed to list service requests:", err);
    return NextResponse.json(
      { error: "অনুরোধের তালিকা লোড করা যায়নি।" },
      { status: 500 }
    );
  }
}

/**
 * Create an order / service request.
 * Accepts JSON (legacy lead form + structured order payload) or
 * multipart/form-data with a `payload` JSON field and `documents` files.
 * Documents upload to private Supabase storage when configured; when it
 * is not, order info is saved and documentsPendingWhatsApp=true tells the
 * UI to ask for the files on WhatsApp. Uploads are never faked.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  let files: File[] = [];
  const contentType = req.headers.get("content-type") || "";
  try {
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const payloadRaw = form.get("payload");
      body =
        typeof payloadRaw === "string" && payloadRaw
          ? (JSON.parse(payloadRaw) as Record<string, unknown>)
          : {};
      files = form
        .getAll("documents")
        .filter(
          (entry): entry is File => entry instanceof File && entry.size > 0
        );
    } else {
      body = (await req.json()) as Record<string, unknown>;
    }
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const validation = validateOrderPayload(
    body,
    SERVICES.map((s) => s.id)
  );
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }
  const input = validation.value;

  const botError = checkBotSignals(body, new Date());
  if (botError) {
    return NextResponse.json({ error: botError }, { status: 400 });
  }
  if (ipRateLimited(req)) {
    return NextResponse.json(
      { error: "অনেক অর্ডার এসেছে — কিছুক্ষণ পরে আবার চেষ্টা করুন" },
      { status: 429 }
    );
  }
  // Durable anti-fake: per-WhatsApp rate + duplicate pending (24h).
  try {
    const history = await listRequests();
    const historyError = checkOrderHistory(
      history,
      input.whatsapp,
      input.serviceId || input.serviceTitle,
      new Date()
    );
    if (historyError) {
      return NextResponse.json({ error: historyError }, { status: 429 });
    }
  } catch {
    // History unavailable: other checks still apply, order not blocked.
  }

  const fileError = validateFiles(files);
  if (fileError) {
    return NextResponse.json({ error: fileError }, { status: 400 });
  }

  const serviceTitle =
    input.serviceTitle ||
    SERVICES.find((s) => s.id === input.serviceId)?.titleBn ||
    input.serviceId;
  const now = new Date();
  const id = `req-${randomUUID()}`;
  const reference = makeOrderReference(now, randomUUID());

  const refsResult = validateDocumentRefs(body.documentRefs);
  if (!refsResult.ok) {
    return NextResponse.json({ error: refsResult.error }, { status: 400 });
  }
  const documentRefs = refsResult.value;

  let documents: DocumentMeta[] = [];
  let documentsUploaded = false;
  if (documentRefs.length > 0) {
    // Files already uploaded browser -> private Blob directly (large
    // files bypass the serverless body limit). Verify they exist.
    try {
      documents = await verifyDocumentRefs(documentRefs);
      documentsUploaded = true;
    } catch (err) {
      console.error("Document verify failed:", err);
      return NextResponse.json(
        {
          error:
            "ডকুমেন্ট আপলোড করা যায়নি। আবার চেষ্টা করুন, অথবা অর্ডার করে WhatsApp-এ ডকুমেন্ট পাঠান।",
        },
        { status: 502 }
      );
    }
  } else if (files.length > 0) {
    if (documentStorageAvailable()) {
      try {
        documents = await uploadOrderDocuments(id, files);
        documentsUploaded = true;
      } catch (err) {
        console.error("Document upload failed:", err);
        return NextResponse.json(
          {
            error:
              "ডকুমেন্ট আপলোড করা যায়নি। আবার চেষ্টা করুন, অথবা অর্ডার করে WhatsApp-এ ডকুমেন্ট পাঠান।",
          },
          { status: 502 }
        );
      }
    } else {
      documents = files.map((file) => ({
        name: file.name,
        size: file.size,
        type: file.type,
        uploaded: false,
      }));
    }
  }

  const newRequest: ServiceRequest = {
    id,
    reference,
    name: input.name,
    phone: input.phone,
    whatsapp: input.whatsapp,
    email: input.email,
    serviceId: input.serviceId,
    service: serviceTitle,
    note: input.note,
    deadline: input.deadline,
    extraFields: input.extraFields,
    documents,
    // Public orders are always website orders. Source/accounting fields
    // in the payload are ignored — manual orders are admin-only.
    source: "website",
    status: "pending",
    createdAt: now.toISOString(),
  };
  try {
    const saved = await createRequest(newRequest);
    // Best-effort free instant alert to the owner (Telegram / Whatabot
    // WhatsApp / CallMeBot WhatsApp, whichever env is configured).
    // No-op without provider env; failure never fails the order.
    await notifyOwnerNewOrder({
      service: serviceTitle,
      name: input.name,
      phone: input.phone,
      whatsapp: input.whatsapp,
      reference,
    });
    return NextResponse.json(
      {
        request: saved,
        reference,
        saved: true,
        storageConfigured: true,
        whatsappHandoff: false,
        documentsUploaded,
        documentsPendingWhatsApp:
          (files.length > 0 || documentRefs.length > 0) && !documentsUploaded,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof StoreUnavailableError || storageMode() === "unavailable") {
      // No durable server storage (Supabase not configured on Vercel).
      // Never fake a save and never lose the order: hand it back with
      // saved=false so the UI sends the full order to the owner's
      // WhatsApp (01926801880) instead.
      return NextResponse.json(
        {
          request: newRequest,
          reference,
          saved: false,
          storageConfigured: false,
          whatsappHandoff: true,
          documentsUploaded: false,
          documentsPendingWhatsApp: files.length > 0 || documentRefs.length > 0,
        },
        { status: 200 }
      );
    }
    console.error("Failed to save service request:", err);
    return NextResponse.json(
      { error: "অনুরোধ সংরক্ষণ করা যায়নি। অনুগ্রহ করে WhatsApp-এ যোগাযোগ করুন।" },
      { status: 500 }
    );
  }
}
