"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore, cartSubtotal } from "@/store/cart";
import { formatMoney } from "@/lib/format";
import { createCheckoutSession } from "@/app/actions/checkout";
import type { PaymentMethod } from "@/app/actions/checkout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const DEFAULT_COUNTRY = process.env.NEXT_PUBLIC_DEFAULT_COUNTRY || "Bangladesh";

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const subtotal = cartSubtotal(items);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("sslcommerz");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const errorCode = params.get("error");
    if (errorCode === "payment_failed") {
      setError("Your payment could not be completed. Please try again.");
    } else if (errorCode === "payment_cancelled") {
      setError("Payment was cancelled.");
    }
  }, []);

  function handleSubmit(formData: FormData) {
    setError(null);

    const email = String(formData.get("email") ?? "");
    const shippingAddress = {
      fullName: String(formData.get("fullName") ?? ""),
      line1: String(formData.get("line1") ?? ""),
      line2: String(formData.get("line2") ?? "") || null,
      city: String(formData.get("city") ?? ""),
      state: String(formData.get("state") ?? ""),
      postalCode: String(formData.get("postalCode") ?? ""),
      country: String(formData.get("country") ?? DEFAULT_COUNTRY),
      phone: String(formData.get("phone") ?? "") || null,
    };

    startTransition(async () => {
      const result = await createCheckoutSession({
        email,
        shippingAddress,
        items: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
        paymentMethod,
      });

      if (result && !result.ok) {
        setError(result.error);
      }
    });
  }

  if (items.length === 0) {
    return (
      <div className="container-rais section-y flex flex-col items-center gap-6 text-center">
        <h1 className="text-3xl">Nothing to Check Out</h1>
        <p className="text-stone">Your bag is empty.</p>
        <Button onClick={() => router.push("/collections")} size="lg">
          Shop Now
        </Button>
      </div>
    );
  }

  return (
    <div className="container-rais section-y">
      <h1 className="mb-10 text-3xl">Checkout</h1>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
        <form action={handleSubmit} className="flex flex-col gap-8 lg:col-span-2">
          <div>
            <h2 className="mb-4 font-display text-lg uppercase">Contact</h2>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>
          </div>

          <div>
            <h2 className="mb-4 font-display text-lg uppercase">Shipping Address</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" name="fullName" required />
              </div>
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="line1">Address</Label>
                <Input id="line1" name="line1" required />
              </div>
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="line2">Apartment, suite, etc. (optional)</Label>
                <Input id="line2" name="line2" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" name="city" required />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="state">District / Division</Label>
                <Input id="state" name="state" required />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="postalCode">Postal Code</Label>
                <Input id="postalCode" name="postalCode" required />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="country">Country</Label>
                <Input id="country" name="country" defaultValue={DEFAULT_COUNTRY} required />
              </div>
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="phone">
                  Phone {paymentMethod === "sslcommerz" ? "" : "(optional)"}
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  required={paymentMethod === "sslcommerz"}
                />
              </div>
            </div>
          </div>

          <div>
            <h2 className="mb-4 font-display text-lg uppercase">Payment Method</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <PaymentMethodCard
                selected={paymentMethod === "sslcommerz"}
                onSelect={() => setPaymentMethod("sslcommerz")}
                title="Bangladesh"
                description="bKash, Nagad, Rocket, Visa/Mastercard via SSLCommerz"
              />
              <PaymentMethodCard
                selected={paymentMethod === "stripe"}
                onSelect={() => setPaymentMethod("stripe")}
                title="International"
                description="Credit/debit cards via Stripe"
              />
            </div>
          </div>

          {error && <p className="text-sm text-error">{error}</p>}

          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Processing..." : "Place Order"}
          </Button>

          <p className="text-xs text-stone">
            {paymentMethod === "sslcommerz"
              ? "Payments are processed by SSLCommerz. You'll be redirected to choose bKash, Nagad, Rocket, or a card. If SSLCommerz is not configured in this environment, your order is created immediately in demo mode."
              : "Payments are processed by Stripe. If Stripe is not configured in this environment, your order is created immediately in demo mode."}
          </p>
        </form>

        <div>
          <div className="border border-line p-6">
            <h2 className="mb-4 font-display text-lg uppercase">Order Summary</h2>
            <ul className="mb-4 flex flex-col gap-3">
              {items.map((item) => (
                <li
                  key={item.variantId}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-ink-soft">
                    {item.productName}
                    <span className="text-stone"> × {item.quantity}</span>
                  </span>
                  <span>{formatMoney(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <Separator className="mb-4" />
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone">Subtotal</span>
              <span>{formatMoney(subtotal)}</span>
            </div>
            <p className="mt-2 text-xs text-stone">
              Shipping and tax calculated after order is placed.
            </p>
          </div>
          <Link
            href="/cart"
            className="link-underline mt-4 inline-block text-sm text-stone"
          >
            Back to Bag
          </Link>
        </div>
      </div>
    </div>
  );
}

function PaymentMethodCard({
  selected,
  onSelect,
  title,
  description,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex flex-col gap-1 border p-4 text-left transition-colors",
        selected ? "border-ink bg-bone" : "border-line hover:border-ink",
      )}
    >
      <span className="flex items-center gap-2 text-sm font-medium">
        <span
          className={cn(
            "h-3 w-3 shrink-0 rounded-full border",
            selected ? "border-ink bg-ink" : "border-stone bg-transparent",
          )}
        />
        {title}
      </span>
      <span className="text-xs text-stone">{description}</span>
    </button>
  );
}
