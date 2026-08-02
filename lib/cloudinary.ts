import { v2 as cloudinary } from "cloudinary";

/** Name of the signed Cloudinary upload preset used for all RAIS uploads. */
export const CLOUDINARY_UPLOAD_PRESET =
  process.env.CLOUDINARY_UPLOAD_PRESET || "rais";

let configured = false;

export function configureCloudinary() {
  if (configured) return cloudinary;

  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;

  if (
    !cloud_name ||
    !api_key ||
    !api_secret ||
    cloud_name.includes("replace_me")
  ) {
    console.warn("[cloudinary] credentials missing or placeholder — not configured");
    return cloudinary;
  }

  cloudinary.config({
    cloud_name,
    api_key,
    api_secret,
    secure: true,
  });
  configured = true;
  return cloudinary;
}

export function getCloudinary() {
  return configureCloudinary();
}

/** Whether real (non-placeholder) Cloudinary credentials are present. */
export function isCloudinaryConfigured(): boolean {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;

  return Boolean(
    cloud_name &&
      api_key &&
      api_secret &&
      !cloud_name.includes("replace_me"),
  );
}

export type SignedUploadParams = {
  timestamp: number;
  signature: string;
  apiKey: string;
  cloudName: string;
  uploadPreset: string;
  folder?: string;
};

/**
 * Builds the signature + params needed for a direct (browser or mobile)
 * upload to Cloudinary using the signed `rais` upload preset.
 *
 * Only the parameters that will actually be sent with the upload request
 * may be included when signing, per Cloudinary's signing rules — so this
 * signs exactly `{ timestamp, upload_preset, folder? }`.
 */
export function getSignedUploadParams(folder?: string): SignedUploadParams {
  const client = configureCloudinary();
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME ?? "";
  const api_key = process.env.CLOUDINARY_API_KEY ?? "";
  const api_secret = process.env.CLOUDINARY_API_SECRET ?? "";

  const timestamp = Math.round(Date.now() / 1000);
  const paramsToSign: Record<string, string | number> = {
    timestamp,
    upload_preset: CLOUDINARY_UPLOAD_PRESET,
  };
  if (folder) {
    paramsToSign.folder = folder;
  }

  const signature = client.utils.api_sign_request(paramsToSign, api_secret);

  return {
    timestamp,
    signature,
    apiKey: api_key,
    cloudName: cloud_name,
    uploadPreset: CLOUDINARY_UPLOAD_PRESET,
    folder,
  };
}

export type UploadImageOptions = {
  folder?: string;
};

export type UploadImageResult = {
  url: string;
  publicId: string;
};

/**
 * Server-side upload of an image buffer to Cloudinary using the signed
 * `rais` upload preset (overwrite + unique filename are configured on the
 * preset itself in the Cloudinary dashboard).
 */
export function uploadImageBuffer(
  buffer: Buffer,
  options: UploadImageOptions = {},
): Promise<UploadImageResult> {
  const client = configureCloudinary();

  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      {
        upload_preset: CLOUDINARY_UPLOAD_PRESET,
        folder: options.folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload failed"));
          return;
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });
}

export { cloudinary };
