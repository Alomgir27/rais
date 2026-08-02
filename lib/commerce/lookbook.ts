import { prisma } from "@/lib/db";
import type { LookbookItem } from "./types";

export async function listLookbookItems(): Promise<LookbookItem[]> {
  const items = await prisma.lookbookItem.findMany({
    orderBy: { sortOrder: "asc" },
    include: { product: { select: { id: true, name: true, slug: true } } },
  });

  return items.map((item) => ({
    id: item.id,
    title: item.title,
    subtitle: item.subtitle,
    imageUrl: item.imageUrl,
    sortOrder: item.sortOrder,
    product: item.product,
  }));
}
