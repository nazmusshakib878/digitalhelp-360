import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE,
  googleAuthConfigured,
  verifyCustomerSession,
} from "@/lib/customer-auth";

export async function GET() {
  const jar = await cookies();
  const user = verifyCustomerSession(jar.get(CUSTOMER_COOKIE)?.value);
  return NextResponse.json({ user, googleConfigured: googleAuthConfigured() });
}
