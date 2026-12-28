import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  adminCredentialsFromEnv,
  createAdminSessionToken,
  credentialsMatch,
} from "@/lib/admin-session";

/**
 * Admin username/password login.
 * Credentials live only in server env ADMIN_USERNAME / ADMIN_PASSWORD.
 * Success sets an httpOnly signed session cookie. Wrong credentials get
 * one generic error (no user enumeration); repeated failures are
 * rate-limited per IP (in-memory, best effort on serverless).
 */

const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; resetAt: number }>();

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

function isRateLimited(ip: string): boolean {
  const entry = failures.get(ip);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    failures.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

function recordFailure(ip: string) {
  const now = Date.now();
  const entry = failures.get(ip);
  if (!entry || now > entry.resetAt) {
    failures.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export async function POST(req: Request) {
  const credentials = adminCredentialsFromEnv();
  if (!credentials) {
    return NextResponse.json(
      {
        error:
          "অ্যাডমিন লগইন সেট করা নেই — সার্ভারে ADMIN_USERNAME ও ADMIN_PASSWORD সেট করতে হবে।",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const ip = clientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "অনেকবার ভুল চেষ্টা হয়েছে — কিছুক্ষণ পর আবার চেষ্টা করুন।" },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: { username?: unknown; password?: unknown };
  try {
    body = (await req.json()) as { username?: unknown; password?: unknown };
  } catch {
    return NextResponse.json(
      { error: "ইউজারনেম বা পাসওয়ার্ড ভুল।" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!credentialsMatch(body, credentials)) {
    recordFailure(ip);
    return NextResponse.json(
      { error: "ইউজারনেম বা পাসওয়ার্ড ভুল।" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  failures.delete(ip);
  const response = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
  response.cookies.set(ADMIN_SESSION_COOKIE, createAdminSessionToken(credentials), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}
