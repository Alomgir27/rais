"use client";

import { useState, useTransition } from "react";
import { updateVariantStockAction } from "@/app/actions/admin";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function VariantStockEditor({
  variantId,
  label,
  sku,
  stock,
}: {
  variantId: string;
  label: string;
  sku: string;
  stock: number;
}) {
  const [value, setValue] = useState(stock);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSave() {
    setSaved(false);
    setError(null);
    startTransition(async () => {
      const result = await updateVariantStockAction(variantId, value);
      if (result.ok) {
        setSaved(true);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex items-center gap-3 border border-line p-3">
      <div className="flex-1">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-stone">{sku}</p>
      </div>
      <Input
        type="number"
        min={0}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="h-10 w-20"
      />
      <Button size="sm" variant="outline" onClick={handleSave} disabled={pending}>
        {pending ? "..." : "Save"}
      </Button>
      {saved && <span className="text-xs text-ink-soft">Saved</span>}
      {error && <span className="text-xs text-error">{error}</span>}
    </div>
  );
}
