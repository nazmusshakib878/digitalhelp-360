import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import {
  createRequest,
  storageMode,
  StoreUnavailableError,
  type ServiceRequest,
} from "@/lib/store";
import { requireAdmin } from "@/lib/admin-auth";
import { makeOrderReference } from "@/lib/order";
import { validateManualOrderPayload } from "@/lib/manual-order";

/**
 * Admin-only: record a Facebook / manual order for separate accounting.
 * The public order API (POST /api/requests) never accepts source or
 * accounting fields — customers cannot create manual orders.
 */
export async function POST(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const validation = validateManualOrderPayload(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }
  const input = validation.value;
  const now = new Date();
  const reference = makeOrderReference(now, randomUUID());

  const manualOrder: ServiceRequest = {
    id: `req-${randomUUID()}`,
    reference,
    name: input.name,
    phone: input.whatsapp,
    whatsapp: input.whatsapp,
    email: "",
    serviceId: "",
    service: input.serviceTitle,
    note: input.note,
    deadline: "",
    extraFields: {},
    documents: [],
    source: input.source,
    totalAmount: input.totalAmount,
    paymentMethod: input.paymentMethod,
    deliveryAt: input.deliveryAt,
    status: input.status,
    createdAt: now.toISOString(),
  };

  try {
    const saved = await createRequest(manualOrder);
    return NextResponse.json({ request: saved, reference }, { status: 201 });
  } catch (err) {
    if (err instanceof StoreUnavailableError || storageMode() === "unavailable") {
      return NextResponse.json(
        { error: "স্টোরেজ সেট করা নেই — অর্ডার সংরক্ষণ করা যায়নি।" },
        { status: 503 }
      );
    }
    console.error("Failed to save manual order:", err);
    return NextResponse.json(
      { error: "অর্ডার সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
