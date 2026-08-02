"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { isSslcommerzConfigured, initSslcommerzPayment } from "@/lib/sslcommerz";
import * as commerce from "@/lib/commerce";
import type { ShippingAddress } from "@/lib/commerce";

export type CheckoutLineInput = {
  variantId: string;
  quantity: number;
};

export type PaymentMethod = "sslcommerz" | "stripe";

export type CheckoutInput = {
  email: string;
  shippingAddress: ShippingAddress;
  items: CheckoutLineInput[];
  paymentMethod?: PaymentMethod;
};

export type CheckoutResult = { ok: false; error: string };

// Stripe / USD thresholds (cents)
const US_FREE_SHIPPING_THRESHOLD = 20000; // $200.00
const US_FLAT_SHIPPING = 1200; // $12.00
const US_TAX_RATE = 0.0825;

// SSLCommerz / BDT thresholds (poisha)
const BD_FREE_SHIPPING_THRESHOLD = 500000; // ৳5,000
const BD_FLAT_SHIPPING = 12000; // ৳120
const BD_TAX_RATE = 0; // simplified — set to 0.05 for a flat 5% VAT if desired

function generateTranId(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `RAIS-${stamp}-${rand}`;
}

export async function createCheckoutSession(
  input: CheckoutInput,
): Promise<CheckoutResult> {
  if (!input.items || input.items.length === 0) {
    return { ok: false, error: "Your cart is empty." };
  }
  if (!input.email) {
    return { ok: false, error: "An email address is required." };
  }

  const paymentMethod: PaymentMethod = input.paymentMethod ?? "sslcommerz";

  if (paymentMethod === "sslcommerz" && !input.shippingAddress.phone) {
    return {
      ok: false,
      error: "A phone number is required for bKash / Nagad / Rocket payments.",
    };
  }

  let userId: string | null = null;
  try {
    const session = await auth();
    userId = session?.user?.id ?? null;
  } catch {
    userId = null;
  }

  const variants = await commerce.getVariantsForCheckout(
    input.items.map((line) => line.variantId),
  );
  const variantMap = new Map(variants.map((v) => [v.id, v]));

  for (const line of input.items) {
    const variant = variantMap.get(line.variantId);
    if (!variant) {
      return { ok: false, error: "One of the items in your cart is no longer available." };
    }
    if (variant.stock < line.quantity) {
      return {
        ok: false,
        error: `Only ${variant.stock} left of ${variant.productName} (${variant.color} / ${variant.size}).`,
      };
    }
  }

  const subtotal = input.items.reduce((sum, line) => {
    const variant = variantMap.get(line.variantId)!;
    return sum + variant.price * line.quantity;
  }, 0);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  let redirectUrl: string;

  if (paymentMethod === "sslcommerz") {
    const shippingCents =
      subtotal >= BD_FREE_SHIPPING_THRESHOLD ? 0 : BD_FLAT_SHIPPING;
    const taxCents = Math.round(subtotal * BD_TAX_RATE);
    const total = subtotal + shippingCents + taxCents;

    if (isSslcommerzConfigured()) {
      const tranId = generateTranId();
      try {
        const order = await commerce.createOrderFromItems({
          items: input.items,
          email: input.email,
          shippingAddress: input.shippingAddress,
          userId,
          shippingCents,
          taxCents,
          currency: "BDT",
          paymentProvider: "SSLCOMMERZ",
          sslTranId: tranId,
          decrementStock: false,
        });

        const gatewayUrl = await initSslcommerzPayment({
          total_amount: total / 100,
          currency: "BDT",
          tran_id: order.sslTranId ?? tranId,
          success_url: `${appUrl}/api/payments/sslcommerz/success`,
          fail_url: `${appUrl}/api/payments/sslcommerz/fail`,
          cancel_url: `${appUrl}/api/payments/sslcommerz/cancel`,
          ipn_url: `${appUrl}/api/payments/sslcommerz/ipn`,
          cus_name: input.shippingAddress.fullName,
          cus_email: input.email,
          cus_add1: input.shippingAddress.line1,
          cus_add2: input.shippingAddress.line2 ?? "",
          cus_city: input.shippingAddress.city,
          cus_state: input.shippingAddress.state,
          cus_postcode: input.shippingAddress.postalCode,
          cus_country: input.shippingAddress.country || "Bangladesh",
          cus_phone: input.shippingAddress.phone ?? "",
          ship_name: input.shippingAddress.fullName,
          ship_add1: input.shippingAddress.line1,
          ship_add2: input.shippingAddress.line2 ?? "",
          ship_city: input.shippingAddress.city,
          ship_state: input.shippingAddress.state,
          ship_postcode: input.shippingAddress.postalCode,
          ship_country: input.shippingAddress.country || "Bangladesh",
          product_name: "RAIS Order",
          product_category: "Fashion",
          product_profile: "general",
          shipping_method: "Courier",
        });

        if (!gatewayUrl) {
          return { ok: false, error: "Unable to start SSLCommerz checkout." };
        }
        redirectUrl = gatewayUrl;
      } catch (error) {
        console.error("[actions/checkout] sslcommerz session failed", error);
        return { ok: false, error: "Unable to start checkout. Please try again." };
      }
    } else {
      // SSLCommerz not configured in this environment — fall back to a demo
      // Bangladesh order, mirroring the Stripe demo-mode fallback below.
      try {
        const order = await commerce.createOrderFromItems({
          items: input.items,
          email: input.email,
          shippingAddress: input.shippingAddress,
          userId,
          shippingCents,
          taxCents,
          currency: "BDT",
          paymentProvider: "DEMO",
          sslTranId: generateTranId(),
        });
        redirectUrl = `/checkout/success?demo=1&bd=1&order=${order.id}`;
      } catch (error) {
        console.error("[actions/checkout] sslcommerz demo order failed", error);
        return {
          ok: false,
          error: error instanceof Error ? error.message : "Unable to place order.",
        };
      }
    }
  } else {
    const shippingCents =
      subtotal >= US_FREE_SHIPPING_THRESHOLD ? 0 : US_FLAT_SHIPPING;
    const taxCents = Math.round(subtotal * US_TAX_RATE);

    const stripeClient = stripe.client;

    if (stripeClient) {
      try {
        const checkoutSession = await stripeClient.checkout.sessions.create({
          mode: "payment",
          customer_email: input.email,
          line_items: input.items.map((line) => {
            const variant = variantMap.get(line.variantId)!;
            return {
              quantity: line.quantity,
              price_data: {
                currency: "usd",
                unit_amount: variant.price,
                product_data: {
                  name: variant.productName,
                  description: `${variant.color} / ${variant.size}`,
                  images: variant.imageUrl ? [variant.imageUrl] : undefined,
                },
              },
            };
          }),
          shipping_options: [
            {
              shipping_rate_data: {
                type: "fixed_amount",
                fixed_amount: { amount: shippingCents, currency: "usd" },
                display_name: shippingCents === 0 ? "Free shipping" : "Standard shipping",
              },
            },
          ],
          success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${appUrl}/checkout`,
          metadata: {
            userId: userId ?? "",
            fullName: input.shippingAddress.fullName,
            line1: input.shippingAddress.line1,
            line2: input.shippingAddress.line2 ?? "",
            city: input.shippingAddress.city,
            state: input.shippingAddress.state,
            postalCode: input.shippingAddress.postalCode,
            country: input.shippingAddress.country,
            phone: input.shippingAddress.phone ?? "",
            items: JSON.stringify(input.items),
          },
        });

        if (!checkoutSession.url) {
          return { ok: false, error: "Unable to start Stripe checkout." };
        }
        redirectUrl = checkoutSession.url;
      } catch (error) {
        console.error("[actions/checkout] stripe session failed", error);
        return { ok: false, error: "Unable to start checkout. Please try again." };
      }
    } else {
      try {
        const order = await commerce.createOrderFromItems({
          items: input.items,
          email: input.email,
          shippingAddress: input.shippingAddress,
          userId,
          shippingCents,
          taxCents,
          currency: "USD",
          paymentProvider: "DEMO",
        });
        redirectUrl = `/checkout/success?demo=1&order=${order.id}`;
      } catch (error) {
        console.error("[actions/checkout] demo order failed", error);
        return {
          ok: false,
          error: error instanceof Error ? error.message : "Unable to place order.",
        };
      }
    }
  }

  redirect(redirectUrl);
}
