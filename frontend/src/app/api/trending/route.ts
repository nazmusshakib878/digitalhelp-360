import { NextResponse } from "next/server";
import { getTrending, storageMode, updateTrending, TrendingBanner } from "@/lib/store";
import { requireAdmin } from "@/lib/admin-auth";

const ALLOWED: (keyof TrendingBanner)[] = [
  "badgeBn", "badgeEn", "seasonBn", "seasonEn",
  "titleBn", "titleEn", "subtitleBn", "subtitleEn", "href",
];

export async function GET() {
  // Public content: getTrending() falls back to the default banner if
  // storage is unavailable or errors, so the homepage never breaks.
  const trending = await getTrending();
  return NextResponse.json(
    { trending },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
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
  try {
    const trending = await updateTrending(update);
    return NextResponse.json({ trending, storage: storageMode() });
  } catch (err) {
    console.error("Failed to update trending banner:", err);
    return NextResponse.json(
      { error: "ব্যানার সংরক্ষণ করা যায়নি। সার্ভারে Supabase সেট করা আছে কিনা দেখুন।" },
      { status: 500 }
    );
  }
}
