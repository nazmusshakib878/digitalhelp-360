import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/store";

export async function GET() {
  const db = readDb();
  return NextResponse.json({ trending: db.trending });
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const db = readDb();
    db.trending = {
      ...db.trending,
      ...body,
    };
    writeDb(db);
    return NextResponse.json({ trending: db.trending });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
