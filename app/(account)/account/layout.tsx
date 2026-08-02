import Link from "next/link";
import { auth } from "@/lib/auth";
import { SignOutButton } from "@/components/account/sign-out-button";

const navLinks = [
  { href: "/account", label: "Overview" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/wishlist", label: "Wishlist" },
  { href: "/account/looks", label: "Saved Looks" },
];

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="border-b border-line">
        <div className="container-rais flex h-20 items-center justify-between">
          <Link href="/" className="font-display text-2xl tracking-widest">
            RAIS
          </Link>
          <Link href="/" className="text-sm text-stone hover:text-ink">
            Back to Shop
          </Link>
        </div>
      </header>

      <div className="container-rais flex-1 py-12">
        {session?.user ? (
          <div className="grid grid-cols-1 gap-12 md:grid-cols-4">
            <aside className="md:col-span-1">
              <p className="mb-6 text-sm text-stone">
                Signed in as
                <br />
                <span className="font-medium text-ink">
                  {session.user.email}
                </span>
              </p>
              <nav className="flex flex-col gap-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-sm uppercase tracking-wide text-ink-soft hover:text-ink"
                  >
                    {link.label}
                  </Link>
                ))}
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="text-sm uppercase tracking-wide text-ink-soft hover:text-ink"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <SignOutButton />
              </nav>
            </aside>
            <div className="md:col-span-3">{children}</div>
          </div>
        ) : (
          <div className="mx-auto max-w-md">{children}</div>
        )}
      </div>
    </div>
  );
}
