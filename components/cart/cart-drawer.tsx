"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";
import { useCartStore, cartSubtotal } from "@/store/cart";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function CartDrawer() {
  const isOpen = useCartStore((state) => state.isOpen);
  const items = useCartStore((state) => state.items);
  const closeCart = useCartStore((state) => state.closeCart);
  const updateQty = useCartStore((state) => state.updateQty);
  const removeItem = useCartStore((state) => state.removeItem);

  const subtotal = cartSubtotal(items);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-ink/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-paper shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3, ease: "easeInOut" }}
          >
            <div className="flex items-center justify-between px-6 py-5">
              <h2 className="font-display text-lg">Your Bag ({items.length})</h2>
              <button
                aria-label="Close cart"
                onClick={closeCart}
                className="p-1 text-ink hover:text-stone"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <Separator />

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <p className="text-stone">Your bag is empty.</p>
                <Button onClick={closeCart} asChild>
                  <Link href="/collections">Shop Now</Link>
                </Button>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto px-6">
                <ul className="divide-y divide-line">
                  {items.map((item) => (
                    <li key={item.variantId} className="flex gap-4 py-5">
                      <div className="relative h-24 w-20 flex-shrink-0 bg-bone">
                        {item.imageUrl && (
                          <Image
                            src={item.imageUrl}
                            alt={item.productName}
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={closeCart}
                            className="text-sm font-medium hover:underline"
                          >
                            {item.productName}
                          </Link>
                          <p className="mt-1 text-xs text-stone">
                            {item.color} / {item.size}
                          </p>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center border border-line">
                            <button
                              aria-label="Decrease quantity"
                              className="flex h-8 w-8 items-center justify-center text-ink hover:bg-bone"
                              onClick={() => updateQty(item.variantId, item.quantity - 1)}
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-8 text-center text-sm">{item.quantity}</span>
                            <button
                              aria-label="Increase quantity"
                              className="flex h-8 w-8 items-center justify-center text-ink hover:bg-bone"
                              onClick={() => updateQty(item.variantId, item.quantity + 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-sm font-medium">
                            {formatMoney(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                      <button
                        aria-label="Remove item"
                        className="self-start text-stone hover:text-ink"
                        onClick={() => removeItem(item.variantId)}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {items.length > 0 && (
              <div className="border-t border-line px-6 py-5">
                <div className="mb-4 flex items-center justify-between text-sm">
                  <span className="text-stone">Subtotal</span>
                  <span className="font-medium">{formatMoney(subtotal)}</span>
                </div>
                <Button asChild size="lg" className="w-full" onClick={closeCart}>
                  <Link href="/checkout">Checkout</Link>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2 w-full"
                  onClick={closeCart}
                  asChild
                >
                  <Link href="/cart">View Bag</Link>
                </Button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
