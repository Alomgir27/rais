import Link from "next/link";
import * as commerce from "@/lib/commerce";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ClearCartOnMount } from "@/components/cart/clear-cart-on-mount";

type PageProps = {
  searchParams: Promise<{
    demo?: string;
    bd?: string;
    order?: string;
    session_id?: string;
  }>;
};

export default async function CheckoutSuccessPage({ searchParams }: PageProps) {
  const { demo, bd, order: orderId, session_id: sessionId } = await searchParams;

  const order = orderId
    ? await commerce.getOrderById(orderId)
    : sessionId
      ? await commerce.getOrderByStripeSessionId(sessionId)
      : null;

  const eyebrow =
    demo === "1"
      ? bd === "1"
        ? "Demo BD Payment Confirmed"
        : "Demo Order Confirmed"
      : "Order Confirmed";

  return (
    <div className="container-rais section-y flex flex-col items-center text-center">
      <ClearCartOnMount />
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-3 text-4xl">Thank You</h1>
      <p className="mt-4 max-w-md text-stone">
        {order
          ? `Your order ${order.orderNumber} has been placed. A confirmation has been sent to ${order.email}.`
          : "Your order has been received. If you don't see it reflected immediately, check back shortly — payment confirmations can take a moment to process."}
      </p>

      {order && (
        <div className="mt-10 w-full max-w-md border border-line p-6 text-left">
          <div className="mb-4 flex items-center justify-between text-sm">
            <span className="text-stone">Order Number</span>
            <span className="font-medium">{order.orderNumber}</span>
          </div>
          <ul className="mb-4 flex flex-col gap-2 border-t border-line pt-4">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between text-sm">
                <span className="text-ink-soft">
                  {item.productName} ({item.variantLabel}) × {item.quantity}
                </span>
                <span>{formatMoney(item.unitPrice * item.quantity, order.currency)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-line pt-4 text-sm font-medium">
            <span>Total</span>
            <span>{formatMoney(order.total, order.currency)}</span>
          </div>
        </div>
      )}

      <div className="mt-10 flex gap-4">
        <Button asChild size="lg">
          <Link href="/collections">Continue Shopping</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/account/orders">View Orders</Link>
        </Button>
      </div>
    </div>
  );
}
