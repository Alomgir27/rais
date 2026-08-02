import type {
  Cart as PrismaCart,
  CartItem as PrismaCartItem,
  Category as PrismaCategory,
  Collection as PrismaCollection,
  Order as PrismaOrder,
  OrderItem as PrismaOrderItem,
  Product as PrismaProduct,
  ProductImage as PrismaProductImage,
  ProductVariant as PrismaProductVariant,
  Review as PrismaReview,
  User as PrismaUser,
} from "@prisma/client";
import type {
  Cart,
  CartLine,
  Collection,
  Order,
  PaymentProvider,
  Product,
  ProductDetail,
  ProductImage,
  ReviewSummary,
  ShippingAddress,
  Variant,
} from "./types";

type ProductWithRelations = PrismaProduct & {
  category: Pick<PrismaCategory, "id" | "name" | "slug">;
  images: PrismaProductImage[];
};

type ProductDetailSource = ProductWithRelations & {
  variants: PrismaProductVariant[];
  reviews?: (PrismaReview & { user: Pick<PrismaUser, "name"> })[];
};

type CartItemSource = PrismaCartItem & {
  variant: PrismaProductVariant & {
    product: PrismaProduct & {
      images: PrismaProductImage[];
    };
  };
};

type CartSource = PrismaCart & {
  items: CartItemSource[];
};

type OrderSource = PrismaOrder & {
  items: PrismaOrderItem[];
};

export function mapImage(image: PrismaProductImage): ProductImage {
  return {
    id: image.id,
    url: image.url,
    alt: image.alt,
    sortOrder: image.sortOrder,
  };
}

export function mapVariant(
  variant: PrismaProductVariant,
  productPrice: number,
): Variant {
  return {
    id: variant.id,
    sku: variant.sku,
    size: variant.size,
    color: variant.color,
    colorHex: variant.colorHex,
    stock: variant.stock,
    price: variant.price ?? productPrice,
    productId: variant.productId,
  };
}

export function mapProduct(product: ProductWithRelations): Product {
  const images = [...product.images]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(mapImage);

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    featured: product.featured,
    isNew: product.isNew,
    published: product.published,
    category: {
      id: product.category.id,
      name: product.category.name,
      slug: product.category.slug,
    },
    primaryImage: images[0] ?? null,
    images,
  };
}

export function mapProductDetail(product: ProductDetailSource): ProductDetail {
  const base = mapProduct(product);
  const reviews = (product.reviews ?? []).map(mapReview);
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : null;

  return {
    ...base,
    story: product.story,
    variants: product.variants.map((v) => mapVariant(v, product.price)),
    averageRating,
    reviewCount: reviews.length,
    reviews,
  };
}

export function mapReview(
  review: PrismaReview & { user: Pick<PrismaUser, "name"> },
): ReviewSummary {
  return {
    id: review.id,
    rating: review.rating,
    title: review.title,
    body: review.body,
    createdAt: review.createdAt.toISOString(),
    userName: review.user.name,
  };
}

export function mapCollection(
  collection: PrismaCollection & {
    products?: { product: ProductWithRelations; sortOrder: number }[];
  },
): Collection {
  const products = collection.products
    ? [...collection.products]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((cp) => mapProduct(cp.product))
    : undefined;

  return {
    id: collection.id,
    name: collection.name,
    slug: collection.slug,
    description: collection.description,
    imageUrl: collection.imageUrl,
    featured: collection.featured,
    products,
  };
}

function mapCartLine(item: CartItemSource): CartLine {
  const productImages = [...item.variant.product.images]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(mapImage);
  const unitPrice = item.variant.price ?? item.variant.product.price;

  return {
    id: item.id,
    quantity: item.quantity,
    variant: {
      ...mapVariant(item.variant, item.variant.product.price),
      product: {
        id: item.variant.product.id,
        name: item.variant.product.name,
        slug: item.variant.product.slug,
        primaryImage: productImages[0] ?? null,
      },
    },
    lineTotal: unitPrice * item.quantity,
  };
}

export function mapCart(cart: CartSource): Cart {
  const items = cart.items.map(mapCartLine);
  return {
    id: cart.id,
    userId: cart.userId,
    guestToken: cart.guestToken,
    items,
    itemCount: items.reduce((sum, line) => sum + line.quantity, 0),
    subtotal: items.reduce((sum, line) => sum + line.lineTotal, 0),
    updatedAt: cart.updatedAt.toISOString(),
  };
}

export function mapOrder(order: OrderSource): Order {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    email: order.email,
    status: order.status,
    subtotal: order.subtotal,
    shipping: order.shipping,
    tax: order.tax,
    total: order.total,
    currency: order.currency,
    paymentProvider: (order.paymentProvider as PaymentProvider | null) ?? null,
    shippingAddress: order.shippingAddress as ShippingAddress,
    items: order.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      variantLabel: item.variantLabel,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      variantId: item.variantId,
    })),
    createdAt: order.createdAt.toISOString(),
    stripeSessionId: order.stripeSessionId,
    sslTranId: order.sslTranId,
  };
}
