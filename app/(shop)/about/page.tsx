import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About — RAIS",
};

export default function AboutPage() {
  return (
    <div>
      <section className="relative flex h-[60vh] min-h-[26rem] items-end overflow-hidden bg-ink text-paper">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1516826957135-700dedea698c?w=1800&q=80)",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        <div className="container-rais relative z-10 pb-16">
          <p className="eyebrow text-stone-light">Our Story</p>
          <h1 className="mt-2 text-5xl md:text-6xl">RAIS</h1>
        </div>
      </section>

      <section className="container-rais section-y">
        <div className="mx-auto max-w-2xl">
          <p className="text-lg leading-relaxed">
            RAIS started with a name before it started as a label. Raaisa — a
            nephew born the same season the first denim samples came off the
            cutting table — became the name whispered around the studio long
            before it appeared on a hangtag.
          </p>
          <p className="mt-6 leading-relaxed text-ink-soft">
            What began as a handful of jeans cut for friends and family
            became a study in how modern menswear should actually work: fit
            that holds up through a decade of wear, denim that fades the way
            you want it to, and shirting built for both the studio and a
            Friday dinner.
          </p>
          <p className="mt-6 leading-relaxed text-ink-soft">
            We work in small batches — selvedge indigo, oxford cloth, waxed
            canvas — and we stand behind every stitch. RAIS isn&apos;t about
            trends. It&apos;s about building a wardrobe that gets better with
            age, the same way family does.
          </p>
        </div>
      </section>

      <section className="section-y hairline">
        <div className="container-rais grid grid-cols-1 gap-8 sm:grid-cols-3">
          {[
            {
              title: "Made to Last",
              body: "Heavyweight fabrics and reinforced construction built for years, not seasons.",
            },
            {
              title: "Small Batch",
              body: "Cut in limited runs so every piece gets real attention on the table.",
            },
            {
              title: "Modern Everyday",
              body: "Designed to move between the studio, the street, and everywhere in between.",
            },
          ].map((value) => (
            <div key={value.title}>
              <h3 className="font-display text-xl uppercase">{value.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                {value.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-y">
        <div className="container-rais grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden bg-bone">
            <Image
              src="https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=1200&q=80"
              alt="RAIS studio"
              fill
              className="object-cover"
              sizes="(min-width: 640px) 50vw, 100vw"
            />
          </div>
          <div className="relative aspect-[4/3] overflow-hidden bg-bone">
            <Image
              src="https://images.unsplash.com/photo-1520975916090-3105956dac38?w=1200&q=80"
              alt="RAIS denim"
              fill
              className="object-cover"
              sizes="(min-width: 640px) 50vw, 100vw"
            />
          </div>
        </div>
      </section>

      <section className="section-y hairline text-center">
        <div className="container-rais">
          <h2 className="text-3xl">Shop the Collection</h2>
          <Button asChild size="lg" className="mt-8">
            <Link href="/collections">Shop Now</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
