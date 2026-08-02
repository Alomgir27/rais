import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/commerce";
import { formatMoney } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export function ProductCard({ product }: { product: Product }) {
  const onSale =
    product.compareAtPrice != null && product.compareAtPrice > product.price;

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-bone">
        {product.primaryImage ? (
          <Image
            src={product.primaryImage.url}
            alt={product.primaryImage.alt ?? product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-stone">
            No image
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-2">
          {product.isNew && <Badge>New</Badge>}
          {onSale && <Badge variant="sale">Sale</Badge>}
        </div>
      </div>

      <div className="mt-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-medium">{product.name}</h3>
          <p className="mt-1 text-xs uppercase tracking-wide text-stone">
            {product.category.name}
          </p>
        </div>
        <div className="text-right text-sm">
          <span className={onSale ? "text-error" : ""}>
            {formatMoney(product.price)}
          </span>
          {onSale && (
            <span className="ml-2 text-stone line-through">
              {formatMoney(product.compareAtPrice!)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
