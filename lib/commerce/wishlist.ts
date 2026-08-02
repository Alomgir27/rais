import { prisma } from "@/lib/db";
import { mapProduct } from "./mappers";
import type { Product } from "./types";

const wishlistProductInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { sortOrder: "asc" as const } },
} as const;

export async function getWishlistForUser(userId: string): Promise<Product[]> {
  const items = await prisma.wishlistItem.findMany({
    where: { userId },
    include: { product: { include: wishlistProductInclude } },
    orderBy: { id: "desc" },
  });

  return items.map((item) => mapProduct(item.product));
}

export async function isWishlisted(
  userId: string | null | undefined,
  productId: string,
): Promise<boolean> {
  if (!userId) return false;
  const item = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });
  return Boolean(item);
}
