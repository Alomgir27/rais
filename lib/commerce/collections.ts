import { prisma } from "@/lib/db";
import { mapCollection } from "./mappers";
import type { Collection } from "./types";

const collectionProductInclude = {
  products: {
    orderBy: { sortOrder: "asc" as const },
    include: {
      product: {
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { sortOrder: "asc" as const } },
        },
      },
    },
  },
} as const;

export async function listCollections(options?: {
  featuredOnly?: boolean;
  includeProducts?: boolean;
}): Promise<Collection[]> {
  const collections = await prisma.collection.findMany({
    where: options?.featuredOnly ? { featured: true } : undefined,
    include: options?.includeProducts ? collectionProductInclude : undefined,
    orderBy: { name: "asc" },
  });

  return collections.map(mapCollection);
}

export async function getCollectionBySlug(
  slug: string,
): Promise<Collection | null> {
  const collection = await prisma.collection.findUnique({
    where: { slug },
    include: collectionProductInclude,
  });

  return collection ? mapCollection(collection) : null;
}
