"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export type WishlistResult =
  | { ok: true; wishlisted: boolean }
  | { ok: false; error: string };

export async function toggleWishlist(productId: string): Promise<WishlistResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: "Sign in to save items to your wishlist." };
  }

  const userId = session.user.id;

  try {
    const existing = await prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId, productId } },
    });

    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      revalidatePath("/account/wishlist");
      return { ok: true, wishlisted: false };
    }

    await prisma.wishlistItem.create({ data: { userId, productId } });
    revalidatePath("/account/wishlist");
    return { ok: true, wishlisted: true };
  } catch (error) {
    console.error("[actions/wishlist] toggleWishlist failed", error);
    return { ok: false, error: "Unable to update wishlist." };
  }
}
