import { NextResponse } from "next/server";
import { readDb, writeDb, ServiceRequest } from "@/lib/store";

export async function GET() {
  const db = readDb();
  return NextResponse.json({ requests: db.requests });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const service = String(body.service || "").trim();
    const note = String(body.note || "").trim();

    if (!name || !phone || !service) {
      return NextResponse.json(
        { error: "Name, phone, and service are required" },
        { status: 400 }
      );
    }

    const db = readDb();
    const newRequest: ServiceRequest = {
      id: `req-${Date.now()}`,
      name,
      phone,
      service,
      note,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    db.requests.unshift(newRequest);
    writeDb(db);

    return NextResponse.json({ request: newRequest }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
