"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

type AdminResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Forbidden");
  }
  return session;
}

export async function createProductAction(
  formData: FormData,
): Promise<AdminResult<{ id: string }>> {
  try {
    await requireAdmin();
  } catch {
    return { ok: false, error: "Admins only." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
  const description =
    String(formData.get("description") ?? "").trim() || "New RAIS product.";
  const price = Math.round(Number(formData.get("price") ?? 0) * 100);
  const categoryId = String(formData.get("categoryId") ?? "");
  const published = formData.get("published") === "on";
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();

  if (!name || !slug || !categoryId || !price) {
    return { ok: false, error: "Name, slug, category, and price are required." };
  }

  try {
    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        price,
        categoryId,
        published,
        images: {
          create: [
            {
              url:
                imageUrl ||
                "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80",
              alt: name,
              sortOrder: 0,
            },
          ],
        },
        variants: {
          create: [
            {
              sku: `${slug}-default`.toUpperCase(),
              size: "M",
              color: "Default",
              stock: 0,
            },
          ],
        },
      },
    });
    revalidatePath("/admin/products");
    return { ok: true, data: { id: product.id } };
  } catch (error) {
    console.error("[actions/admin] createProductAction failed", error);
    return { ok: false, error: "Unable to create product — slug may already be in use." };
  }
}

export async function updateProductAction(
  productId: string,
  formData: FormData,
): Promise<AdminResult> {
  try {
    await requireAdmin();
  } catch {
    return { ok: false, error: "Admins only." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const price = Math.round(Number(formData.get("price") ?? 0) * 100);
  const published = formData.get("published") === "on";

  if (!name || !price) {
    return { ok: false, error: "Name and price are required." };
  }

  try {
    await prisma.product.update({
      where: { id: productId },
      data: { name, price, published },
    });
    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${productId}`);
    return { ok: true };
  } catch (error) {
    console.error("[actions/admin] updateProductAction failed", error);
    return { ok: false, error: "Unable to update product." };
  }
}

export async function updateVariantStockAction(
  variantId: string,
  stock: number,
): Promise<AdminResult> {
  try {
    await requireAdmin();
  } catch {
    return { ok: false, error: "Admins only." };
  }

  if (Number.isNaN(stock) || stock < 0) {
    return { ok: false, error: "Stock must be a non-negative number." };
  }

  try {
    const variant = await prisma.productVariant.update({
      where: { id: variantId },
      data: { stock: Math.round(stock) },
      select: { productId: true },
    });
    revalidatePath(`/admin/products/${variant.productId}`);
    return { ok: true };
  } catch (error) {
    console.error("[actions/admin] updateVariantStockAction failed", error);
    return { ok: false, error: "Unable to update stock." };
  }
}

export async function updateOrderStatusAction(
  orderId: string,
  status: "PENDING" | "PAID" | "FULFILLED" | "CANCELLED" | "REFUNDED",
): Promise<AdminResult> {
  try {
    await requireAdmin();
  } catch {
    return { ok: false, error: "Admins only." };
  }

  try {
    await prisma.order.update({ where: { id: orderId }, data: { status } });
    revalidatePath("/admin/orders");
    return { ok: true };
  } catch (error) {
    console.error("[actions/admin] updateOrderStatusAction failed", error);
    return { ok: false, error: "Unable to update order." };
  }
}
