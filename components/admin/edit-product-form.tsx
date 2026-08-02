"use client";

import { useActionState } from "react";
import { updateProductAction } from "@/app/actions/admin";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type FormState = { ok: true } | { ok: false; error: string } | undefined;

export function EditProductForm({
  productId,
  name,
  price,
  published,
}: {
  productId: string;
  name: string;
  price: number;
  published: boolean;
}) {
  async function submitAction(
    _prevState: FormState,
    formData: FormData,
  ): Promise<FormState> {
    return updateProductAction(productId, formData);
  }

  const [state, formAction, pending] = useActionState(submitAction, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4 border border-line p-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" defaultValue={name} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="price">Price (BDT)</Label>
        <Input
          id="price"
          name="price"
          type="number"
          step="0.01"
          min="0"
          defaultValue={(price / 100).toFixed(2)}
          required
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" defaultChecked={published} />
        Published
      </label>

      {state?.ok === false && <p className="text-sm text-error">{state.error}</p>}
      {state?.ok === true && <p className="text-sm text-ink-soft">Saved.</p>}

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
