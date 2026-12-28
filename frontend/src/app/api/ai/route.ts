import { NextResponse } from "next/server";

const rateMap = new Map<string, { count: number; resetAt: number }>();
const LIMIT = 20;

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const now = Date.now();
  const entry = rateMap.get(ip);

  if (entry && entry.resetAt > now) {
    if (entry.count >= LIMIT) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please try again later." },
        { status: 429 }
      );
    }
    entry.count += 1;
  } else {
    rateMap.set(ip, { count: 1, resetAt: now + 3600_000 });
  }

  const body = await req.json().catch(() => ({}));
  const prompt = String(body.prompt || "").trim();
  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      reply: `আপনার "${prompt}" বিষয়ক প্রশ্নের জন্য Digital Help 360 আপনাকে সঠিক গাইডলাইন ও আবেদন সহায়তা দিতে প্রস্তুত। সরাসরি সহায়তার জন্য "আবেদন সহায়তা নিন" বাটনে ক্লিক করুন অথবা WhatsApp (01926801880)-এ যোগাযোগ করুন।`,
    });
  }

  return NextResponse.json({
    reply: `AI সহকারী (${prompt}): প্রয়োজনীয় তথ্য ও আবেদন সহায়তার জন্য আমাদের সার্ভিস সেকশন দেখুন বা WhatsApp 01926801880-এ যোগাযোগ করুন।`,
  });
}
