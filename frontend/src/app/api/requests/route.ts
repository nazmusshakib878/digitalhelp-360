import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { readDb, writeDb, ServiceRequest } from "@/lib/store";
import { requireAdmin } from "@/lib/admin-auth";
import { normalizeBdPhone } from "@/lib/phone";

export async function GET(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const db = readDb();
  return NextResponse.json({ requests: db.requests });
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const name = String(body.name || "").trim();
  const phoneRaw = String(body.phone || "").trim();
  const service = String(body.service || "").trim();
  const note = String(body.note || "").trim();
  const phone = normalizeBdPhone(phoneRaw);

  if (name.length < 2 || name.length > 100) {
    return NextResponse.json({ error: "সঠিক নাম দিন (২–১০০ অক্ষর)" }, { status: 400 });
  }
  if (!phone) {
    return NextResponse.json(
      { error: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)" },
      { status: 400 }
    );
  }
  if (!service || service.length > 200) {
    return NextResponse.json({ error: "সেবা নির্বাচন করুন" }, { status: 400 });
  }
  if (note.length > 1000) {
    return NextResponse.json({ error: "বিস্তারিত সর্বোচ্চ ১০০০ অক্ষর হতে পারে" }, { status: 400 });
  }

  const newRequest: ServiceRequest = {
    id: `req-${randomUUID()}`,
    name,
    phone,
    service,
    note,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  try {
    const db = readDb();
    db.requests.unshift(newRequest);
    writeDb(db);
  } catch {
    return NextResponse.json(
      { error: "অনুরোধ সংরক্ষণ করা যায়নি। অনুগ্রহ করে WhatsApp-এ যোগাযোগ করুন।" },
      { status: 500 }
    );
  }
  return NextResponse.json({ request: newRequest }, { status: 201 });
}
