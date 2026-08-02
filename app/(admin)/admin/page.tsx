import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/format";

export const metadata: Metadata = {
  title: "Admin Dashboard — RAIS",
};

export default async function AdminDashboardPage() {
  const [productCount, orderCount, userCount, revenue, lowStock] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.user.count(),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { in: ["PAID", "FULFILLED"] } },
    }),
    prisma.productVariant.count({ where: { stock: { lt: 5 } } }),
  ]);

  const stats = [
    { label: "Products", value: productCount },
    { label: "Orders", value: orderCount },
    { label: "Customers", value: userCount },
    { label: "Revenue (Paid)", value: formatMoney(revenue._sum.total ?? 0) },
    { label: "Low Stock Variants", value: lowStock },
  ];

  return (
    <div>
      <h1 className="text-3xl">Dashboard</h1>
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-line p-6">
            <p className="eyebrow">{stat.label}</p>
            <p className="mt-2 text-3xl">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
