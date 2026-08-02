"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Logo } from "@/components/brand/logo";

const links = [
  { href: "/collections", label: "Shop" },
  { href: "/collections/new-arrivals", label: "New" },
  { href: "/collections/denim", label: "Denim" },
  { href: "/lookbook", label: "Lookbook" },
  { href: "/about", label: "About" },
];

export function MobileNav({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        aria-label="Open menu"
        onClick={() => setOpen(true)}
        className="flex h-10 w-10 items-center justify-center"
      >
        <Menu className="h-5 w-5" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-[60] bg-ink/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              className="fixed inset-y-0 left-0 z-[60] flex w-4/5 max-w-xs flex-col bg-paper px-6 py-5 shadow-2xl"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25, ease: "easeInOut" }}
            >
              <div className="flex items-center justify-between">
                <Logo variant="dark" size="sm" />
                <button aria-label="Close menu" onClick={() => setOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <Separator className="my-5" />
              <nav className="flex flex-col gap-5">
                {links.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="font-display text-lg uppercase tracking-wide"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <Separator className="my-5" />
              <Link
                href={isAuthenticated ? "/account" : "/account/login"}
                onClick={() => setOpen(false)}
                className="eyebrow"
              >
                {isAuthenticated ? "My Account" : "Sign In"}
              </Link>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
