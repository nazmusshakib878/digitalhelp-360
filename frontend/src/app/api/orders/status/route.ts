import { NextResponse } from "next/server";
import { findRequestByReference } from "@/lib/store";
import { normalizeBdPhone } from "@/lib/phone";
import { REQUEST_STATUS_LABELS_BN } from "@/lib/status";

/**
 * Public order-status lookup for customers: order reference + the mobile
 * number used for the order must both match. Returns only reference,
 * service, status and date — never name/phone/documents. A wrong phone
 * and an unknown reference both return the same 404, so the endpoint
 * cannot be used to probe which references exist.
 *
 * Note: this is how customers see Pending -> In Processing (Accepted)
 * -> Completed. Automatic SMS/WhatsApp notifications would need a
 * WhatsApp Business / SMS provider account; until then the admin sends
 * the ready-made confirm message from the admin panel via WhatsApp.
 */

// Simple per-IP rate limit (in-memory; resets on redeploy/cold start).
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 20;
const hits = new Map<string, number[]>();

function rateLimited(req: Request): boolean {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

export async function POST(req: Request) {
  if (rateLimited(req)) {
    return NextResponse.json(
      { error: "অনেকবার চেষ্টা করা হয়েছে — একটু পরে আবার চেষ্টা করুন।" },
      { status: 429 }
    );
  }
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const reference = String(body.reference || "").trim();
  const phone = normalizeBdPhone(String(body.phone || ""));
  if (!reference || reference.length > 100 || !phone) {
    return NextResponse.json(
      { error: "অর্ডার রেফারেন্স ও সঠিক মোবাইল নম্বর দিন" },
      { status: 400 }
    );
  }
  try {
    const order = await findRequestByReference(reference);
    if (!order || normalizeBdPhone(order.phone) !== phone) {
      return NextResponse.json(
        { error: "এই রেফারেন্স ও নম্বরে কোনো অর্ডার পাওয়া যায়নি" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      {
        reference: order.reference ?? order.id,
        service: order.service,
        status: order.status,
        statusLabelBn: REQUEST_STATUS_LABELS_BN[order.status],
        createdAt: order.createdAt,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Order status lookup failed:", err);
    return NextResponse.json(
      { error: "স্ট্যাটাস দেখা যায়নি। WhatsApp-এ যোগাযোগ করুন।" },
      { status: 500 }
    );
  }
}
