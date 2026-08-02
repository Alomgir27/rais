"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="text-left text-sm uppercase tracking-wide text-stone hover:text-ink"
    >
      Sign Out
    </button>
  );
}
