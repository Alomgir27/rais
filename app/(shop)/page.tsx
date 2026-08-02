import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import * as commerce from "@/lib/commerce";
import { Hero } from "@/components/home/hero";
import { SectionReveal } from "@/components/home/section-reveal";
import { ProductGrid } from "@/components/product/product-grid";
import { Button } from "@/components/ui/button";
import { NewsletterForm } from "@/components/layout/newsletter-form";

const categories = [
  {
    slug: "denim",
    name: "Denim",
    image:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?w=900&q=80",
  },
  {
    slug: "shirts",
    name: "Shirts",
    image:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=900&q=80",
  },
  {
    slug: "outerwear",
    name: "Outerwear",
    image:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=900&q=80",
  },
];

export default async function HomePage() {
  const [newArrivals, bestsellers, lookbookItems] = await Promise.all([
    commerce.listProducts({ collectionSlug: "new-arrivals", take: 4 }),
    commerce.listProducts({ collectionSlug: "bestsellers", take: 4 }),
    commerce.listLookbookItems(),
  ]);

  return (
    <div>
      <Hero />

      <section className="section-y container-rais">
        <SectionReveal className="mb-10 flex items-end justify-between">
          <div>
            <p className="eyebrow">Just In</p>
            <h2 className="mt-2 text-3xl">New Arrivals</h2>
          </div>
          <Link
            href="/collections/new-arrivals"
            className="link-underline hidden text-sm sm:block"
          >
            View All
          </Link>
        </SectionReveal>
        <SectionReveal delay={0.1}>
          <ProductGrid products={newArrivals} />
        </SectionReveal>
        <div className="mt-8 text-center sm:hidden">
          <Link href="/collections/new-arrivals" className="link-underline text-sm">
            View All
          </Link>
        </div>
      </section>

      <section className="section-y container-rais hairline">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="eyebrow">Reordered Often</p>
            <h2 className="mt-2 text-3xl">Bestsellers</h2>
          </div>
          <Link
            href="/collections/bestsellers"
            className="link-underline hidden text-sm sm:block"
          >
            View All
          </Link>
        </div>
        <ProductGrid products={bestsellers} />
      </section>

      <section className="section-y container-rais hairline">
        <SectionReveal className="mb-10 text-center">
          <p className="eyebrow">Shop by Category</p>
          <h2 className="mt-2 text-3xl">Find Your Fit</h2>
        </SectionReveal>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {categories.map((category, index) => (
            <SectionReveal key={category.slug} delay={index * 0.1}>
              <Link
                href={`/collections/${category.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden bg-bone"
              >
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(min-width: 640px) 33vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 text-paper">
                  <h3 className="font-display text-2xl uppercase tracking-wide">
                    {category.name}
                  </h3>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs uppercase tracking-wide">
                    Shop Now <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            </SectionReveal>
          ))}
        </div>
      </section>

      {lookbookItems.length > 0 && (
        <section className="section-y container-rais hairline">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="eyebrow">Editorial</p>
              <h2 className="mt-2 text-3xl">The Lookbook</h2>
            </div>
            <Link href="/lookbook" className="link-underline hidden text-sm sm:block">
              View Lookbook
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {lookbookItems.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                href={item.product ? `/products/${item.product.slug}` : "/lookbook"}
                className="group relative block aspect-[3/4] overflow-hidden bg-bone"
              >
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="(min-width: 640px) 25vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="section-y container-rais hairline">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Our Story</p>
          <h2 className="mt-2 text-3xl">Named for Family</h2>
          <p className="mt-6 text-base leading-relaxed text-ink-soft">
            RAIS began as a name whispered before it was ever a label —
            borrowed from a nephew who arrived the same season the first
            samples came off the cutting table. What started as a study in
            selvedge denim became a wardrobe built for everyday wear.
          </p>
          <Button asChild variant="outline" size="lg" className="mt-8">
            <Link href="/about">Read Our Story</Link>
          </Button>
        </div>
      </section>

      <section className="bg-ink py-20 text-paper">
        <div className="container-rais mx-auto max-w-xl text-center">
          <p className="eyebrow text-stone-light">Stay in the Loop</p>
          <h2 className="mt-2 text-3xl">Join the RAIS List</h2>
          <p className="mt-4 text-sm text-stone-light">
            New releases, studio notes, and early access — no spam, ever.
          </p>
          <div className="mx-auto mt-8 max-w-sm">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
