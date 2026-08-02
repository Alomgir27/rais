import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatMoney, formatDate } from "@/lib/format";
import { OrderStatusSelect } from "@/components/admin/order-status-select";

export const metadata: Metadata = {
  title: "Orders — RAIS Admin",
};

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <h1 className="text-3xl">Orders</h1>

      <div className="mt-8 overflow-x-auto border border-line">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-stone">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-line">
                <td className="px-4 py-3 font-medium">{order.orderNumber}</td>
                <td className="px-4 py-3 text-stone">{order.email}</td>
                <td className="px-4 py-3 text-stone">{formatDate(order.createdAt.toISOString())}</td>
                <td className="px-4 py-3">
                  {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                </td>
                <td className="px-4 py-3">{formatMoney(order.total, order.currency)}</td>
                <td className="px-4 py-3">
                  <OrderStatusSelect orderId={order.id} status={order.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <p className="p-6 text-center text-stone">No orders yet.</p>
        )}
      </div>
    </div>
  );
}
