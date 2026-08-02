"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, X } from "lucide-react";
import { useCartStore, cartSubtotal } from "@/store/cart";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const updateQty = useCartStore((state) => state.updateQty);
  const removeItem = useCartStore((state) => state.removeItem);

  const subtotal = cartSubtotal(items);

  if (items.length === 0) {
    return (
      <div className="container-rais section-y flex flex-col items-center gap-6 text-center">
        <h1 className="text-3xl">Your Bag is Empty</h1>
        <p className="text-stone">Browse the collection to find your next piece.</p>
        <Button asChild size="lg">
          <Link href="/collections">Shop Now</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container-rais section-y">
      <h1 className="mb-10 text-3xl">Your Bag</h1>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ul className="divide-y divide-line">
            {items.map((item) => (
              <li key={item.variantId} className="flex gap-6 py-6">
                <div className="relative h-32 w-24 flex-shrink-0 bg-bone">
                  {item.imageUrl && (
                    <Image
                      src={item.imageUrl}
                      alt={item.productName}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div>
                      <Link
                        href={`/products/${item.slug}`}
                        className="font-medium hover:underline"
                      >
                        {item.productName}
                      </Link>
                      <p className="mt-1 text-sm text-stone">
                        {item.color} / {item.size}
                      </p>
                    </div>
                    <span className="font-medium">
                      {formatMoney(item.price * item.quantity)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center border border-line">
                      <button
                        aria-label="Decrease quantity"
                        className="flex h-9 w-9 items-center justify-center hover:bg-bone"
                        onClick={() => updateQty(item.variantId, item.quantity - 1)}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-10 text-center text-sm">{item.quantity}</span>
                      <button
                        aria-label="Increase quantity"
                        className="flex h-9 w-9 items-center justify-center hover:bg-bone"
                        onClick={() => updateQty(item.variantId, item.quantity + 1)}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      aria-label="Remove item"
                      onClick={() => removeItem(item.variantId)}
                      className="flex items-center gap-1 text-xs uppercase tracking-wide text-stone hover:text-ink"
                    >
                      <X className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="border border-line p-6">
            <h2 className="mb-4 font-display text-lg uppercase">Order Summary</h2>
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone">Subtotal</span>
              <span>{formatMoney(subtotal)}</span>
            </div>
            <p className="mt-2 text-xs text-stone">
              Shipping and tax calculated at checkout.
            </p>
            <Separator className="my-4" />
            <Button asChild size="lg" className="w-full">
              <Link href="/checkout">Checkout</Link>
            </Button>
            <Button asChild variant="ghost" size="sm" className="mt-2 w-full">
              <Link href="/collections">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
