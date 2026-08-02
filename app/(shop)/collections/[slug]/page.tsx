import { notFound } from "next/navigation";
import type { Metadata } from "next";
import * as commerce from "@/lib/commerce";
import { ProductGrid } from "@/components/product/product-grid";
import { ProductFilters } from "@/components/product/product-filters";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ size?: string; color?: string }>;
};

async function resolveScope(slug: string) {
  const collection = await commerce.getCollectionBySlug(slug);
  if (collection) {
    return {
      kind: "collection" as const,
      title: collection.name,
      description: collection.description,
    };
  }

  const category = await commerce.getCategoryBySlug(slug);
  if (category) {
    return {
      kind: "category" as const,
      title: category.name,
      description: category.description,
    };
  }

  return null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const scope = await resolveScope(slug);
  return { title: scope ? `${scope.title} — RAIS` : "Collection — RAIS" };
}

export default async function CollectionSlugPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { size, color } = await searchParams;

  const scope = await resolveScope(slug);
  if (!scope) notFound();

  const filterScope =
    scope.kind === "collection" ? { collectionSlug: slug } : { categorySlug: slug };

  const [products, filterOptions] = await Promise.all([
    commerce.listProducts({ ...filterScope, size, color, take: 60 }),
    commerce.getFilterOptions(filterScope),
  ]);

  return (
    <div className="container-rais section-y">
      <div className="mb-10 text-center">
        <p className="eyebrow">
          {scope.kind === "collection" ? "Collection" : "Category"}
        </p>
        <h1 className="mt-2 text-4xl">{scope.title}</h1>
        {scope.description && (
          <p className="mx-auto mt-3 max-w-xl text-sm text-stone">
            {scope.description}
          </p>
        )}
      </div>

      <ProductFilters options={filterOptions} basePath={`/collections/${slug}`} />

      <ProductGrid products={products} />
    </div>
  );
}
