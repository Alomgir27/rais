import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const unsplash = {
  denim1:
    "https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&q=80",
  denim2:
    "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&q=80",
  denim3:
    "https://images.unsplash.com/photo-1604176354204-9268737828e4?w=800&q=80",
  shirt1:
    "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=80",
  shirt2:
    "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80",
  shirt3:
    "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&q=80",
  outer1:
    "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80",
  outer2:
    "https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=800&q=80",
  look1:
    "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200&q=80",
  look2:
    "https://images.unsplash.com/photo-1520975916090-3105956dac38?w=1200&q=80",
  look3:
    "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=1200&q=80",
  look4:
    "https://images.unsplash.com/photo-1516826957135-700dedea698c?w=1200&q=80",
};

const denimSizes = ["28", "29", "30", "31", "32", "33", "34", "36"];
const apparelSizes = ["S", "M", "L", "XL", "XXL"];

type SeedProduct = {
  name: string;
  slug: string;
  description: string;
  story: string;
  price: number;
  compareAtPrice?: number;
  categorySlug: string;
  featured?: boolean;
  isNew?: boolean;
  imageUrl: string;
  color: string;
  colorHex: string;
  sizes: string[];
  collections: string[];
};

const products: SeedProduct[] = [
  {
    name: "Barton Slim Indigo",
    slug: "barton-slim-indigo",
    description:
      "A clean slim fit in rigid indigo denim. Built for everyday wear with a tapered leg.",
    story:
      "Cut in our Nashville studio from 13.5oz Japanese indigo. Breaks in uniquely to your life.",
    price: 24800,
    categorySlug: "denim",
    featured: true,
    isNew: true,
    imageUrl: unsplash.denim1,
    color: "Indigo",
    colorHex: "#1a2744",
    sizes: denimSizes,
    collections: ["new-arrivals", "bestsellers"],
  },
  {
    name: "Oliver Straight Rinse",
    slug: "oliver-straight-rinse",
    description:
      "Classic straight leg with a soft rinse wash and heritage hardware.",
    story: "Our take on the American work jean — straightforward and lasting.",
    price: 22800,
    categorySlug: "denim",
    featured: true,
    imageUrl: unsplash.denim2,
    color: "Rinse",
    colorHex: "#243447",
    sizes: denimSizes,
    collections: ["bestsellers", "essentials"],
  },
  {
    name: "Goodall Relaxed Selvedge",
    slug: "goodall-relaxed-selvedge",
    description:
      "Relaxed through the hip and thigh with a clean selvedge outseam.",
    story: "Named for the long roads — room to move without losing shape.",
    price: 26800,
    compareAtPrice: 29800,
    categorySlug: "denim",
    isNew: true,
    imageUrl: unsplash.denim3,
    color: "Raw Indigo",
    colorHex: "#0f1c2e",
    sizes: denimSizes,
    collections: ["new-arrivals"],
  },
  {
    name: "Studio Oxford Shirt",
    slug: "studio-oxford-shirt",
    description:
      "Crisp oxford cloth button-down with a soft collar and mother-of-pearl buttons.",
    story: "The shirt we reach for between fittings and Friday dinners.",
    price: 12800,
    categorySlug: "shirts",
    featured: true,
    imageUrl: unsplash.shirt1,
    color: "White",
    colorHex: "#f5f5f0",
    sizes: apparelSizes,
    collections: ["essentials", "bestsellers"],
  },
  {
    name: "Chambray Work Shirt",
    slug: "chambray-work-shirt",
    description:
      "Lightweight chambray with dual chest pockets and reinforced elbows.",
    story: "Utility without costume — dyed to fade alongside your denim.",
    price: 14800,
    categorySlug: "shirts",
    isNew: true,
    imageUrl: unsplash.shirt2,
    color: "Light Indigo",
    colorHex: "#5b7a9a",
    sizes: apparelSizes,
    collections: ["new-arrivals", "essentials"],
  },
  {
    name: "Rais Stripe Popover",
    slug: "rais-stripe-popover",
    description:
      "Half-placket popover in yarn-dyed stripes. Easy, slightly cropped.",
    story: "Weekend uniform. Pair with Barton Slim and call it done.",
    price: 13800,
    categorySlug: "shirts",
    imageUrl: unsplash.shirt3,
    color: "Navy Stripe",
    colorHex: "#2c3e50",
    sizes: apparelSizes,
    collections: ["bestsellers"],
  },
  {
    name: "Field Jacket Olive",
    slug: "field-jacket-olive",
    description:
      "Four-pocket field jacket in washed cotton twill with a quilted lining.",
    story: "Layered for shoulder seasons and early morning mill visits.",
    price: 32800,
    categorySlug: "outerwear",
    featured: true,
    imageUrl: unsplash.outer1,
    color: "Olive",
    colorHex: "#556b2f",
    sizes: apparelSizes,
    collections: ["bestsellers", "essentials"],
  },
  {
    name: "Indigo Trucker Jacket",
    slug: "indigo-trucker-jacket",
    description:
      "Classic trucker silhouette in the same indigo as our Barton Slim.",
    story: "Complete the set — jacket and jean from one continuous dye lot.",
    price: 29800,
    categorySlug: "outerwear",
    isNew: true,
    featured: true,
    imageUrl: unsplash.outer2,
    color: "Indigo",
    colorHex: "#1a2744",
    sizes: apparelSizes,
    collections: ["new-arrivals"],
  },
  {
    name: "Waxed Canvas Chore Coat",
    slug: "waxed-canvas-chore-coat",
    description:
      "Heavyweight waxed canvas chore coat with brass snaps and a roomy fit.",
    story: "Built for weather. Ages into a second skin.",
    price: 34800,
    categorySlug: "outerwear",
    imageUrl: unsplash.outer1,
    color: "Tobacco",
    colorHex: "#8b6914",
    sizes: apparelSizes,
    collections: ["essentials"],
  },
  {
    name: "Selvedge Worker Pant",
    slug: "selvedge-worker-pant",
    description:
      "Straight worker pant with a mid rise and chain-stitched hem ready.",
    story: "Not quite a jean, not quite a chino — the in-between we love.",
    price: 21800,
    categorySlug: "denim",
    isNew: true,
    imageUrl: unsplash.denim2,
    color: "Dark Indigo",
    colorHex: "#152238",
    sizes: denimSizes,
    collections: ["new-arrivals", "essentials"],
  },
];

