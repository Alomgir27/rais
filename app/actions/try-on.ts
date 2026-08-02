"use server";

import { auth } from "@/lib/auth";
import * as commerce from "@/lib/commerce";
import {
  recommendSize,
  type FitPreference,
  type SizeRecommendResult,
} from "@/lib/size-recommend";
import {
  generateTryOnImage,
  inferCategoryFromProductName,
  isTryOnAiConfigured,
  type TryOnCategory,
} from "@/lib/try-on";

export type GenerateTryOnResult =
  | {
      ok: true;
      resultImageUrl: string;
      isDemo: boolean;
      provider: "fal" | "demo";
      personImageUrl: string;
      garmentImageUrl: string;
    }
  | { ok: false; error: string };

export async function generateTryOnAction(input: {
  personImageUrl: string;
  garmentImageUrl: string;
  productName?: string;
  category?: TryOnCategory;
}): Promise<GenerateTryOnResult> {
  if (!input.personImageUrl?.trim() || !input.garmentImageUrl?.trim()) {
    return { ok: false, error: "Both a photo and a garment image are required." };
  }

  try {
    const category =
      input.category ?? inferCategoryFromProductName(input.productName);
    const result = await generateTryOnImage({
      personImageUrl: input.personImageUrl,
      garmentImageUrl: input.garmentImageUrl,
      category,
    });

    return {
      ok: true,
      resultImageUrl: result.resultImageUrl,
      isDemo: result.isDemo,
      provider: result.provider,
      personImageUrl: input.personImageUrl,
      garmentImageUrl: input.garmentImageUrl,
    };
  } catch (err) {
    console.error("[try-on] generate failed", err);
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Could not generate try-on. Please try again.",
    };
  }
}

export async function saveTryOnLookAction(input: {
  productId: string;
  size?: string | null;
  color?: string | null;
  personImageUrl: string;
  garmentImageUrl: string;
  resultImageUrl: string;
  isDemo?: boolean;
}): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: "Sign in to save looks." };
  }

  if (
    !input.resultImageUrl?.startsWith("http") &&
    !input.resultImageUrl?.startsWith("data:image/")
  ) {
    return { ok: false, error: "Invalid result image." };
  }

  // Avoid huge data-URI blobs in Postgres
  if (
    input.resultImageUrl.startsWith("data:image/") &&
    input.resultImageUrl.length > 1_500_000
  ) {
    return {
      ok: false,
      error: "Image too large to save. Configure Cloudinary or use AI try-on.",
    };
  }

  return commerce.saveTryOnLook({
    userId: session.user.id,
    productId: input.productId,
    size: input.size,
    color: input.color,
    personImageUrl: input.personImageUrl,
    garmentImageUrl: input.garmentImageUrl,
    resultImageUrl: input.resultImageUrl,
    isDemo: input.isDemo,
  });
}

export async function deleteTryOnLookAction(
  lookId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: "Sign in required." };
  }
  return commerce.deleteTryOnLook(session.user.id, lookId);
}

export async function recommendSizeAction(input: {
  heightCm: number;
  weightKg: number;
  chestCm?: number;
  waistCm?: number;
  preferredFit?: FitPreference;
  availableSizes: string[];
  persist?: boolean;
}): Promise<
  | { ok: true; recommendation: SizeRecommendResult }
  | { ok: false; error: string }
> {
  if (
    !Number.isFinite(input.heightCm) ||
    input.heightCm < 120 ||
    input.heightCm > 230
  ) {
    return { ok: false, error: "Enter a valid height in cm (120–230)." };
  }
  if (
    !Number.isFinite(input.weightKg) ||
    input.weightKg < 35 ||
    input.weightKg > 250
  ) {
    return { ok: false, error: "Enter a valid weight in kg (35–250)." };
  }

  const recommendation = recommendSize({
    heightCm: input.heightCm,
    weightKg: input.weightKg,
    chestCm: input.chestCm,
    waistCm: input.waistCm,
    preferredFit: input.preferredFit,
    availableSizes: input.availableSizes,
  });

  if (input.persist) {
    const session = await auth();
    if (session?.user?.id) {
      await commerce.upsertSizeProfile({
        userId: session.user.id,
        heightCm: input.heightCm,
        weightKg: input.weightKg,
        chestCm: input.chestCm ?? null,
        waistCm: input.waistCm ?? null,
        preferredFit: input.preferredFit ?? "regular",
      });
    }
  }

  return { ok: true, recommendation };
}

export async function getTryOnConfigAction(): Promise<{
  aiEnabled: boolean;
}> {
  return { aiEnabled: isTryOnAiConfigured() };
}
