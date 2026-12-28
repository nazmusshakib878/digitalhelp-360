import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/store";
import { requireAdmin } from "@/lib/admin-auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const body = await req.json();
    const status = body.status as "pending" | "in_progress" | "completed";
    if (!["pending", "in_progress", "completed"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    const db = readDb();
    const idx = db.requests.findIndex((r) => r.id === id);
    if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });
    db.requests[idx].status = status;
    writeDb(db);
    return NextResponse.json({ request: db.requests[idx] });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const { id } = await context.params;
  const db = readDb();
  const before = db.requests.length;
  db.requests = db.requests.filter((r) => r.id !== id);
  if (db.requests.length === before) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  writeDb(db);
  return NextResponse.json({ ok: true });
}
