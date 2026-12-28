import { NextResponse } from "next/server";
import { deleteRequest, updateRequestStatus } from "@/lib/store";
import { requireAdmin } from "@/lib/admin-auth";
import { normalizeRequestStatus } from "@/lib/status";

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
