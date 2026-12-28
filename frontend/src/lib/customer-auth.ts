// Customer Google login (lightweight OAuth 2.0, no extra dependency).
// Guest ordering never requires this. Admin auth is separate and untouched.
//
// Required env (Vercel Production): GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
// AUTH_SECRET (long random string; falls back to the client secret for
// cookie signing if unset). Authorized redirect URI in Google Cloud:
//   https://digitalhelp-360.vercel.app/api/auth/callback/google

import { createHmac, timingSafeEqual } from "node:crypto";

export const CUSTOMER_COOKIE = "dh360_customer";
export const OAUTH_STATE_COOKIE = "dh360_oauth_state";

export type CustomerUser = {
  name: string;
  email: string;
  picture?: string;
};

export function googleAuthConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

function secret(env: Record<string, string | undefined>): string {
  return env.AUTH_SECRET || env.GOOGLE_CLIENT_SECRET || "";
}

function b64url(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

export function signCustomerSession(
  user: CustomerUser,
  env: Record<string, string | undefined> = process.env,
  now: Date = new Date()
): string | null {
  const key = secret(env);
  if (!key) return null;
  const payload = b64url(
    JSON.stringify({ ...user, exp: Math.floor(now.getTime() / 1000) + 30 * 24 * 3600 })
  );
  const sig = createHmac("sha256", key).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyCustomerSession(
  token: string | undefined | null,
  env: Record<string, string | undefined> = process.env,
  now: Date = new Date()
): CustomerUser | null {
  const key = secret(env);
  if (!key || !token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = createHmac("sha256", key).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof data?.email !== "string" || typeof data?.name !== "string") return null;
    if (typeof data.exp !== "number" || data.exp < Math.floor(now.getTime() / 1000)) return null;
    return {
      name: data.name,
      email: data.email,
      picture: typeof data.picture === "string" ? data.picture : undefined,
    };
  } catch {
    return null;
  }
}
