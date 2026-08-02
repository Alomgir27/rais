import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import * as commerce from "@/lib/commerce";
import { formatMoney, formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "My Account — RAIS",
};

export default async function AccountPage() {
  const session = await auth();
  const orders = session?.user?.id
    ? await commerce.getOrdersForUser(session.user.id)
    : [];

  const recentOrders = orders.slice(0, 3);

  return (
    <div>
      <h1 className="text-3xl">Welcome back{session?.user?.name ? `, ${session.user.name}` : ""}</h1>
      <p className="mt-2 text-stone">
        Manage your orders, wishlist, saved looks, and account details.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="border border-line p-6">
          <p className="eyebrow">Orders</p>
          <p className="mt-2 text-3xl">{orders.length}</p>
        </div>
        <div className="border border-line p-6">
          <p className="eyebrow">Lifetime Spend</p>
          <p className="mt-2 text-3xl">
            {formatMoney(orders.reduce((sum, order) => sum + order.total, 0))}
          </p>
        </div>
        <div className="border border-line p-6">
          <p className="eyebrow">Account</p>
          <p className="mt-2 text-sm">{session?.user?.email}</p>
        </div>
      </div>

      <div className="mt-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg uppercase">Recent Orders</h2>
          <Link href="/account/orders" className="link-underline text-sm">
            View All
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="text-stone">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {recentOrders.map((order) => (
              <li key={order.id} className="flex items-center justify-between py-4">
                <div>
                  <p className="font-medium">{order.orderNumber}</p>
                  <p className="text-sm text-stone">{formatDate(order.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatMoney(order.total)}</p>
                  <p className="text-xs uppercase tracking-wide text-stone">
                    {order.status}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
