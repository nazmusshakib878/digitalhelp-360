import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import {
  fileContentType,
  isValidUploadPathname,
  MAX_FILE_BYTES,
  validateFiles,
} from "@/lib/order";
import { blobConfigured } from "@/lib/store";

/**
 * Direct-to-Blob client upload token route. Files go browser -> private
 * Vercel Blob store directly, bypassing the ~4.5 MB serverless body
 * limit, so 25 MB files work. Token is restricted to one pathname under
 * documents/tmp-<uuid>/, one allowed content type and the declared size.
 * Guest ordering stays possible; abuse is bounded by type/size/path rules.
 */
export async function POST(req: Request) {
  if (!blobConfigured()) {
    return NextResponse.json(
      { error: "ডকুমেন্ট আপলোড এখন পাওয়া যাচ্ছে না" },
      { status: 503 }
    );
  }
  let body: HandleUploadBody;
  try {
    body = (await req.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  try {
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!isValidUploadPathname(pathname)) {
          throw new Error("Invalid upload path");
        }
        let meta: { name?: unknown; size?: unknown } = {};
        try {
          meta = JSON.parse(clientPayload || "{}");
        } catch {
          throw new Error("Invalid upload info");
        }
        const name = typeof meta.name === "string" ? meta.name : "";
        const size = typeof meta.size === "number" ? meta.size : NaN;
        const type = fileContentType(name);
        if (!type || fileContentType(pathname) !== type) {
          throw new Error("File type not allowed");
        }
        const err = validateFiles([{ name, size, type }]);
        if (err) throw new Error(err);
        return {
          allowedContentTypes: [type],
          maximumSizeInBytes: Math.min(size, MAX_FILE_BYTES),
          validUntil: Date.now() + 15 * 60 * 1000,
          addRandomSuffix: false,
          allowOverwrite: false,
          tokenPayload: JSON.stringify({ name, size }),
        };
      },
      onUploadCompleted: async () => {
        // Order submit references the pathname; server verifies via head().
      },
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error("Upload token failed:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 400 }
    );
  }
}
