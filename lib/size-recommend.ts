export type FitPreference = "slim" | "regular" | "relaxed";

export type SizeRecommendInput = {
  heightCm: number;
  weightKg: number;
  chestCm?: number;
  waistCm?: number;
  preferredFit?: FitPreference;
  /** Available sizes on the selected color, e.g. ["S","M","L","32","34"] */
  availableSizes: string[];
};

export type SizeRecommendResult = {
  recommendedSize: string | null;
  confidence: "high" | "medium" | "low";
  rationale: string;
  alternates: string[];
};

const ALPHA_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"] as const;

function isNumericSize(size: string): boolean {
  return /^\d{2,3}$/.test(size.trim());
}

function scoreAlphaSize(
  heightCm: number,
  weightKg: number,
  chestCm: number | undefined,
  fit: FitPreference,
): string {
  // Rough BMI + height heuristic for tops / outerwear
  const bmi = weightKg / (heightCm / 100) ** 2;
  let idx = 2; // M

  if (bmi < 19) idx = 1; // S
  else if (bmi < 23) idx = 2; // M
  else if (bmi < 27) idx = 3; // L
  else if (bmi < 31) idx = 4; // XL
  else idx = 5; // XXL

  if (heightCm >= 188) idx = Math.min(idx + 1, ALPHA_ORDER.length - 1);
  if (heightCm <= 165) idx = Math.max(idx - 1, 0);

  if (chestCm) {
    if (chestCm < 92) idx = Math.min(idx, 1);
    else if (chestCm < 100) idx = Math.min(Math.max(idx, 1), 2);
    else if (chestCm < 108) idx = Math.min(Math.max(idx, 2), 3);
    else if (chestCm < 116) idx = Math.min(Math.max(idx, 3), 4);
    else idx = Math.max(idx, 4);
  }

  if (fit === "slim") idx = Math.max(idx - 1, 0);
  if (fit === "relaxed") idx = Math.min(idx + 1, ALPHA_ORDER.length - 1);

  return ALPHA_ORDER[idx]!;
}

function scoreNumericWaist(
  waistCm: number | undefined,
  weightKg: number,
  fit: FitPreference,
): number {
  // Prefer measured waist; else estimate from weight
  let waistIn =
    waistCm != null
      ? waistCm / 2.54
      : 28 + (weightKg - 60) * 0.18;

  if (fit === "slim") waistIn -= 1;
  if (fit === "relaxed") waistIn += 1;

  return Math.round(waistIn);
}

function closestAvailable(
  target: string,
  available: string[],
): { size: string | null; alternates: string[] } {
  if (available.length === 0) return { size: null, alternates: [] };

  const exact = available.find(
    (s) => s.toUpperCase() === target.toUpperCase(),
  );
  if (exact) {
    const others = available.filter((s) => s !== exact).slice(0, 2);
    return { size: exact, alternates: others };
  }

  if (isNumericSize(target)) {
    const numeric = available
      .filter(isNumericSize)
      .map((s) => Number(s))
      .sort((a, b) => a - b);
    if (numeric.length === 0) {
      return { size: available[0] ?? null, alternates: available.slice(1, 3) };
    }
    const t = Number(target);
    let best = numeric[0]!;
    for (const n of numeric) {
      if (Math.abs(n - t) < Math.abs(best - t)) best = n;
    }
    const size = String(best);
    const alternates = numeric
      .filter((n) => n !== best)
      .slice(0, 2)
      .map(String);
    return { size, alternates };
  }

  const upperAvail = available.map((s) => s.toUpperCase());
  const targetIdx = ALPHA_ORDER.indexOf(
    target.toUpperCase() as (typeof ALPHA_ORDER)[number],
  );
  if (targetIdx === -1) {
    return { size: available[0] ?? null, alternates: available.slice(1, 3) };
  }

  let bestSize = available[0]!;
  let bestDist = Infinity;
  for (let i = 0; i < available.length; i++) {
    const idx = ALPHA_ORDER.indexOf(
      upperAvail[i] as (typeof ALPHA_ORDER)[number],
    );
    if (idx === -1) continue;
    const dist = Math.abs(idx - targetIdx);
    if (dist < bestDist) {
      bestDist = dist;
      bestSize = available[i]!;
    }
  }

  return {
    size: bestSize,
    alternates: available.filter((s) => s !== bestSize).slice(0, 2),
  };
}

export function recommendSize(input: SizeRecommendInput): SizeRecommendResult {
  const fit = input.preferredFit ?? "regular";
  const available = input.availableSizes.filter(Boolean);

  if (available.length === 0) {
    return {
      recommendedSize: null,
      confidence: "low",
      rationale: "No sizes are available for this colour.",
      alternates: [],
    };
  }

  const mostlyNumeric =
    available.filter(isNumericSize).length >= available.length / 2;

  let target: string;
  let confidence: SizeRecommendResult["confidence"] = "medium";
  let rationale: string;

  if (mostlyNumeric) {
    const waist = scoreNumericWaist(input.waistCm, input.weightKg, fit);
    target = String(waist);
    confidence = input.waistCm ? "high" : "medium";
    rationale = input.waistCm
      ? `Based on your ${input.waistCm} cm waist and ${fit} fit preference, we recommend waist ${target}.`
      : `Estimated from your height/weight for a ${fit} fit — confirm with the size guide if between sizes.`;
  } else {
    target = scoreAlphaSize(
      input.heightCm,
      input.weightKg,
      input.chestCm,
      fit,
    );
    confidence = input.chestCm ? "high" : "medium";
    rationale = input.chestCm
      ? `Based on your chest measurement and ${fit} fit preference, we recommend ${target}.`
      : `Based on your height, weight, and ${fit} fit preference, we recommend ${target}.`;
  }

  const { size, alternates } = closestAvailable(target, available);

  if (size && size.toUpperCase() !== target.toUpperCase()) {
    confidence = "low";
    rationale += ` Closest available size is ${size}.`;
  }

  return {
    recommendedSize: size,
    confidence,
    rationale,
    alternates,
  };
}
