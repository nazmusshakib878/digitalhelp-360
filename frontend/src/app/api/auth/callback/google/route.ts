import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE,
  googleAuthConfigured,
  OAUTH_STATE_COOKIE,
  signCustomerSession,
} from "@/lib/customer-auth";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const fail = () => NextResponse.redirect(`${origin}/account?google=error`);
  if (!googleAuthConfigured()) {
    return NextResponse.redirect(`${origin}/account?google=setup`);
  }
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const jar = await cookies();
  const expectedState = jar.get(OAUTH_STATE_COOKIE)?.value;
  if (!code || !state || !expectedState || state !== expectedState) return fail();

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID as string,
        client_secret: process.env.GOOGLE_CLIENT_SECRET as string,
        redirect_uri: `${origin}/api/auth/callback/google`,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) return fail();
    const token = await tokenRes.json();
    if (!token?.access_token) return fail();

    const profileRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      { headers: { Authorization: `Bearer ${token.access_token}` } }
    );
    if (!profileRes.ok) return fail();
    const profile = await profileRes.json();
    if (!profile?.email) return fail();

    const session = signCustomerSession({
      name: typeof profile.name === "string" ? profile.name : profile.email,
      email: profile.email,
      picture: typeof profile.picture === "string" ? profile.picture : undefined,
    });
    if (!session) return fail();

    const res = NextResponse.redirect(`${origin}/account?google=ok`);
    res.cookies.set(CUSTOMER_COOKIE, session, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 3600,
    });
    res.cookies.delete(OAUTH_STATE_COOKIE);
    return res;
  } catch {
    return fail();
  }
}
