import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import * as commerce from "@/lib/commerce";
import { auth } from "@/lib/auth";
import { ProductPurchase } from "@/components/product/product-purchase";
import { ProductAccordion } from "@/components/product/product-accordion";
import { CompleteTheLook } from "@/components/product/complete-the-look";
import { WishlistButton } from "@/components/product/wishlist-button";
import { formatDate } from "@/lib/format";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await commerce.getProductBySlug(slug);
  return { title: product ? `${product.name} — RAIS` : "Product — RAIS" };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await commerce.getProductBySlug(slug);
  if (!product) notFound();

  const session = await auth();
  const [completeTheLook, wishlisted] = await Promise.all([
    commerce.getCompleteTheLook(product.id),
    commerce.isWishlisted(session?.user?.id, product.id),
  ]);

  const images = product.images.length > 0 ? product.images : [];

  return (
    <div className="container-rais section-y">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {images.length > 0 ? (
            images.map((image, index) => (
              <div
                key={image.id}
                className={`relative aspect-[3/4] overflow-hidden bg-bone ${
                  index === 0 ? "sm:col-span-2" : ""
                }`}
              >
                <Image
                  src={image.url}
                  alt={image.alt ?? product.name}
                  fill
                  priority={index === 0}
                  sizes="(min-width: 1024px) 45vw, 90vw"
                  className="object-cover"
                />
              </div>
            ))
          ) : (
            <div className="col-span-2 flex aspect-[3/4] items-center justify-center bg-bone text-stone">
              No image available
            </div>
          )}
        </div>

        <div>
          <ProductPurchase product={product} />

          <div className="mt-6">
            <WishlistButton productId={product.id} initialWishlisted={wishlisted} />
          </div>

          <div className="mt-10">
            <ProductAccordion
              items={[
                {
                  title: "The Story",
                  content:
                    product.story ??
                    "Cut and finished with care in our studio, built to be worn often and to fade well.",
                },
                {
                  title: "Shipping",
                  content:
                    "Free standard shipping on orders over $200. Orders ship within 1-2 business days and arrive in 3-5 business days within the continental US.",
                },
                {
                  title: "Returns & Exchanges",
                  content:
                    "Unworn, unwashed items may be returned within 30 days of delivery for a full refund or exchange. Denim that has been hemmed is final sale.",
                },
              ]}
            />
          </div>
        </div>
      </div>

      {product.reviews.length > 0 && (
        <div className="mt-24">
          <h2 className="mb-8 text-2xl">
            Reviews {product.averageRating ? `— ${product.averageRating.toFixed(1)} ★` : ""}
          </h2>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            {product.reviews.map((review) => (
              <div key={review.id} className="border-t border-line pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </span>
                  <span className="text-xs text-stone">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
                {review.title && <p className="mt-2 font-medium">{review.title}</p>}
                <p className="mt-2 text-sm text-ink-soft">{review.body}</p>
                {review.userName && (
                  <p className="mt-2 text-xs uppercase tracking-wide text-stone">
                    {review.userName}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {completeTheLook.length > 0 && (
        <div className="mt-24">
          <CompleteTheLook products={completeTheLook} />
        </div>
      )}
    </div>
  );
}
