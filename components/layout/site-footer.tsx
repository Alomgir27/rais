import Link from "next/link";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { Logo } from "@/components/brand/logo";

const shopLinks = [
  { href: "/collections/denim", label: "Denim" },
  { href: "/collections/shirts", label: "Shirts" },
  { href: "/collections/outerwear", label: "Outerwear" },
  { href: "/collections", label: "All Collections" },
];

const companyLinks = [
  { href: "/about", label: "Our Story" },
  { href: "/lookbook", label: "Lookbook" },
  { href: "/account", label: "Account" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-paper">
      <div className="container-rais grid gap-12 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo variant="light" size="md" />
          <p className="mt-4 max-w-sm text-sm text-stone-light">
            Modern menswear built on selvedge denim, oxford shirting, and
            outerwear made to last. Join the list for new releases and studio
            notes.
          </p>
          <div className="mt-6 max-w-sm">
            <NewsletterForm />
          </div>
        </div>

        <div>
          <h3 className="eyebrow mb-4 text-stone-light">Shop</h3>
          <ul className="flex flex-col gap-3 text-sm">
            {shopLinks.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="link-underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="eyebrow mb-4 text-stone-light">Company</h3>
          <ul className="flex flex-col gap-3 text-sm">
            {companyLinks.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="link-underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-rais flex flex-col items-center justify-between gap-2 border-t border-white/10 py-6 text-xs text-stone-light sm:flex-row">
        <span>&copy; {year} RAIS. All rights reserved.</span>
        <span>Modern Menswear</span>
      </div>
    </footer>
  );
}
