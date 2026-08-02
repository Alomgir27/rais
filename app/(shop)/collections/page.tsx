import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import * as commerce from "@/lib/commerce";

export const metadata: Metadata = {
  title: "Collections — RAIS",
};

export default async function CollectionsPage() {
  const collections = await commerce.listCollections();

  return (
    <div className="container-rais section-y">
      <div className="mb-12 text-center">
        <p className="eyebrow">Shop</p>
        <h1 className="mt-2 text-4xl">All Collections</h1>
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((collection) => (
          <Link
            key={collection.id}
            href={`/collections/${collection.slug}`}
            className="group relative block aspect-[4/5] overflow-hidden bg-bone"
          >
            {collection.imageUrl && (
              <Image
                src={collection.imageUrl}
                alt={collection.name}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 text-paper">
              <h2 className="font-display text-2xl uppercase tracking-wide">
                {collection.name}
              </h2>
              {collection.description && (
                <p className="mt-1 max-w-xs text-sm text-stone-light">
                  {collection.description}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
