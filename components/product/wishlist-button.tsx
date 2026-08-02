"use client";

import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleWishlist } from "@/app/actions/wishlist";

export function WishlistButton({
  productId,
  initialWishlisted,
}: {
  productId: string;
  initialWishlisted: boolean;
}) {
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const result = await toggleWishlist(productId);
      if (result.ok) {
        setWishlisted(result.wishlisted);
        setMessage(null);
      } else {
        setMessage(result.error);
      }
    });
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        onClick={handleClick}
        disabled={pending}
        className="flex items-center gap-2 text-xs uppercase tracking-wide text-stone hover:text-ink"
      >
        <Heart
          className={`h-4 w-4 ${wishlisted ? "fill-ink text-ink" : ""}`}
        />
        {wishlisted ? "Saved to Wishlist" : "Add to Wishlist"}
      </button>
      {message && <p className="text-xs text-error">{message}</p>}
    </div>
  );
}
