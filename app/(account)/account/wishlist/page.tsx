import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import * as commerce from "@/lib/commerce";
import { ProductGrid } from "@/components/product/product-grid";

export const metadata: Metadata = {
  title: "Wishlist — RAIS",
};

export default async function WishlistPage() {
  const session = await auth();
  const products = session?.user?.id
    ? await commerce.getWishlistForUser(session.user.id)
    : [];

  return (
    <div>
      <h1 className="text-3xl">Wishlist</h1>

      {products.length === 0 ? (
        <div className="mt-10">
          <p className="text-stone">You haven&apos;t saved any items yet.</p>
          <Link href="/collections" className="link-underline mt-2 inline-block text-sm">
            Browse the Collection
          </Link>
        </div>
      ) : (
        <div className="mt-8">
          <ProductGrid products={products} columns={3} />
        </div>
      )}
    </div>
  );
}
