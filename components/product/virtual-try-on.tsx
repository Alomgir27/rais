"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Camera, Loader2, Sparkles, Upload, X } from "lucide-react";
import {
  generateTryOnAction,
  getTryOnConfigAction,
  saveTryOnLookAction,
} from "@/app/actions/try-on";
import { composeDemoTryOn } from "@/lib/demo-try-on-composite";
import { Button } from "@/components/ui/button";

type Step = "upload" | "processing" | "result";

export function VirtualTryOn({
  productId,
  productName,
  garmentImageUrl,
  selectedSize,
  selectedColor,
}: {
  productId: string;
  productName: string;
  garmentImageUrl: string | null;
  selectedSize: string | null;
  selectedColor: string;
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("upload");
  const [personUrl, setPersonUrl] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getTryOnConfigAction().then((c) => setAiEnabled(c.aiEnabled));
  }, []);

  function reset() {
    setStep("upload");
    setPersonUrl(null);
    setPreviewUrl(null);
    setResultUrl(null);
    setIsDemo(false);
    setError(null);
    setSaveMsg(null);
    setUploading(false);
  }

  function handleClose() {
    setOpen(false);
    reset();
  }

  async function handleFile(file: File) {
    setError(null);
    setSaveMsg(null);
    setUploading(true);

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);

    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/try-on/upload", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Upload failed");
      }
      setPersonUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setPersonUrl(null);
      setPreviewUrl(null);
    } finally {
      setUploading(false);
    }
  }

  function handleGenerate() {
    if (!personUrl || !garmentImageUrl) {
      setError(
        garmentImageUrl
          ? "Upload a full-body or upper-body photo first."
          : "This product has no garment image for try-on.",
      );
      return;
    }

    setError(null);
    setStep("processing");

    startTransition(async () => {
      const res = await generateTryOnAction({
        personImageUrl: personUrl,
        garmentImageUrl,
        productName,
      });

      if (!res.ok) {
        setError(res.error);
        setStep("upload");
        return;
      }

      if (res.isDemo) {
        try {
          const composite = await composeDemoTryOn({
            personImageUrl: res.personImageUrl,
            garmentImageUrl: res.garmentImageUrl,
            productName,
          });
          setResultUrl(composite);
        } catch {
          // CORS can block canvas export for remote garment images —
          // fall back to the person photo with a demo badge.
          setResultUrl(res.personImageUrl);
        }
        setIsDemo(true);
      } else {
        setResultUrl(res.resultImageUrl);
        setIsDemo(false);
      }
      setStep("result");
    });
  }

  function handleSave() {
    if (!personUrl || !garmentImageUrl || !resultUrl) return;
    setSaveMsg(null);
    startTransition(async () => {
      const res = await saveTryOnLookAction({
        productId,
        size: selectedSize,
        color: selectedColor,
        personImageUrl: personUrl,
        garmentImageUrl,
        resultImageUrl: resultUrl,
        isDemo,
      });
      setSaveMsg(res.ok ? "Saved to your Looks." : res.error);
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        onClick={() => setOpen(true)}
        disabled={!garmentImageUrl}
      >
        <Sparkles className="mr-2 h-4 w-4" />
        Try It On
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-4"
          onClick={handleClose}
        >
          <div
            className="flex max-h-[95vh] w-full max-w-lg flex-col overflow-hidden bg-paper sm:max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <div>
                <p className="eyebrow">Virtual try-on</p>
                <h3 className="font-display text-lg">{productName}</h3>
              </div>
              <button type="button" onClick={handleClose} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {step === "upload" && (
                <div className="space-y-5">
                  <p className="text-sm text-ink-soft">
                    Upload a clear, front-facing photo (full body or waist-up).
                    We&apos;ll show you in this {productName}.
                  </p>

                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    disabled={uploading}
                    className="relative flex aspect-[3/4] w-full flex-col items-center justify-center overflow-hidden border border-dashed border-line bg-bone transition-colors hover:border-ink"
                  >
                    {previewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={previewUrl}
                        alt="Your photo"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                      <>
                        <Camera className="h-8 w-8 text-stone" />
                        <span className="mt-3 text-xs uppercase tracking-wide text-stone">
                          {uploading ? "Uploading…" : "Tap to upload photo"}
                        </span>
                      </>
                    )}
                  </button>
                  <input
                    ref={inputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleFile(file);
                    }}
                  />

                  <div className="flex items-start gap-2 text-xs text-stone">
                    <Upload className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <p>
                      {aiEnabled
                        ? "AI try-on is enabled — results are generated with FASHN via fal.ai."
                        : "Demo mode — add a FAL_KEY env var for real AI try-on. Preview still works now."}
                    </p>
                  </div>

                  {error && <p className="text-sm text-error">{error}</p>}

                  <Button
                    type="button"
                    size="lg"
                    className="w-full"
                    disabled={!personUrl || uploading || pending}
                    onClick={handleGenerate}
                  >
                    See yourself in RAIS
                  </Button>
                </div>
              )}

              {step === "processing" && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Loader2 className="h-10 w-10 animate-spin text-ink" />
                  <p className="mt-6 font-display text-xl">Fitting the look</p>
                  <p className="mt-2 max-w-xs text-sm text-stone">
                    {aiEnabled
                      ? "Our AI is draping the garment on your photo. This can take up to 30 seconds."
                      : "Building your demo preview…"}
                  </p>
                </div>
              )}

              {step === "result" && resultUrl && (
                <div className="space-y-5">
                  <div className="relative aspect-[3/4] overflow-hidden bg-bone">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resultUrl}
                      alt={`You wearing ${productName}`}
                      className="h-full w-full object-cover"
                    />
                    {isDemo && (
                      <span className="absolute left-3 top-3 bg-ink px-2 py-1 text-[10px] uppercase tracking-wider text-paper">
                        Demo preview
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-stone">
                    {isDemo
                      ? "This is a styled preview, not an exact fit simulation. Connect FAL_KEY for AI virtual try-on."
                      : "AI preview for inspiration — fabric drape and fit may differ from the real garment. Always check the size guide."}
                  </p>

                  {(selectedSize || selectedColor) && (
                    <p className="text-xs uppercase tracking-wide text-stone">
                      {selectedColor}
                      {selectedSize ? ` · Size ${selectedSize}` : ""}
                    </p>
                  )}

                  {saveMsg && (
                    <p
                      className={`text-sm ${
                        saveMsg.includes("Saved") ? "text-ink-soft" : "text-error"
                      }`}
                    >
                      {saveMsg}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setStep("upload");
                        setResultUrl(null);
                        setSaveMsg(null);
                      }}
                    >
                      Try another photo
                    </Button>
                    <Button
                      type="button"
                      onClick={handleSave}
                      disabled={pending}
                    >
                      Save Look
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
