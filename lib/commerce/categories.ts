import { prisma } from "@/lib/db";
import type { CategorySummary } from "./types";

export async function listCategories(): Promise<CategorySummary[]> {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, slug: true },
  });
  return categories;
}

export async function getCategoryBySlug(
  slug: string,
): Promise<(CategorySummary & { description: string | null; imageUrl: string | null }) | null> {
  const category = await prisma.category.findUnique({
    where: { slug },
    select: { id: true, name: true, slug: true, description: true, imageUrl: true },
  });
  return category;
}

export type FilterOptions = {
  sizes: string[];
  colors: { name: string; hex: string | null }[];
};

export async function getFilterOptions(params: {
  categorySlug?: string;
  collectionSlug?: string;
}): Promise<FilterOptions> {
  const { categorySlug, collectionSlug } = params;

  const variants = await prisma.productVariant.findMany({
    where: {
      product: {
        published: true,
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
        ...(collectionSlug
          ? { collections: { some: { collection: { slug: collectionSlug } } } }
          : {}),
      },
    },
    select: { size: true, color: true, colorHex: true },
  });

  const sizeOrder = ["S", "M", "L", "XL", "XXL"];
  const sizes = Array.from(new Set(variants.map((v) => v.size))).sort((a, b) => {
    const ai = sizeOrder.indexOf(a);
    const bi = sizeOrder.indexOf(b);
    if (ai !== -1 && bi !== -1) return ai - bi;
    const an = Number(a);
    const bn = Number(b);
    if (!Number.isNaN(an) && !Number.isNaN(bn)) return an - bn;
    return a.localeCompare(b);
  });

  const colorMap = new Map<string, string | null>();
  for (const v of variants) {
    if (!colorMap.has(v.color)) colorMap.set(v.color, v.colorHex);
  }
  const colors = Array.from(colorMap.entries()).map(([name, hex]) => ({ name, hex }));

  return { sizes, colors };
}
