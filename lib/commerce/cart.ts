import { randomUUID } from "crypto";
import { prisma } from "@/lib/db";
import { mapCart } from "./mappers";
import type { Cart } from "./types";

const cartInclude = {
  items: {
    include: {
      variant: {
        include: {
          product: {
            include: {
              images: { orderBy: { sortOrder: "asc" as const } },
            },
          },
        },
      },
    },
    orderBy: { id: "asc" as const },
  },
} as const;

export type CartIdentity = {
  userId?: string | null;
  guestToken?: string | null;
};

function requireIdentity({ userId, guestToken }: CartIdentity) {
  if (!userId && !guestToken) {
    throw new Error("Cart requires userId or guestToken");
  }
}

export function createGuestToken(): string {
  return randomUUID();
}

export async function getCart(identity: CartIdentity): Promise<Cart | null> {
  requireIdentity(identity);

  const cart = await prisma.cart.findFirst({
    where: identity.userId
      ? { userId: identity.userId }
      : { guestToken: identity.guestToken! },
    include: cartInclude,
    orderBy: { updatedAt: "desc" },
  });

  return cart ? mapCart(cart) : null;
}

export async function getOrCreateCart(identity: CartIdentity): Promise<Cart> {
  requireIdentity(identity);

  const existing = await getCart(identity);
  if (existing) return existing;

  const cart = await prisma.cart.create({
    data: {
      userId: identity.userId ?? null,
      guestToken: identity.userId ? null : (identity.guestToken ?? createGuestToken()),
    },
    include: cartInclude,
  });

  return mapCart(cart);
}

/**
 * Merge a guest cart into a user cart after login.
 * Returns the surviving user cart and the guestToken that can be cleared from cookies.
 */
export async function syncGuestCartToUser(
  guestToken: string,
  userId: string,
): Promise<Cart> {
  const guestCart = await prisma.cart.findFirst({
    where: { guestToken },
    include: { items: true },
  });

  const userCart = await getOrCreateCart({ userId });

  if (!guestCart || guestCart.items.length === 0) {
    return (await getCart({ userId }))!;
  }

  await prisma.$transaction(async (tx) => {
    for (const item of guestCart.items) {
      await tx.cartItem.upsert({
        where: {
          cartId_variantId: {
            cartId: userCart.id,
            variantId: item.variantId,
          },
        },
        create: {
          cartId: userCart.id,
          variantId: item.variantId,
          quantity: item.quantity,
        },
        update: {
          quantity: { increment: item.quantity },
        },
      });
    }

    await tx.cartItem.deleteMany({ where: { cartId: guestCart.id } });
    await tx.cart.delete({ where: { id: guestCart.id } });
  });

  return (await getCart({ userId }))!;
}

export async function addItem(
  identity: CartIdentity,
  variantId: string,
  quantity = 1,
): Promise<Cart> {
  if (quantity < 1) throw new Error("Quantity must be at least 1");

  const cart = await getOrCreateCart(identity);
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
  });
  if (!variant) throw new Error("Variant not found");
  if (variant.stock < quantity) throw new Error("Insufficient stock");

  await prisma.cartItem.upsert({
    where: {
      cartId_variantId: { cartId: cart.id, variantId },
    },
    create: { cartId: cart.id, variantId, quantity },
    update: { quantity: { increment: quantity } },
  });

  await prisma.cart.update({
    where: { id: cart.id },
    data: { updatedAt: new Date() },
  });

  return (await getCart(identity))!;
}

export async function updateItem(
  identity: CartIdentity,
  itemId: string,
  quantity: number,
): Promise<Cart> {
  const cart = await getOrCreateCart(identity);
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
  });
  if (!item) throw new Error("Cart item not found");

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  } else {
    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });
  }

  await prisma.cart.update({
    where: { id: cart.id },
    data: { updatedAt: new Date() },
  });

  return (await getCart(identity))!;
}

export async function removeItem(
  identity: CartIdentity,
  itemId: string,
): Promise<Cart> {
  return updateItem(identity, itemId, 0);
}
