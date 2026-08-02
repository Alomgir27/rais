"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";

export function Hero() {
  return (
    <section className="relative flex h-[92vh] min-h-[38rem] w-full items-center overflow-hidden bg-ink text-paper">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-70"
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1800&q=80)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/20" />

      <div className="container-rais relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Logo variant="light" size="lg" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="eyebrow mt-8 text-stone-light"
        >
          Modern Menswear
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-5 max-w-lg text-lg leading-relaxed text-paper sm:text-xl"
        >
          Selvedge denim, oxford shirting, and outerwear for everyday wear.
          Built in the studio, made to last beyond the season.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="mt-10"
        >
          <Button asChild size="lg" variant="inverse">
            <Link href="/collections" className="!text-ink">
              Shop Now
              <ArrowRight className="h-4 w-4 text-ink" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
