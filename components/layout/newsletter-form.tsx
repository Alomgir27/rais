"use client";

import { useActionState } from "react";
import { subscribeAction, type NewsletterResult } from "@/app/actions/newsletter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const initialState: NewsletterResult | undefined = undefined;

export function NewsletterForm() {
  const [state, formAction, pending] = useActionState(subscribeAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="email"
          name="email"
          required
          placeholder="Email address"
          className="border-stone-light bg-transparent text-paper caret-paper placeholder:text-stone-light focus-visible:border-paper sm:flex-1"
        />
        <Button type="submit" variant="inverseOutline" disabled={pending}>
          {pending ? "Joining..." : "Join"}
        </Button>
      </div>
      {state?.ok === true && (
        <p className="text-xs text-stone-light">{state.message}</p>
      )}
      {state?.ok === false && (
        <p className="text-xs text-[#f0a8a4]">{state.error}</p>
      )}
    </form>
  );
}
