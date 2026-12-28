import { createHash, createHmac, timingSafeEqual } from "crypto";

/**
 * Admin username/password session helpers (server-only).
 *
 * Credentials come ONLY from server env vars ADMIN_USERNAME /
 * ADMIN_PASSWORD — never hardcode them in code (this repo is public).
 * A successful login issues an HMAC-signed, httpOnly session cookie;
 * the signing secret is ADMIN_SESSION_SECRET when set, otherwise it is
 * derived server-side from the configured credentials, so changing the
 * password invalidates existing sessions.
 */

export const ADMIN_SESSION_COOKIE = "dh360_admin_session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days

export type AdminCredentials = { username: string; password: string };

export function adminCredentialsFromEnv(
  env: Record<string, string | undefined> = process.env
): AdminCredentials | null {
  const username = env.ADMIN_USERNAME?.trim();
  const password = env.ADMIN_PASSWORD;
  if (!username || !password) return null;
  return { username, password };
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

/** Constant-time string comparison (hash first so lengths never leak). */
export function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(sha256(a), sha256(b));
}

export function credentialsMatch(
  provided: { username?: unknown; password?: unknown },
  expected: AdminCredentials
): boolean {
  if (typeof provided.username !== "string" || typeof provided.password !== "string") {
    return false;
  }
  // Compare both fields always, so timing does not reveal which was wrong.
  const userOk = safeEqual(provided.username.trim(), expected.username);
  const passOk = safeEqual(provided.password, expected.password);
  return userOk && passOk;
}

function sessionSecret(
  credentials: AdminCredentials,
  env: Record<string, string | undefined>
): string {
  if (env.ADMIN_SESSION_SECRET) return env.ADMIN_SESSION_SECRET;
  return createHash("sha256")
    .update(`dh360-admin-session:${credentials.username}:${credentials.password}`, "utf8")
    .digest("hex");
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload, "utf8").digest("base64url");
}

export function createAdminSessionToken(
  credentials: AdminCredentials,
  env: Record<string, string | undefined> = process.env,
  nowSeconds: number = Math.floor(Date.now() / 1000)
): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: credentials.username,
      exp: nowSeconds + ADMIN_SESSION_MAX_AGE_SECONDS,
    }),
    "utf8"
  ).toString("base64url");
  return `${payload}.${sign(payload, sessionSecret(credentials, env))}`;
}

export function verifyAdminSessionToken(
  token: string | null | undefined,
  credentials: AdminCredentials | null,
  env: Record<string, string | undefined> = process.env,
  nowSeconds: number = Math.floor(Date.now() / 1000)
): boolean {
  if (!token || !credentials) return false;
  const [payload, signature, ...rest] = token.split(".");
  if (!payload || !signature || rest.length > 0) return false;
  const expected = sign(payload, sessionSecret(credentials, env));
  if (!safeEqual(signature, expected)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      sub?: unknown;
      exp?: unknown;
    };
    return (
      typeof data.sub === "string" &&
      safeEqual(data.sub, credentials.username) &&
      typeof data.exp === "number" &&
      data.exp > nowSeconds
    );
  } catch {
    return false;
  }
}

export function sessionTokenFromCookieHeader(
  cookieHeader: string | null | undefined
): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [name, ...valueParts] = part.trim().split("=");
    if (name === ADMIN_SESSION_COOKIE) {
      const value = valueParts.join("=");
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    }
  }
  return null;
}
