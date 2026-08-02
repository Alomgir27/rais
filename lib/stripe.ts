import Stripe from "stripe";

let stripeClient: Stripe | null | undefined;

/**
 * Lazy Stripe client. Returns null when STRIPE_SECRET_KEY is missing
 * or is still a placeholder value.
 */
export function getStripe(): Stripe | null {
  if (stripeClient !== undefined) return stripeClient;

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key.includes("replace_me")) {
    stripeClient = null;
    return stripeClient;
  }

  stripeClient = new Stripe(key, {
    apiVersion: "2026-07-29.dahlia",
    typescript: true,
  });
  return stripeClient;
}

export const stripe = {
  get client() {
    return getStripe();
  },
};
