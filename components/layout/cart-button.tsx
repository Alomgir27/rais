"use client";

import { ShoppingBag } from "lucide-react";
import { useCartStore, cartItemCount } from "@/store/cart";

export function CartButton() {
  const items = useCartStore((state) => state.items);
  const toggleCart = useCartStore((state) => state.toggleCart);
  const count = cartItemCount(items);

  return (
    <button
      aria-label="Open cart"
      onClick={toggleCart}
      className="relative flex h-10 w-10 items-center justify-center"
    >
      <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-ink text-[0.6rem] text-paper">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </button>
  );
}
