"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteTryOnLookAction } from "@/app/actions/try-on";

export function DeleteLookButton({ lookId }: { lookId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          await deleteTryOnLookAction(lookId);
          router.refresh();
        });
      }}
      className="text-xs uppercase tracking-wide text-stone hover:text-error"
    >
      {pending ? "Removing…" : "Remove"}
    </button>
  );
}
