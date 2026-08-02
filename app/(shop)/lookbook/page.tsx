import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import * as commerce from "@/lib/commerce";

export const metadata: Metadata = {
  title: "Lookbook — RAIS",
};

export default async function LookbookPage() {
  const items = await commerce.listLookbookItems();

  return (
    <div className="container-rais section-y">
      <div className="mb-12 text-center">
        <p className="eyebrow">Editorial</p>
        <h1 className="mt-2 text-4xl">The Lookbook</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm text-stone">
          Studio stories from the RAIS archive — how each piece was built and
          how it wears in.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 sm:grid-cols-2">
        {items.map((item, index) => (
          <Link
            key={item.id}
            href={item.product ? `/products/${item.product.slug}` : "/collections"}
            className={`group relative block overflow-hidden bg-bone ${
              index % 3 === 0 ? "aspect-[3/4] sm:col-span-2" : "aspect-[3/4]"
            }`}
          >
            <Image
              src={item.imageUrl}
              alt={item.title}
              fill
              sizes="(min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 text-paper">
              <h2 className="font-display text-2xl uppercase tracking-wide">
                {item.title}
              </h2>
              {item.subtitle && (
                <p className="mt-1 text-sm text-stone-light">{item.subtitle}</p>
              )}
            </div>
          </Link>
        ))}
      </div>

      {items.length === 0 && (
        <p className="text-center text-stone">No lookbook stories yet.</p>
      )}
    </div>
  );
}
