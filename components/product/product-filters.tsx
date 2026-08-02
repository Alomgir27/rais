"use client";

import { useRouter, useSearchParams } from "next/navigation";
import type { FilterOptions } from "@/lib/commerce";

export function ProductFilters({
  options,
  basePath,
}: {
  options: FilterOptions;
  basePath: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeSize = searchParams.get("size");
  const activeColor = searchParams.get("color");

  function setParam(key: "size" | "color", value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (params.get(key) === value) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    const query = params.toString();
    router.push(query ? `${basePath}?${query}` : basePath);
  }

  function clearFilters() {
    router.push(basePath);
  }

  const hasFilters = Boolean(activeSize || activeColor);

  if (options.sizes.length === 0 && options.colors.length === 0) return null;

  return (
    <div className="mb-10 flex flex-wrap items-center gap-6 border-b border-line pb-6">
      {options.sizes.length > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-stone">
            Size
          </span>
          <div className="flex gap-1.5">
            {options.sizes.map((size) => (
              <button
                key={size}
                onClick={() => setParam("size", size)}
                className={`h-8 min-w-8 border px-2 text-xs transition-colors ${
                  activeSize === size
                    ? "border-ink bg-ink text-paper"
                    : "border-line hover:border-ink"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {options.colors.length > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-stone">
            Color
          </span>
          <div className="flex gap-1.5">
            {options.colors.map((color) => (
              <button
                key={color.name}
                onClick={() => setParam("color", color.name)}
                title={color.name}
                aria-label={color.name}
                className={`flex h-8 w-8 items-center justify-center border transition-colors ${
                  activeColor === color.name ? "border-ink" : "border-line"
                }`}
              >
                <span
                  className="h-5 w-5 rounded-full border border-line"
                  style={{ backgroundColor: color.hex ?? "#ccc" }}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {hasFilters && (
        <button
          onClick={clearFilters}
          className="link-underline text-xs uppercase tracking-wide text-stone"
        >
          Clear Filters
        </button>
      )}
    </div>
  );
}
