import { prisma } from "@/lib/db";

export type SavedTryOnLook = {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  size: string | null;
  color: string | null;
  personImageUrl: string;
  garmentImageUrl: string;
  resultImageUrl: string;
  isDemo: boolean;
  createdAt: string;
};

export async function saveTryOnLook(input: {
  userId: string;
  productId: string;
  size?: string | null;
  color?: string | null;
  personImageUrl: string;
  garmentImageUrl: string;
  resultImageUrl: string;
  isDemo?: boolean;
}): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const product = await prisma.product.findUnique({
    where: { id: input.productId },
    select: { id: true },
  });
  if (!product) return { ok: false, error: "Product not found." };

  const look = await prisma.tryOnLook.create({
    data: {
      userId: input.userId,
      productId: input.productId,
      size: input.size ?? null,
      color: input.color ?? null,
      personImageUrl: input.personImageUrl,
      garmentImageUrl: input.garmentImageUrl,
      resultImageUrl: input.resultImageUrl,
      isDemo: input.isDemo ?? false,
    },
  });

  return { ok: true, id: look.id };
}

export async function getTryOnLooksForUser(
  userId: string,
): Promise<SavedTryOnLook[]> {
  const rows = await prisma.tryOnLook.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      product: { select: { name: true, slug: true } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    productId: row.productId,
    productName: row.product.name,
    productSlug: row.product.slug,
    size: row.size,
    color: row.color,
    personImageUrl: row.personImageUrl,
    garmentImageUrl: row.garmentImageUrl,
    resultImageUrl: row.resultImageUrl,
    isDemo: row.isDemo,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function deleteTryOnLook(
  userId: string,
  lookId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const existing = await prisma.tryOnLook.findFirst({
    where: { id: lookId, userId },
  });
  if (!existing) return { ok: false, error: "Look not found." };

  await prisma.tryOnLook.delete({ where: { id: lookId } });
  return { ok: true };
}

export async function getSizeProfile(userId: string) {
  return prisma.sizeProfile.findUnique({ where: { userId } });
}

export async function upsertSizeProfile(input: {
  userId: string;
  heightCm?: number | null;
  weightKg?: number | null;
  chestCm?: number | null;
  waistCm?: number | null;
  preferredFit?: string;
}) {
  return prisma.sizeProfile.upsert({
    where: { userId: input.userId },
    create: {
      userId: input.userId,
      heightCm: input.heightCm ?? null,
      weightKg: input.weightKg ?? null,
      chestCm: input.chestCm ?? null,
      waistCm: input.waistCm ?? null,
      preferredFit: input.preferredFit ?? "regular",
    },
    update: {
      heightCm: input.heightCm ?? null,
      weightKg: input.weightKg ?? null,
      chestCm: input.chestCm ?? null,
      waistCm: input.waistCm ?? null,
      preferredFit: input.preferredFit ?? "regular",
    },
  });
}