async function main() {
  console.log("Seeding RAIS commerce data...");

  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.review.deleteMany();
  await prisma.completeTheLook.deleteMany();
  await prisma.collectionProduct.deleteMany();
  await prisma.lookbookItem.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.category.deleteMany();
  await prisma.discountCode.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.address.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.verificationToken.deleteMany();
  await prisma.user.deleteMany();

  const adminHash = await bcrypt.hash("raisadmin", 10);
  const customerHash = await bcrypt.hash("raiscustomer", 10);

  const admin = await prisma.user.create({
    data: {
      name: "RAIS Admin",
      email: "admin@rais.com",
      passwordHash: adminHash,
      role: Role.ADMIN,
      emailVerified: new Date(),
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: "RAIS Customer",
      email: "customer@rais.com",
      passwordHash: customerHash,
      role: Role.USER,
      emailVerified: new Date(),
    },
  });

  const categories = await Promise.all(
    [
      {
        name: "Denim",
        slug: "denim",
        description: "Selvedge and everyday denim, cut in-house.",
        imageUrl: unsplash.denim1,
        sortOrder: 1,
      },
      {
        name: "Shirts",
        slug: "shirts",
        description: "Oxfords, chambray, and weekend popovers.",
        imageUrl: unsplash.shirt1,
        sortOrder: 2,
      },
      {
        name: "Outerwear",
        slug: "outerwear",
        description: "Jackets and coats for the long season.",
        imageUrl: unsplash.outer1,
        sortOrder: 3,
      },
    ].map((c) => prisma.category.create({ data: c })),
  );

  const categoryBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

  const collections = await Promise.all(
    [
      {
        name: "New Arrivals",
        slug: "new-arrivals",
        description: "Just landed from the studio.",
        imageUrl: unsplash.look1,
        featured: true,
      },
      {
        name: "Bestsellers",
        slug: "bestsellers",
        description: "The pieces people reorder.",
        imageUrl: unsplash.look2,
        featured: true,
      },
      {
        name: "Essentials",
        slug: "essentials",
        description: "Foundational wardrobe staples.",
        imageUrl: unsplash.look3,
        featured: true,
      },
    ].map((c) => prisma.collection.create({ data: c })),
  );

  const collectionBySlug = Object.fromEntries(
    collections.map((c) => [c.slug, c]),
  );

  const createdProducts = [];

  for (const p of products) {
    const category = categoryBySlug[p.categorySlug];
    const product = await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        story: p.story,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        categoryId: category.id,
        featured: Boolean(p.featured),
        isNew: Boolean(p.isNew),
        published: true,
        images: {
          create: [
            {
              url: p.imageUrl,
              alt: p.name,
              sortOrder: 0,
            },
          ],
        },
        variants: {
          create: p.sizes.map((size) => ({
            sku: `${p.slug}-${p.color.toLowerCase().replace(/\s+/g, "-")}-${size}`.toUpperCase(),
            size,
            color: p.color,
            colorHex: p.colorHex,
            stock: 12,
          })),
        },
        collections: {
          create: p.collections.map((slug, index) => ({
            collectionId: collectionBySlug[slug].id,
            sortOrder: index,
          })),
        },
      },
    });
    createdProducts.push(product);
  }

  const bySlug = Object.fromEntries(createdProducts.map((p) => [p.slug, p]));

  const completeTheLookPairs: [string, string][] = [
    ["barton-slim-indigo", "studio-oxford-shirt"],
    ["barton-slim-indigo", "indigo-trucker-jacket"],
    ["oliver-straight-rinse", "chambray-work-shirt"],
    ["oliver-straight-rinse", "field-jacket-olive"],
    ["goodall-relaxed-selvedge", "rais-stripe-popover"],
    ["indigo-trucker-jacket", "barton-slim-indigo"],
    ["field-jacket-olive", "oliver-straight-rinse"],
    ["waxed-canvas-chore-coat", "selvedge-worker-pant"],
  ];

  for (const [from, to] of completeTheLookPairs) {
    await prisma.completeTheLook.create({
      data: {
        productId: bySlug[from].id,
        relatedProductId: bySlug[to].id,
        sortOrder: 0,
      },
    });
  }

  await prisma.lookbookItem.createMany({
    data: [
      {
        title: "Indigo Season",
        subtitle: "Barton Slim + Trucker",
        imageUrl: unsplash.look1,
        productId: bySlug["barton-slim-indigo"].id,
        sortOrder: 1,
      },
      {
        title: "Studio Days",
        subtitle: "Oxford essentials",
        imageUrl: unsplash.look2,
        productId: bySlug["studio-oxford-shirt"].id,
        sortOrder: 2,
      },
      {
        title: "Field Notes",
        subtitle: "Olive jacket layers",
        imageUrl: unsplash.look3,
        productId: bySlug["field-jacket-olive"].id,
        sortOrder: 3,
      },
      {
        title: "Weekend Uniform",
        subtitle: "Chambray and rinse",
        imageUrl: unsplash.look4,
        productId: bySlug["chambray-work-shirt"].id,
        sortOrder: 4,
      },
    ],
  });

  await prisma.review.createMany({
    data: [
      {
        productId: bySlug["barton-slim-indigo"].id,
        userId: customer.id,
        rating: 5,
        title: "Perfect break-in",
        body: "Fit is true. Softening in all the right places after a few wears.",
      },
      {
        productId: bySlug["studio-oxford-shirt"].id,
        userId: customer.id,
        rating: 5,
        title: "Daily driver",
        body: "Crisp but not stiff. Already ordered a second color.",
      },
      {
        productId: bySlug["field-jacket-olive"].id,
        userId: customer.id,
        rating: 4,
        title: "Great layer",
        body: "Runs slightly roomy — size down if you prefer a cleaner silhouette.",
      },
      {
        productId: bySlug["indigo-trucker-jacket"].id,
        userId: admin.id,
        rating: 5,
        title: "Matches the jean",
        body: "Same indigo family as Barton Slim. Looks intentional as a set.",
      },
    ],
  });

  await prisma.discountCode.create({
    data: {
      code: "RAIS10",
      type: "PERCENT",
      value: 10,
      active: true,
    },
  });

  console.log("Seed complete:", {
    admin: admin.email,
    customer: customer.email,
    categories: categories.length,
    collections: collections.length,
    products: createdProducts.length,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
