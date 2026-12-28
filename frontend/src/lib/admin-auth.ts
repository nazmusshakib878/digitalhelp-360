import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";

/** Returns an error response if the request is not an authorized admin request, else null. */
export function requireAdmin(req: Request): NextResponse | null {
  const expected = process.env.ADMIN_API_TOKEN;
  if (!expected) {
    return NextResponse.json(
      { error: "Admin API is not configured. Set ADMIN_API_TOKEN on the server." },
      { status: 503 }
    );
  }
  const provided = req.headers.get("x-admin-token") || "";
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
