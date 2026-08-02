import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getSignedUploadParams, isCloudinaryConfigured } from "@/lib/cloudinary";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: "Cloudinary is not configured on this deployment." },
      { status: 400 },
    );
  }

  let folder: string | undefined;
  try {
    const body = await request.json();
    folder = typeof body?.folder === "string" && body.folder ? body.folder : undefined;
  } catch {
    folder = undefined;
  }

  const params = getSignedUploadParams(folder);
  return NextResponse.json(params);
}
