import { NextResponse } from "next/server";
import { readDb, writeDb, TrendingBanner } from "@/lib/store";
import { requireAdmin } from "@/lib/admin-auth";

const ALLOWED: (keyof TrendingBanner)[] = [
  "badgeBn", "badgeEn", "seasonBn", "seasonEn",
  "titleBn", "titleEn", "subtitleBn", "subtitleEn", "href",
];

export async function GET() {
  const db = readDb();
  return NextResponse.json({ trending: db.trending });
}

export async function PUT(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const update: Partial<TrendingBanner> = {};
    for (const key of ALLOWED) {
      if (key in body) {
        const value = String(body[key] ?? "").trim();
        if (value.length > 200) {
          return NextResponse.json({ error: `${key} is too long` }, { status: 400 });
        }
        update[key] = value;
      }
    }
    if (update.href !== undefined && !/^(\/[A-Za-z0-9\/_-]*|https:\/\/[^\s]+)$/.test(update.href)) {
      return NextResponse.json({ error: "href must be an internal path or https URL" }, { status: 400 });
    }
    if (Object.keys(update).length === 0) {
      return NextResponse.json({ error: "No valid fields provided" }, { status: 400 });
    }
    const db = readDb();
    db.trending = { ...db.trending, ...update };
    writeDb(db);
    return NextResponse.json({ trending: db.trending });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
