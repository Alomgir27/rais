import type { Product } from "@/lib/commerce";
import { ProductCard } from "@/components/product/product-card";

export function ProductGrid({
  products,
  columns = 4,
}: {
  products: Product[];
  columns?: 3 | 4;
}) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <p className="eyebrow">Empty</p>
        <h2 className="text-2xl">No products found</h2>
        <p className="max-w-sm text-sm text-stone">
          Try clearing filters or browse the full shop for what&apos;s available
          now.
        </p>
      </div>
    );
  }

  return (
    <div
      className={
        columns === 3
          ? "grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3"
          : "grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-4"
      }
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
