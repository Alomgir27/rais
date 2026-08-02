import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import * as commerce from "@/lib/commerce";
import { formatMoney, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Orders — RAIS",
};

const statusVariant: Record<string, "default" | "outline" | "muted" | "sale"> = {
  PENDING: "muted",
  PAID: "default",
  FULFILLED: "default",
  CANCELLED: "sale",
  REFUNDED: "outline",
};

export default async function OrdersPage() {
  const session = await auth();
  const orders = session?.user?.id
    ? await commerce.getOrdersForUser(session.user.id)
    : [];

  return (
    <div>
      <h1 className="text-3xl">Order History</h1>

      {orders.length === 0 ? (
        <div className="mt-10">
          <p className="text-stone">You haven&apos;t placed any orders yet.</p>
          <Link href="/collections" className="link-underline mt-2 inline-block text-sm">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-6">
          {orders.map((order) => (
            <div key={order.id} className="border border-line p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{order.orderNumber}</p>
                  <p className="text-sm text-stone">{formatDate(order.createdAt)}</p>
                </div>
                <Badge variant={statusVariant[order.status] ?? "muted"}>
                  {order.status}
                </Badge>
              </div>
              <ul className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between text-sm">
                    <span className="text-ink-soft">
                      {item.productName} ({item.variantLabel}) × {item.quantity}
                    </span>
                    <span>{formatMoney(item.unitPrice * item.quantity, order.currency)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between border-t border-line pt-4 text-sm font-medium">
                <span>Total</span>
                <span>{formatMoney(order.total, order.currency)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
