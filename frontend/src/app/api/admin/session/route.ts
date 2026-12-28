import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { adminCredentialsFromEnv } from "@/lib/admin-session";

export async function GET(req: Request) {
  return NextResponse.json(
    {
      authenticated: isAdminRequest(req),
      configured:
        adminCredentialsFromEnv() !== null || Boolean(process.env.ADMIN_API_TOKEN),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
