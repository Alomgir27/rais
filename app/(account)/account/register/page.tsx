"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerUser, type RegisterResult } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: RegisterResult | undefined = undefined;

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState(registerUser, initialState);

  return (
    <div>
      <h1 className="text-3xl">Create Account</h1>
      <p className="mt-2 text-stone">Join RAIS for faster checkout and order history.</p>

      {state?.ok === true ? (
        <div className="mt-8">
          <p className="text-sm text-ink-soft">{state.message}</p>
          <Link href="/account/login" className="mt-4 inline-block">
            <Button size="lg">Go to Sign In</Button>
          </Link>
        </div>
      ) : (
        <form action={formAction} className="mt-8 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" required autoComplete="name" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>

          {state?.ok === false && <p className="text-sm text-error">{state.error}</p>}

          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Creating account..." : "Create Account"}
          </Button>
        </form>
      )}

      <p className="mt-6 text-sm text-stone">
        Already have an account?{" "}
        <Link href="/account/login" className="link-underline text-ink">
          Sign in
        </Link>
      </p>
    </div>
  );
}
