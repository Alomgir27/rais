import Link from "next/link";
import { User } from "lucide-react";
import { auth } from "@/lib/auth";
import { CartButton } from "@/components/layout/cart-button";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Logo } from "@/components/brand/logo";

const navLinks = [
  { href: "/collections", label: "Shop" },
  { href: "/collections/new-arrivals", label: "New" },
  { href: "/lookbook", label: "Lookbook" },
  { href: "/about", label: "About" },
];

export async function SiteHeader() {
  const session = await auth();
  const isAuthenticated = Boolean(session?.user);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="container-rais flex h-[var(--header-height)] items-center justify-between">
        <div className="flex items-center gap-8">
          <MobileNav isAuthenticated={isAuthenticated} />
          <Link href="/" aria-label="RAIS home" className="flex items-center">
            <Logo variant="dark" size="sm" />
          </Link>
        </div>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="link-underline font-display text-sm uppercase tracking-wide"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href={isAuthenticated ? "/account" : "/account/login"}
            aria-label="Account"
            className="hidden h-10 w-10 items-center justify-center md:flex"
          >
            <User className="h-5 w-5" strokeWidth={1.5} />
          </Link>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
