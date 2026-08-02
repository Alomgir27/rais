/**
 * Virtual Try-On provider.
 *
 * Real AI: fal.ai FASHN v1.6 when `FAL_KEY` is set.
 * Demo: CSS/canvas composite fallback when the key is missing/placeholder.
 */

const FAL_TRYON_URL = "https://fal.run/fal-ai/fashn/tryon/v1.6";

export function isTryOnAiConfigured(): boolean {
  const key = process.env.FAL_KEY;
  return Boolean(key && !key.includes("replace_me") && key.length > 8);
}

export type TryOnCategory = "auto" | "tops" | "bottoms" | "one-pieces";

export type TryOnGenerateInput = {
  personImageUrl: string;
  garmentImageUrl: string;
  category?: TryOnCategory;
};

export type TryOnGenerateResult = {
  resultImageUrl: string;
  isDemo: boolean;
  provider: "fal" | "demo";
};

function inferCategoryFromProductName(name?: string): TryOnCategory {
  if (!name) return "auto";
  const n = name.toLowerCase();
  if (
    n.includes("jean") ||
    n.includes("trouser") ||
    n.includes("pant") ||
    n.includes("chino") ||
    n.includes("short")
  ) {
    return "bottoms";
  }
  if (n.includes("jumpsuit") || n.includes("overall")) return "one-pieces";
  if (
    n.includes("shirt") ||
    n.includes("tee") ||
    n.includes("jacket") ||
    n.includes("overshirt") ||
    n.includes("hoodie") ||
    n.includes("sweater") ||
    n.includes("coat")
  ) {
    return "tops";
  }
  return "auto";
}

export { inferCategoryFromProductName };

async function generateWithFal(
  input: TryOnGenerateInput,
): Promise<TryOnGenerateResult> {
  const key = process.env.FAL_KEY!;
  const res = await fetch(FAL_TRYON_URL, {
    method: "POST",
    headers: {
      Authorization: `Key ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model_image: input.personImageUrl,
      garment_image: input.garmentImageUrl,
      category: input.category ?? "auto",
      mode: "balanced",
      garment_photo_type: "auto",
      num_samples: 1,
      output_format: "png",
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `Try-on AI failed (${res.status}): ${text.slice(0, 240) || res.statusText}`,
    );
  }

  const data = (await res.json()) as {
    images?: Array<{ url?: string }>;
    image?: { url?: string };
  };

  const url = data.images?.[0]?.url ?? data.image?.url;
  if (!url) {
    throw new Error("Try-on AI returned no image URL");
  }

  return { resultImageUrl: url, isDemo: false, provider: "fal" };
}

/**
 * Demo "result" — returns the person image as the result URL and flags
 * `isDemo` so the client can render a branded composite preview.
 * Callers that need a persistable demo image should composite client-side
 * and upload the canvas blob.
 */
async function generateDemo(
  input: TryOnGenerateInput,
): Promise<TryOnGenerateResult> {
  return {
    resultImageUrl: input.personImageUrl,
    isDemo: true,
    provider: "demo",
  };
}

export async function generateTryOnImage(
  input: TryOnGenerateInput,
): Promise<TryOnGenerateResult> {
  if (isTryOnAiConfigured()) {
    return generateWithFal(input);
  }
  return generateDemo(input);
}
