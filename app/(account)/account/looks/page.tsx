import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import * as commerce from "@/lib/commerce";
import { formatDate } from "@/lib/format";
import { DeleteLookButton } from "@/components/account/delete-look-button";

export const metadata: Metadata = {
  title: "Saved Looks — RAIS",
};

export default async function LooksPage() {
  const session = await auth();
  const looks = session?.user?.id
    ? await commerce.getTryOnLooksForUser(session.user.id)
    : [];

  return (
    <div>
      <h1 className="text-3xl">Saved Looks</h1>
      <p className="mt-2 text-sm text-stone">
        Virtual try-on results you&apos;ve saved from product pages.
      </p>

      {looks.length === 0 ? (
        <div className="mt-10">
          <p className="text-stone">No saved looks yet.</p>
          <Link
            href="/collections"
            className="link-underline mt-2 inline-block text-sm"
          >
            Browse the Collection
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
          {looks.map((look) => (
            <article key={look.id} className="border-t border-line pt-4">
              <div className="relative aspect-[3/4] overflow-hidden bg-bone">
                {look.resultImageUrl.startsWith("data:") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={look.resultImageUrl}
                    alt={`Try-on of ${look.productName}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={look.resultImageUrl}
                    alt={`Try-on of ${look.productName}`}
                    fill
                    className="object-cover"
                    sizes="(min-width: 768px) 30vw, 90vw"
                    unoptimized
                  />
                )}
                {look.isDemo && (
                  <span className="absolute left-2 top-2 bg-ink px-2 py-1 text-[10px] uppercase tracking-wider text-paper">
                    Demo
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div>
                  <Link
                    href={`/products/${look.productSlug}`}
                    className="font-medium hover:underline"
                  >
                    {look.productName}
                  </Link>
                  <p className="mt-1 text-xs uppercase tracking-wide text-stone">
                    {[look.color, look.size ? `Size ${look.size}` : null]
                      .filter(Boolean)
                      .join(" · ") || "—"}
                  </p>
                  <p className="mt-1 text-xs text-stone">
                    {formatDate(look.createdAt)}
                  </p>
                </div>
                <DeleteLookButton lookId={look.id} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
