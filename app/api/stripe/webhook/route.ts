import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import * as commerce from "@/lib/commerce";
import type { ShippingAddress } from "@/lib/commerce";

export async function POST(req: NextRequest) {
  const stripeClient = stripe.client;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripeClient || !webhookSecret || webhookSecret.includes("replace_me")) {
    return NextResponse.json(
      { error: "Stripe is not configured on this deployment." },
      { status: 400 },
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  const body = await req.text();

  let event;
  try {
    event = stripeClient.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    console.error("[stripe/webhook] signature verification failed", error);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const items: { variantId: string; quantity: number }[] = session.metadata?.items
        ? JSON.parse(session.metadata.items)
        : [];

      const shippingAddress: ShippingAddress = {
        fullName: session.metadata?.fullName ?? "",
        line1: session.metadata?.line1 ?? "",
        line2: session.metadata?.line2 || null,
        city: session.metadata?.city ?? "",
        state: session.metadata?.state ?? "",
        postalCode: session.metadata?.postalCode ?? "",
        country: session.metadata?.country ?? "",
        phone: session.metadata?.phone || null,
      };

      const order = await commerce.createOrderFromItems({
        items,
        email: session.customer_email ?? session.customer_details?.email ?? "unknown@rais.com",
        shippingAddress,
        userId: session.metadata?.userId || null,
        shippingCents: session.total_details?.amount_shipping ?? 0,
        taxCents: session.total_details?.amount_tax ?? 0,
        currency: "USD",
        paymentProvider: "STRIPE",
        stripeSessionId: session.id,
        stripePaymentIntentId:
          typeof session.payment_intent === "string" ? session.payment_intent : undefined,
      });

      await commerce.markOrderPaid(order.id, {
        stripeSessionId: session.id,
        stripePaymentIntentId:
          typeof session.payment_intent === "string" ? session.payment_intent : undefined,
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[stripe/webhook] handler failed", error);
    return NextResponse.json({ error: "Webhook handler failed." }, { status: 500 });
  }
}
