"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useCartStore } from "@/store/cart";

/**
 * The cart is powered entirely by the zustand store in `store/cart.ts`,
 * which persists to localStorage on its own — no React context is needed.
 * This wrapper just waits for that persisted state to rehydrate on the
 * client before rendering children, avoiding a flash of an empty cart.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    const unsub = useCartStore.persist.onFinishHydration(() => setHydrated(true));
    return unsub;
  }, []);

  return <>{children}</>;
}
