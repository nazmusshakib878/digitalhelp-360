import { NextResponse } from "next/server";
import {
  deleteRequest,
  listRequests,
  updateRequestFields,
  updateRequestStatus,
} from "@/lib/store";
import { requireAdmin } from "@/lib/admin-auth";
import { normalizeRequestStatus } from "@/lib/status";
import { SERVICES } from "@/data/services";
import { isManualOrder, validateManualOrderPayload } from "@/lib/manual-order";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Admin edit of a Facebook/manual order (accounting fields included).
  if (body.manualOrder && typeof body.manualOrder === "object") {
    const validation = validateManualOrderPayload(
      body.manualOrder as Record<string, unknown>,
      SERVICES.map((s) => s.id)
    );
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    try {
      const existing = (await listRequests()).find((r) => r.id === id);
      if (!existing) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      if (!isManualOrder(existing)) {
        return NextResponse.json(
          { error: "ওয়েবসাইট অর্ডার এভাবে এডিট করা যাবে না" },
          { status: 400 }
        );
      }
      const input = validation.value;
      const updated = await updateRequestFields(id, {
        name: input.name,
        phone: input.phone,
        whatsapp: input.whatsapp,
        serviceId: input.serviceId,
        service: input.serviceTitle,
        note: input.note,
        source: input.source,
        totalAmount: input.totalAmount,
        advancePaid: input.advancePaid,
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentStatus,
        deliveryAt: input.deliveryAt,
        status: input.status,
      });
      if (!updated) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      return NextResponse.json({ request: updated });
    } catch (err) {
      console.error("Failed to edit manual order:", err);
      return NextResponse.json(
        { error: "অর্ডার আপডেট করা যায়নি।" },
        { status: 500 }
      );
    }
  }

  const status = normalizeRequestStatus(body.status);
  if (!status) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  try {
    const updated = await updateRequestStatus(id, status);
    if (!updated) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ request: updated });
  } catch (err) {
    console.error("Failed to update service request:", err);
    return NextResponse.json(
      { error: "স্ট্যাটাস আপডেট করা যায়নি।" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const { id } = await context.params;
  try {
    const deleted = await deleteRequest(id);
    if (!deleted) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to delete service request:", err);
    return NextResponse.json(
      { error: "অনুরোধ মুছে ফেলা যায়নি।" },
      { status: 500 }
    );
  }
}
