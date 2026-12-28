import { NextResponse } from "next/server";

// Server-only AI endpoint. GEMINI_API_KEY is read here and never sent to the
// client. Without a key we reply honestly that AI is not configured yet and
// give keyword-based guidance instead of pretending to be an AI.

const rateMap = new Map<string, { count: number; resetAt: number }>();
const LIMIT = 20;
const WINDOW_MS = 3600_000;
const MAX_PROMPT_CHARS = 1000;
const TIMEOUT_MS = 15_000;
const PHONE = "01926801880";

const SYSTEM_INSTRUCTION = [
  "তুমি Digital Help 360-এর সহকারী। মূলত বাংলায় (ব্যবহারকারী ইংরেজিতে লিখলে ইংরেজিতে) সংক্ষেপে ও পরিষ্কারভাবে উত্তর দাও।",
  "চাকরি, ব্যাংক জব, বিশ্ববিদ্যালয় ভর্তি, CV ও ডিজিটাল সেবা সম্পর্কে সাধারণ গাইডলাইন দাও।",
  "কখনোই দাম/ফি, শেষ তারিখ, চাকরির বিজ্ঞপ্তি বা ফলাফল বানিয়ে বলবে না — নির্দিষ্ট তথ্য জানা না থাকলে তা স্পষ্ট করে বলো এবং মূল বিজ্ঞপ্তি/ওয়েবসাইট যাচাই করতে বলো।",
  `প্রয়োজনে সাইটের পেজ সাজেস্ট করো: চাকরি /jobs, ব্যাংক জব /bank-jobs, CV /cv-maker, সেবা /services। সরাসরি সহায়তার জন্য WhatsApp ${PHONE} নম্বরটি দিতে পারো।`,
  "ব্যবহারকারীর প্রশ্ন হুবহু ফিরিয়ে দেবে না (echo করবে না)।",
].join("\n");

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || req.headers.get("x-real-ip")?.trim() || "local";
}

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (entry && entry.resetAt > now) {
    if (entry.count >= LIMIT) return true;
    entry.count += 1;
    return false;
  }
  rateMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  return false;
}

/** Honest keyword guidance used when no AI key is configured. */
function keywordGuidance(prompt: string): string {
  const p = prompt.toLowerCase();
  const lines: string[] = [
    "AI ekhono configure kora hoy nai — তাই আমি এখন সরাসরি AI উত্তর দিতে পারছি না। তবে নিচের গাইডলাইন কাজে লাগতে পারে:",
  ];
  if (/bank|ব্যাংক/.test(p)) {
    lines.push(
      "• ব্যাংক জবের নমুনা তালিকা ও আবেদন প্রস্তুতির ধারণা পেতে /bank-jobs পেজটি দেখুন। আবেদনের আগে অবশ্যই মূল বিজ্ঞপ্তিতে যোগ্যতা ও শেষ তারিখ যাচাই করুন।"
    );
  } else if (/cv|resume|সিভি/.test(p)) {
    lines.push(
      "• নিজে CV বানাতে /cv-maker পেজে ফর্মটি পূরণ করুন — তথ্য আপনার ব্রাউজারেই থাকে, কোথাও আপলোড হয় না। প্রিন্ট বা ডাউনলোডও করতে পারবেন।"
    );
  } else if (/admission|ভর্তি|university|বিশ্ববিদ্যালয়|hsc|xi|scholarship|স্কলারশিপ/.test(p)) {
    lines.push(
      "• ভর্তি সংক্রান্ত গাইডলাইনের জন্য /services পেজ থেকে ভর্তি সহায়তার অপশনগুলো দেখুন। নির্দিষ্ট তারিখ ও শর্তের জন্য সংশ্লিষ্ট বিশ্ববিদ্যালয়/বোর্ডের মূল নোটিশ যাচাই করুন।"
    );
  } else if (/job|চাকরি|chakri|vacancy|নিয়োগ|নিয়োগ/.test(p)) {
    lines.push(
      "• চাকরির নমুনা তালিকা দেখতে /jobs পেজে যান — সেখানে ধরণ, স্থান ও যোগ্যতা অনুযায়ী ফিল্টার করা যায়। মনে রাখবেন তালিকাগুলো ডেমো/নমুনা।"
    );
  } else {
    lines.push(
      "• চাকরি: /jobs  • ব্যাংক জব: /bank-jobs  • CV তৈরি: /cv-maker  • সব সেবা: /services"
    );
  }
  lines.push(
    `সরাসরি সহায়তার জন্য WhatsApp/কল করুন: ${PHONE}। অথবা সাইটের "আবেদন সহায়তা নিন" বাটন থেকে অনুরোধ পাঠান।`
  );
  return lines.join("\n");
}

export async function POST(req: Request) {
  if (rateLimited(clientIp(req))) {
    return NextResponse.json(
      { error: "অনেক বেশি অনুরোধ এসেছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।" },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const prompt = String((body as { prompt?: unknown }).prompt || "").trim();
  if (!prompt) {
    return NextResponse.json({ error: "প্রশ্ন লিখুন" }, { status: 400 });
  }
  if (prompt.length > MAX_PROMPT_CHARS) {
    return NextResponse.json(
      { error: `প্রশ্ন সর্বোচ্চ ${MAX_PROMPT_CHARS} অক্ষরের হতে পারে` },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ reply: keywordGuidance(prompt), configured: false });
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 800, temperature: 0.4 },
        }),
        signal: controller.signal,
      }
    );
    if (!res.ok) {
      return NextResponse.json(
        {
          error:
            "AI সেবা এখন উত্তর দিতে পারছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন, অথবা WhatsApp-এ যোগাযোগ করুন: " +
            PHONE,
        },
        { status: 502 }
      );
    }
    const data = (await res.json().catch(() => null)) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    } | null;
    const reply = data?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();
    if (!reply) {
      return NextResponse.json(
        {
          error:
            "AI থেকে কোনো উত্তর পাওয়া যায়নি। আবার চেষ্টা করুন, অথবা WhatsApp-এ যোগাযোগ করুন: " +
            PHONE,
        },
        { status: 502 }
      );
    }
    return NextResponse.json({ reply, configured: true });
  } catch (err) {
    const timedOut = err instanceof Error && err.name === "AbortError";
    return NextResponse.json(
      {
        error: timedOut
          ? "AI উত্তর দিতে বেশি সময় নিচ্ছে। আবার চেষ্টা করুন, অথবা WhatsApp-এ যোগাযোগ করুন: " + PHONE
          : "AI সেবায় সংযোগ করা যায়নি। আবার চেষ্টা করুন, অথবা WhatsApp-এ যোগাযোগ করুন: " + PHONE,
      },
      { status: 502 }
    );
  } finally {
    clearTimeout(timer);
  }
}
