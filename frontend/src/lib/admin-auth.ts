import { NextResponse } from "next/server";
import {
  adminCredentialsFromEnv,
  safeEqual,
  sessionTokenFromCookieHeader,
  verifyAdminSessionToken,
} from "@/lib/admin-session";

/**
 * Admin authorization for protected APIs.
 * Primary: username/password login session cookie (ADMIN_USERNAME /
 * ADMIN_PASSWORD env). Fallback: x-admin-token header, only when
 * ADMIN_API_TOKEN env is set. Neither configured -> 503 (locked).
 */
export function isAdminRequest(req: Request): boolean {
  const credentials = adminCredentialsFromEnv();
  const token = sessionTokenFromCookieHeader(req.headers.get("cookie"));
  if (verifyAdminSessionToken(token, credentials)) return true;

  const apiToken = process.env.ADMIN_API_TOKEN;
  if (apiToken) {
    const provided = req.headers.get("x-admin-token") || "";
    if (provided && safeEqual(provided, apiToken)) return true;
  }
  return false;
}

/** Returns an error response if the request is not an authorized admin request, else null. */
export function requireAdmin(req: Request): NextResponse | null {
  if (isAdminRequest(req)) return null;

  const configured =
    adminCredentialsFromEnv() !== null || Boolean(process.env.ADMIN_API_TOKEN);
  if (!configured) {
    return NextResponse.json(
      {
        error:
          "Admin login is not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD on the server.",
      },
      { status: 503 }
    );
  }
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
