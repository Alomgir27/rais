import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { mapProduct, mapProductDetail } from "./mappers";
import type { ListProductsParams, Product, ProductDetail } from "./types";

const productListInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { sortOrder: "asc" as const } },
} satisfies Prisma.ProductInclude;

const productDetailInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { sortOrder: "asc" as const } },
  variants: { orderBy: [{ color: "asc" as const }, { size: "asc" as const }] },
  reviews: {
    orderBy: { createdAt: "desc" as const },
    include: { user: { select: { name: true } } },
    take: 20,
  },
} satisfies Prisma.ProductInclude;

export async function listProducts(
  params: ListProductsParams = {},
): Promise<Product[]> {
  const {
    categorySlug,
    collectionSlug,
    featured,
    isNew,
    search,
    size,
    color,
    take = 48,
    skip = 0,
  } = params;

  const products = await prisma.product.findMany({
    where: {
      published: true,
      ...(featured !== undefined ? { featured } : {}),
      ...(isNew !== undefined ? { isNew } : {}),
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      ...(collectionSlug
        ? { collections: { some: { collection: { slug: collectionSlug } } } }
        : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(size || color
        ? {
            variants: {
              some: {
                ...(size ? { size } : {}),
                ...(color ? { color } : {}),
              },
            },
          }
        : {}),
    },
    include: productListInclude,
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take,
    skip,
  });

  return products.map(mapProduct);
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductDetail | null> {
  const product = await prisma.product.findFirst({
    where: { slug, published: true },
    include: productDetailInclude,
  });
  return product ? mapProductDetail(product) : null;
}

export async function getFeaturedProducts(take = 8): Promise<Product[]> {
  return listProducts({ featured: true, take });
}

export async function getNewProducts(take = 8): Promise<Product[]> {
  return listProducts({ isNew: true, take });
}

export async function getCompleteTheLook(
  productId: string,
  take = 4,
): Promise<Product[]> {
  const links = await prisma.completeTheLook.findMany({
    where: { productId },
    orderBy: { sortOrder: "asc" },
    take,
    include: {
      relatedProduct: { include: productListInclude },
    },
  });

  return links
    .filter((link) => link.relatedProduct.published)
    .map((link) => mapProduct(link.relatedProduct));
}

export type CheckoutVariant = {
  id: string;
  sku: string;
  size: string;
  color: string;
  stock: number;
  price: number;
  productId: string;
  productName: string;
  productSlug: string;
  imageUrl: string | null;
};

export async function getVariantsForCheckout(
  variantIds: string[],
): Promise<CheckoutVariant[]> {
  if (variantIds.length === 0) return [];

  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: {
      product: {
        include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
      },
    },
  });

  return variants.map((v) => ({
    id: v.id,
    sku: v.sku,
    size: v.size,
    color: v.color,
    stock: v.stock,
    price: v.price ?? v.product.price,
    productId: v.productId,
    productName: v.product.name,
    productSlug: v.product.slug,
    imageUrl: v.product.images[0]?.url ?? null,
  }));
}

export async function getRelated(
  productId: string,
  categoryId: string,
  take = 4,
): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: {
      published: true,
      categoryId,
      NOT: { id: productId },
    },
    include: productListInclude,
    orderBy: { createdAt: "desc" },
    take,
  });

  return products.map(mapProduct);
}
