import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { googleAuthConfigured, OAUTH_STATE_COOKIE } from "@/lib/customer-auth";

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  if (!googleAuthConfigured()) {
    return NextResponse.redirect(`${origin}/account?google=setup`);
  }
  const state = randomBytes(24).toString("base64url");
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID as string,
    redirect_uri: `${origin}/api/auth/callback/google`,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  const res = NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params}`
  );
  res.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return res;
}
