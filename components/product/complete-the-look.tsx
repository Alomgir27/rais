import type { Product } from "@/lib/commerce";
import { ProductGrid } from "@/components/product/product-grid";

export function CompleteTheLook({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <div>
      <h2 className="mb-8 text-2xl">Complete the Look</h2>
      <ProductGrid products={products} columns={4} />
    </div>
  );
}
