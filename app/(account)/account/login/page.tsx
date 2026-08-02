"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setPending(true);

    const result = await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false,
    });

    setPending(false);

    if (result?.error) {
      setError("Invalid email or password.");
      return;
    }

    router.push(searchParams.get("callbackUrl") ?? "/account");
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-3xl">Sign In</h1>
      <p className="mt-2 text-stone">Welcome back to RAIS.</p>

      <form action={handleSubmit} className="mt-8 flex flex-col gap-5">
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
            autoComplete="current-password"
          />
        </div>

        {error && <p className="text-sm text-error">{error}</p>}

        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-stone">
        New to RAIS?{" "}
        <Link href="/account/register" className="link-underline text-ink">
          Create an account
        </Link>
      </p>

      <div className="mt-10 border-t border-line pt-6 text-xs text-stone">
        <p className="mb-1 font-medium uppercase tracking-wide">Demo Accounts</p>
        <p>Admin — admin@rais.com / raisadmin</p>
        <p>Customer — customer@rais.com / raiscustomer</p>
      </div>
    </div>
  );
}
