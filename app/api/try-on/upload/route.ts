import { NextResponse } from "next/server";
import {
  isCloudinaryConfigured,
  uploadImageBuffer,
} from "@/lib/cloudinary";

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

/**
 * Customer photo upload for Virtual Try-On.
 * Uses Cloudinary when configured; otherwise returns a data URL
 * (suitable for fal base64 input / demo preview, not ideal for long-term storage).
 */
export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be under 8 MB." },
        { status: 400 },
      );
    }

    const type = file.type || "image/jpeg";
    if (!ALLOWED.has(type) && !type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Please upload a JPEG, PNG, or WebP photo." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    if (isCloudinaryConfigured()) {
      const uploaded = await uploadImageBuffer(buffer, {
        folder: "rais/try-on",
      });
      return NextResponse.json({
        url: uploaded.url,
        publicId: uploaded.publicId,
        storage: "cloudinary",
      });
    }

    const base64 = buffer.toString("base64");
    const dataUrl = `data:${type};base64,${base64}`;
    return NextResponse.json({
      url: dataUrl,
      storage: "inline",
    });
  } catch (err) {
    console.error("[try-on/upload]", err);
    return NextResponse.json(
      { error: "Upload failed. Please try another photo." },
      { status: 500 },
    );
  }
}
