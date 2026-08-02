"use client";

import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import { Label } from "@/components/ui/label";

type UploadResponse = { url: string; publicId: string };
type UploadError = { error: string };

export function ImageUpload({
  name = "imageUrl",
  label = "Product Image",
  defaultUrl,
}: {
  name?: string;
  label?: string;
  defaultUrl?: string | null;
}) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(defaultUrl ?? null);
  const [imageUrl, setImageUrl] = useState<string>(defaultUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setPreviewUrl(URL.createObjectURL(file));
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/cloudinary/upload", {
        method: "POST",
        body: formData,
      });

      const data: UploadResponse | UploadError = await response.json();

      if (!response.ok || "error" in data) {
        setError("error" in data ? data.error : "Upload failed.");
        return;
      }

      setImageUrl(data.url);
      setPreviewUrl(data.url);
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="image-upload-input">{label}</Label>
      <input type="hidden" name={name} value={imageUrl} />
      <input
        id="image-upload-input"
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={uploading}
        className="text-sm text-ink-soft file:mr-4 file:border file:border-line file:bg-paper file:px-4 file:py-2 file:text-xs file:uppercase file:tracking-wide"
      />
      {uploading && <p className="text-xs text-stone">Uploading…</p>}
      {error && <p className="text-xs text-error">{error}</p>}
      {previewUrl ? (
        <div className="relative mt-2 h-32 w-32 overflow-hidden border border-line">
          <Image src={previewUrl} alt="Preview" fill className="object-cover" unoptimized />
        </div>
      ) : (
        <p className="text-xs text-stone">
          No image uploaded yet — a default placeholder will be used.
        </p>
      )}
    </div>
  );
}
