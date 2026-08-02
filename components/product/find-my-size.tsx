"use client";

import { useState, useTransition } from "react";
import { Ruler, Sparkles, X } from "lucide-react";
import { recommendSizeAction } from "@/app/actions/try-on";
import type { FitPreference } from "@/lib/size-recommend";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function FindMySize({
  availableSizes,
  onSelectSize,
}: {
  availableSizes: string[];
  onSelectSize: (size: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [heightCm, setHeightCm] = useState("175");
  const [weightKg, setWeightKg] = useState("72");
  const [chestCm, setChestCm] = useState("");
  const [waistCm, setWaistCm] = useState("");
  const [fit, setFit] = useState<FitPreference>("regular");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    size: string | null;
    rationale: string;
    confidence: string;
    alternates: string[];
  } | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await recommendSizeAction({
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        chestCm: chestCm ? Number(chestCm) : undefined,
        waistCm: waistCm ? Number(waistCm) : undefined,
        preferredFit: fit,
        availableSizes,
        persist: true,
      });
      if (!res.ok) {
        setError(res.error);
        setResult(null);
        return;
      }
      setResult({
        size: res.recommendation.recommendedSize,
        rationale: res.recommendation.rationale,
        confidence: res.recommendation.confidence,
        alternates: res.recommendation.alternates,
      });
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1 text-xs text-stone hover:text-ink"
      >
        <Sparkles className="h-3.5 w-3.5" />
        Find My Size
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto bg-paper p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="eyebrow">Size advice</p>
                <h3 className="mt-1 font-display text-lg">Find My Size</h3>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="heightCm">Height (cm)</Label>
                  <Input
                    id="heightCm"
                    type="number"
                    min={120}
                    max={230}
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="weightKg">Weight (kg)</Label>
                  <Input
                    id="weightKg"
                    type="number"
                    min={35}
                    max={250}
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="chestCm">Chest (cm) — optional</Label>
                  <Input
                    id="chestCm"
                    type="number"
                    min={70}
                    max={160}
                    value={chestCm}
                    onChange={(e) => setChestCm(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="waistCm">Waist (cm) — optional</Label>
                  <Input
                    id="waistCm"
                    type="number"
                    min={55}
                    max={160}
                    value={waistCm}
                    onChange={(e) => setWaistCm(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label>Preferred fit</Label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(["slim", "regular", "relaxed"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFit(option)}
                      className={`h-10 border text-xs uppercase tracking-wide transition-colors ${
                        fit === option
                          ? "border-ink bg-ink text-paper"
                          : "border-line hover:border-ink"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              {error && <p className="text-sm text-error">{error}</p>}

              <Button type="submit" className="w-full" disabled={pending}>
                {pending ? "Calculating…" : "Recommend size"}
              </Button>
            </form>

            {result && (
              <div className="mt-6 border-t border-line pt-6">
                <div className="flex items-start gap-3">
                  <Ruler className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-display text-2xl">
                      {result.size ?? "—"}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-wide text-stone">
                      Confidence: {result.confidence}
                    </p>
                    <p className="mt-3 text-sm text-ink-soft">{result.rationale}</p>
                    {result.size && (
                      <Button
                        type="button"
                        size="sm"
                        className="mt-4"
                        onClick={() => {
                          onSelectSize(result.size!);
                          setOpen(false);
                        }}
                      >
                        Use size {result.size}
                      </Button>
                    )}
                    {result.alternates.length > 0 && (
                      <p className="mt-3 text-xs text-stone">
                        Also consider: {result.alternates.join(", ")}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
