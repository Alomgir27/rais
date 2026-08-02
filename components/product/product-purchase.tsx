"use client";

import { useMemo, useState, useTransition } from "react";
import { Check, Minus, Plus, Ruler, X } from "lucide-react";
import type { ProductDetail } from "@/lib/commerce";
import { formatMoney } from "@/lib/format";
import { useCartStore } from "@/store/cart";
import { addToCartAction } from "@/app/actions/cart";
import { Button } from "@/components/ui/button";
import { VirtualTryOn } from "@/components/product/virtual-try-on";
import { FindMySize } from "@/components/product/find-my-size";

const SIZE_GUIDE_ROWS = [
  { size: "S", chest: "36–38", waist: "30–32", inseam: "31" },
  { size: "M", chest: "39–41", waist: "33–35", inseam: "32" },
  { size: "L", chest: "42–44", waist: "36–38", inseam: "32" },
  { size: "XL", chest: "45–47", waist: "39–41", inseam: "33" },
  { size: "XXL", chest: "48–50", waist: "42–44", inseam: "33" },
];

export function ProductPurchase({ product }: { product: ProductDetail }) {
  const colors = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.color))),
    [product.variants],
  );
  const [selectedColor, setSelectedColor] = useState(colors[0] ?? "");
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const addItem = useCartStore((state) => state.addItem);

  const sizesForColor = useMemo(
    () => product.variants.filter((v) => v.color === selectedColor),
    [product.variants, selectedColor],
  );

  const selectedVariant = useMemo(
    () => sizesForColor.find((v) => v.size === selectedSize) ?? null,
    [sizesForColor, selectedSize],
  );

  const price = selectedVariant?.price ?? product.price;
  const onSale =
    product.compareAtPrice != null && product.compareAtPrice > product.price;

  function handleColorSelect(color: string) {
    setSelectedColor(color);
    setSelectedSize(null);
    setFeedback(null);
  }

  function handleAddToCart() {
    if (!selectedVariant) {
      setFeedback("Please select a size.");
      return;
    }
    if (selectedVariant.stock < 1) {
      setFeedback("This size is sold out.");
      return;
    }

    addItem(
      {
        variantId: selectedVariant.id,
        productId: product.id,
        productName: product.name,
        slug: product.slug,
        size: selectedVariant.size,
        color: selectedVariant.color,
        price: selectedVariant.price,
        imageUrl: product.primaryImage?.url ?? null,
      },
      quantity,
    );

    setFeedback("Added to bag.");

    startTransition(async () => {
      const result = await addToCartAction(selectedVariant.id, quantity);
      if (!result.ok) {
        console.warn("[ProductPurchase] server cart sync failed", result.error);
      }
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="eyebrow">{product.category.name}</p>
        <h1 className="mt-2 text-3xl md:text-4xl">{product.name}</h1>
        <div className="mt-3 flex items-center gap-3 text-lg">
          <span className={onSale ? "text-error" : ""}>{formatMoney(price)}</span>
          {onSale && (
            <span className="text-stone line-through">
              {formatMoney(product.compareAtPrice!)}
            </span>
          )}
        </div>
        {product.reviewCount > 0 && (
          <p className="mt-2 text-sm text-stone">
            {product.averageRating?.toFixed(1)} ★ · {product.reviewCount} review
            {product.reviewCount === 1 ? "" : "s"}
          </p>
        )}
      </div>

      <p className="text-sm leading-relaxed text-ink-soft">
        {product.description}
      </p>

      <div>
        <p className="mb-3 text-xs font-medium uppercase tracking-wide">
          Color — {selectedColor}
        </p>
        <div className="flex flex-wrap gap-2">
          {colors.map((color) => {
            const variant = product.variants.find((v) => v.color === color);
            return (
              <button
                key={color}
                onClick={() => handleColorSelect(color)}
                className={`flex h-10 w-10 items-center justify-center border transition-colors ${
                  selectedColor === color ? "border-ink" : "border-line"
                }`}
                aria-label={color}
                title={color}
              >
                <span
                  className="h-6 w-6 rounded-full border border-line"
                  style={{ backgroundColor: variant?.colorHex ?? "#ccc" }}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-xs font-medium uppercase tracking-wide">Size</p>
          <div className="flex items-center gap-3">
            <FindMySize
              availableSizes={sizesForColor.map((v) => v.size)}
              onSelectSize={(size) => {
                setSelectedSize(size);
                setFeedback(null);
              }}
            />
            <button
              type="button"
              onClick={() => setShowSizeGuide(true)}
              className="flex items-center gap-1 text-xs text-stone hover:text-ink"
            >
              <Ruler className="h-3.5 w-3.5" />
              Size Guide
            </button>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {sizesForColor.map((variant) => {
            const soldOut = variant.stock < 1;
            const isSelected = selectedSize === variant.size;
            return (
              <button
                key={variant.id}
                disabled={soldOut}
                onClick={() => {
                  setSelectedSize(variant.size);
                  setFeedback(null);
                }}
                className={`h-11 border text-sm transition-colors ${
                  isSelected
                    ? "border-ink bg-ink text-paper"
                    : "border-line hover:border-ink"
                } ${soldOut ? "cursor-not-allowed opacity-40 line-through" : ""}`}
              >
                {variant.size}
              </button>
            );
          })}
        </div>
      </div>

      <VirtualTryOn
        productId={product.id}
        productName={product.name}
        garmentImageUrl={product.primaryImage?.url ?? null}
        selectedSize={selectedSize}
        selectedColor={selectedColor}
      />

      <div className="flex items-center gap-4">
        <div className="flex items-center border border-line">
          <button
            aria-label="Decrease quantity"
            className="flex h-12 w-12 items-center justify-center hover:bg-bone"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-10 text-center">{quantity}</span>
          <button
            aria-label="Increase quantity"
            className="flex h-12 w-12 items-center justify-center hover:bg-bone"
            onClick={() => setQuantity((q) => q + 1)}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <Button size="lg" className="flex-1" onClick={handleAddToCart} disabled={pending}>
          {pending ? "Adding..." : "Add to Bag"}
        </Button>
      </div>

      {feedback && (
        <p className="flex items-center gap-2 text-sm text-ink-soft">
          {feedback === "Added to bag." && <Check className="h-4 w-4" />}
          {feedback}
        </p>
      )}

      {showSizeGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          onClick={() => setShowSizeGuide(false)}
        >
          <div
            className="w-full max-w-lg bg-paper p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-display text-lg">Size Guide</h3>
              <button onClick={() => setShowSizeGuide(false)} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wide text-stone">
                  <th className="py-2">Size</th>
                  <th className="py-2">Chest (in)</th>
                  <th className="py-2">Waist (in)</th>
                  <th className="py-2">Inseam (in)</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_GUIDE_ROWS.map((row) => (
                  <tr key={row.size} className="border-b border-line">
                    <td className="py-2 font-medium">{row.size}</td>
                    <td className="py-2">{row.chest}</td>
                    <td className="py-2">{row.waist}</td>
                    <td className="py-2">{row.inseam}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-xs text-stone">
              Measurements in inches. For denim sizing, use your waist
              measurement to select a numeric size.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
