"use server";

import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import * as commerce from "@/lib/commerce";
import type { Cart } from "@/lib/commerce";

const GUEST_TOKEN_COOKIE = "rais_guest_token";
const GUEST_TOKEN_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

async function resolveIdentity(): Promise<commerce.CartIdentity> {
  const session = await auth();
  if (session?.user?.id) {
    return { userId: session.user.id };
  }

  const cookieStore = await cookies();
  const guestToken = cookieStore.get(GUEST_TOKEN_COOKIE)?.value;
  return { guestToken };
}

async function ensureGuestToken(identity: commerce.CartIdentity) {
  if (identity.userId || identity.guestToken) return identity;

  const cookieStore = await cookies();
  const guestToken = commerce.createGuestToken();
  cookieStore.set(GUEST_TOKEN_COOKIE, guestToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: GUEST_TOKEN_MAX_AGE,
  });
  return { ...identity, guestToken };
}

export async function getServerCart(): Promise<ActionResult<Cart | null>> {
  try {
    const identity = await resolveIdentity();
    if (!identity.userId && !identity.guestToken) {
      return { ok: true, data: null };
    }
    const cart = await commerce.getCart(identity);
    return { ok: true, data: cart };
  } catch (error) {
    console.error("[actions/cart] getServerCart failed", error);
    return { ok: false, error: "Unable to load cart" };
  }
}

export async function addToCartAction(
  variantId: string,
  quantity = 1,
): Promise<ActionResult<Cart>> {
  try {
    const identity = await ensureGuestToken(await resolveIdentity());
    const cart = await commerce.addItem(identity, variantId, quantity);
    return { ok: true, data: cart };
  } catch (error) {
    console.error("[actions/cart] addToCartAction failed", error);
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Unable to add to cart",
    };
  }
}

export async function updateCartItemAction(
  itemId: string,
  quantity: number,
): Promise<ActionResult<Cart>> {
  try {
    const identity = await resolveIdentity();
    const cart = await commerce.updateItem(identity, itemId, quantity);
    return { ok: true, data: cart };
  } catch (error) {
    console.error("[actions/cart] updateCartItemAction failed", error);
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Unable to update cart",
    };
  }
}

export async function removeCartItemAction(
  itemId: string,
): Promise<ActionResult<Cart>> {
  try {
    const identity = await resolveIdentity();
    const cart = await commerce.removeItem(identity, itemId);
    return { ok: true, data: cart };
  } catch (error) {
    console.error("[actions/cart] removeCartItemAction failed", error);
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Unable to update cart",
    };
  }
}
