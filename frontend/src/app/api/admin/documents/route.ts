import { NextResponse } from "next/server";
import { get } from "@vercel/blob";
import { requireAdmin } from "@/lib/admin-auth";

/**
 * Stream a private Blob document to a logged-in admin only.
 * Path must be a documents/<order-id>/<file> pathname — order JSON
 * blobs and anything else are never served here.
 */
export async function GET(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const pathname = new URL(req.url).searchParams.get("path") || "";
  if (
    !pathname.startsWith("documents/") ||
    pathname.includes("..") ||
    pathname.length > 500
  ) {
    return NextResponse.json({ error: "Invalid document path" }, { status: 400 });
  }
  const result = await get(pathname, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }
  const rawName = pathname.split("/").pop() || "document";
  const fileName = rawName.replace(/^[0-9a-f]{8}-[0-9a-f-]{27,}-/i, "") || rawName;
  return new NextResponse(result.stream, {
    headers: {
      "Content-Type": result.blob.contentType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${fileName.replace(/"/g, "")}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    },
  });
}
