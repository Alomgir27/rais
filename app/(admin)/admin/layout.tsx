import Link from "next/link";
import { SignOutButton } from "@/components/account/sign-out-button";

const navLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="border-b border-line">
        <div className="container-rais flex h-20 items-center justify-between">
          <div className="flex items-center gap-10">
            <Link href="/admin" className="font-display text-2xl tracking-widest">
              RAIS <span className="text-stone">Admin</span>
            </Link>
            <nav className="hidden items-center gap-6 sm:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm uppercase tracking-wide text-ink-soft hover:text-ink"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/" className="text-sm text-stone hover:text-ink">
              Back to Shop
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="container-rais flex-1 py-12">{children}</main>
    </div>
  );
}
