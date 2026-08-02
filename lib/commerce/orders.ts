import { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { mapOrder } from "./mappers";
import type { CartIdentity } from "./cart";
import { getCart } from "./cart";
import type { Order, ShippingAddress } from "./types";

function generateOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RAIS-${stamp}-${rand}`;
}

export type CreateOrderInput = {
  identity: CartIdentity;
  email: string;
  shippingAddress: ShippingAddress;
  shippingCents?: number;
  taxCents?: number;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
};

export async function createOrderFromCart(
  input: CreateOrderInput,
): Promise<Order> {
  const cart = await getCart(input.identity);
  if (!cart || cart.items.length === 0) {
    throw new Error("Cart is empty");
  }

  const shipping = input.shippingCents ?? 0;
  const tax = input.taxCents ?? 0;
  const subtotal = cart.subtotal;
  const total = subtotal + shipping + tax;

  const order = await prisma.$transaction(async (tx) => {
    for (const line of cart.items) {
      const variant = await tx.productVariant.findUnique({
        where: { id: line.variant.id },
      });
      if (!variant || variant.stock < line.quantity) {
        throw new Error(`Insufficient stock for ${line.variant.sku}`);
      }
    }

    const created = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId: input.identity.userId ?? null,
        email: input.email,
        status: OrderStatus.PENDING,
        subtotal,
        shipping,
        tax,
        total,
        stripeSessionId: input.stripeSessionId,
        stripePaymentIntentId: input.stripePaymentIntentId,
        shippingAddress: input.shippingAddress as Prisma.InputJsonValue,
        items: {
          create: cart.items.map((line) => ({
            variantId: line.variant.id,
            productName: line.variant.product.name,
            variantLabel: `${line.variant.color} / ${line.variant.size}`,
            unitPrice: line.variant.price,
            quantity: line.quantity,
          })),
        },
      },
      include: { items: true },
    });

    for (const line of cart.items) {
      await tx.productVariant.update({
        where: { id: line.variant.id },
        data: { stock: { decrement: line.quantity } },
      });
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return created;
  });

  return mapOrder(order);
}

export type OrderLineInput = {
  variantId: string;
  quantity: number;
};

export type CreateOrderFromItemsInput = {
  items: OrderLineInput[];
  email: string;
  shippingAddress: ShippingAddress;
  userId?: string | null;
  shippingCents?: number;
  taxCents?: number;
  currency?: string;
  paymentProvider?: "SSLCOMMERZ" | "STRIPE" | "DEMO";
  sslTranId?: string;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  /**
   * Whether to decrement variant stock immediately at order-creation time.
   * Defaults to `true` (existing behavior for Stripe webhook / demo orders).
   * Pass `false` for pending SSLCommerz orders — stock is only decremented
   * once the payment is validated via `markOrderPaidBySslTranId`.
   */
  decrementStock?: boolean;
};

/**
 * Creates an order directly from a list of variant/quantity pairs, without
 * requiring a persisted server-side Cart row. Used by checkout so that a
 * client-only (localStorage) cart can still complete an order.
 */
export async function createOrderFromItems(
  input: CreateOrderFromItemsInput,
): Promise<Order> {
  if (input.items.length === 0) {
    throw new Error("Cart is empty");
  }

  const variantIds = input.items.map((i) => i.variantId);
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: { product: { select: { name: true, price: true } } },
  });

  const variantById = new Map(variants.map((v) => [v.id, v]));

  let subtotal = 0;
  for (const line of input.items) {
    const variant = variantById.get(line.variantId);
    if (!variant) throw new Error("Variant not found");
    if (variant.stock < line.quantity) {
      throw new Error(`Insufficient stock for ${variant.sku}`);
    }
    const unitPrice = variant.price ?? variant.product.price;
    subtotal += unitPrice * line.quantity;
  }

  const shipping = input.shippingCents ?? 0;
  const tax = input.taxCents ?? 0;
  const total = subtotal + shipping + tax;
  const decrementStock = input.decrementStock ?? true;

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId: input.userId ?? null,
        email: input.email,
        status: OrderStatus.PENDING,
        subtotal,
        shipping,
        tax,
        total,
        currency: input.currency ?? "BDT",
        paymentProvider: input.paymentProvider,
        sslTranId: input.sslTranId,
        stripeSessionId: input.stripeSessionId,
        stripePaymentIntentId: input.stripePaymentIntentId,
        shippingAddress: input.shippingAddress as Prisma.InputJsonValue,
        items: {
          create: input.items.map((line) => {
            const variant = variantById.get(line.variantId)!;
            return {
              variantId: variant.id,
              productName: variant.product.name,
              variantLabel: `${variant.color} / ${variant.size}`,
              unitPrice: variant.price ?? variant.product.price,
              quantity: line.quantity,
            };
          }),
        },
      },
      include: { items: true },
    });

    if (decrementStock) {
      for (const line of input.items) {
        await tx.productVariant.update({
          where: { id: line.variantId },
          data: { stock: { decrement: line.quantity } },
        });
      }
    }

    return created;
  });

  return mapOrder(order);
}

export async function getOrdersForUser(userId: string): Promise<Order[]> {
  const orders = await prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  return orders.map(mapOrder);
}

export async function getOrderById(
  orderId: string,
  userId?: string,
): Promise<Order | null> {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      ...(userId ? { userId } : {}),
    },
    include: { items: true },
  });
  return order ? mapOrder(order) : null;
}

export async function getOrderByStripeSessionId(
  sessionId: string,
): Promise<Order | null> {
  const order = await prisma.order.findFirst({
    where: { stripeSessionId: sessionId },
    include: { items: true },
  });
  return order ? mapOrder(order) : null;
}

export async function getOrderBySslTranId(
  tranId: string,
): Promise<Order | null> {
  const order = await prisma.order.findFirst({
    where: { sslTranId: tranId },
    include: { items: true },
  });
  return order ? mapOrder(order) : null;
}

/**
 * Marks a pending SSLCommerz order as PAID and decrements variant stock
 * (stock is intentionally not touched at order-creation time for the
 * SSLCommerz flow — see `createOrderFromItems`'s `decrementStock` option).
 *
 * Idempotent: calling this more than once for the same `tranId` (e.g. both
 * the success redirect and the IPN webhook firing) is a no-op after the
 * first successful call.
 */
export async function markOrderPaidBySslTranId(
  tranId: string,
  valId: string,
): Promise<Order | null> {
  const existing = await prisma.order.findFirst({
    where: { sslTranId: tranId },
    include: { items: true },
  });
  if (!existing) return null;
  if (existing.status === OrderStatus.PAID) return mapOrder(existing);

  const order = await prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({
      where: { id: existing.id },
      data: { status: OrderStatus.PAID, sslValId: valId },
      include: { items: true },
    });

    for (const item of existing.items) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    return updated;
  });

  return mapOrder(order);
}

export async function markOrderPaid(
  orderId: string,
  opts?: { stripeSessionId?: string; stripePaymentIntentId?: string },
): Promise<Order> {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: {
      status: OrderStatus.PAID,
      ...(opts?.stripeSessionId
        ? { stripeSessionId: opts.stripeSessionId }
        : {}),
      ...(opts?.stripePaymentIntentId
        ? { stripePaymentIntentId: opts.stripePaymentIntentId }
        : {}),
    },
    include: { items: true },
  });
  return mapOrder(order);
}
