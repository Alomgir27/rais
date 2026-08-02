import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/format";
import { CreateProductForm } from "@/components/admin/create-product-form";

export const metadata: Metadata = {
  title: "Products — RAIS Admin",
};

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      include: { category: { select: { name: true } }, variants: { select: { stock: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">Products</h1>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-x-auto border border-line">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wide text-stone">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const totalStock = product.variants.reduce(
                    (sum, v) => sum + v.stock,
                    0,
                  );
                  return (
                    <tr key={product.id} className="border-b border-line">
                      <td className="px-4 py-3 font-medium">{product.name}</td>
                      <td className="px-4 py-3 text-stone">{product.category.name}</td>
                      <td className="px-4 py-3">{formatMoney(product.price)}</td>
                      <td className="px-4 py-3">{totalStock}</td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            product.published ? "text-ink" : "text-stone"
                          }
                        >
                          {product.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="link-underline text-xs uppercase tracking-wide"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="mb-4 font-display text-lg uppercase">Add Product</h2>
          <CreateProductForm categories={categories} />
        </div>
      </div>
    </div>
  );
}
