import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { EditProductForm } from "@/components/admin/edit-product-form";
import { VariantStockEditor } from "@/components/admin/variant-stock-editor";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Edit Product — RAIS Admin",
};

export default async function AdminProductEditPage({ params }: PageProps) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      variants: { orderBy: [{ color: "asc" }, { size: "asc" }] },
      category: { select: { name: true } },
    },
  });

  if (!product) notFound();

  return (
    <div>
      <h1 className="text-3xl">{product.name}</h1>
      <p className="mt-1 text-sm text-stone">{product.category.name}</p>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 font-display text-lg uppercase">Details</h2>
          <EditProductForm
            productId={product.id}
            name={product.name}
            price={product.price}
            published={product.published}
          />
        </div>

        <div>
          <h2 className="mb-4 font-display text-lg uppercase">Variant Stock</h2>
          <div className="flex flex-col gap-3">
            {product.variants.map((variant) => (
              <VariantStockEditor
                key={variant.id}
                variantId={variant.id}
                label={`${variant.color} / ${variant.size}`}
                sku={variant.sku}
                stock={variant.stock}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
