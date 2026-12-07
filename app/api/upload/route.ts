import { NextResponse } from "next/server";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { getViewer } from "@/lib/auth";
import { errorMessage, jsonError } from "@/lib/api";
import { enforceRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]);

function uploadBuffer(buffer: Buffer): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: "codeify-blogs", resource_type: "image" }, (error, result) => {
        if (error || !result) reject(error ?? new Error("Upload returned no result"));
        else resolve(result);
      })
      .end(buffer);
  });
}

export async function POST(req: Request) {
  try {
    const { user, isAdmin } = await getViewer();
    if (!isAdmin) return jsonError("Unauthorized", 403);

    const { limited, headers } = enforceRateLimit(req, "sensitive", user?.id);
    if (limited) return limited;

    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      console.error("[Upload] Missing Cloudinary configuration");
      return jsonError(
        "Server misconfiguration: Missing Cloudinary environment variables. Please check your production settings.",
        500
      );
    }
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
    });

    const file = (await req.formData()).get("file");
    if (!(file instanceof File)) return jsonError("No file provided", 400);
    if (!ALLOWED_TYPES.has(file.type)) {
      return jsonError("Unsupported file type. Upload a JPEG, PNG, WebP, AVIF or GIF image.", 415);
    }
    if (file.size > MAX_BYTES) {
      return jsonError(`Image is too large (max ${MAX_BYTES / 1024 / 1024} MB).`, 413);
    }

    const result = await uploadBuffer(Buffer.from(await file.arrayBuffer()));
    return NextResponse.json(result, { headers });
  } catch (err) {
    console.error("[Upload Error]", err);
    return jsonError(errorMessage(err, "Upload failed due to an unexpected server error"), 500);
  }
}
