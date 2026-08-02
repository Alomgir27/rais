"use client";

import { useActionState } from "react";
import { createProductAction } from "@/app/actions/admin";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/admin/image-upload";

type Category = { id: string; name: string };

type FormState =
  | { ok: true; data?: { id: string } }
  | { ok: false; error: string }
  | undefined;

async function submitAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  return createProductAction(formData);
}

export function CreateProductForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState(submitAction, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4 border border-line p-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="slug">Slug</Label>
        <Input id="slug" name="slug" required placeholder="studio-oxford-shirt" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="price">Price (BDT)</Label>
        <Input id="price" name="price" type="number" step="0.01" min="0" required />
      </div>
      <ImageUpload />
      <div className="flex flex-col gap-2">
        <Label htmlFor="categoryId">Category</Label>
        <select
          id="categoryId"
          name="categoryId"
          required
          className="h-12 border border-line bg-paper px-4 text-sm"
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          name="description"
          rows={3}
          className="border border-line bg-paper px-4 py-2 text-sm"
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" defaultChecked />
        Published
      </label>

      {state?.ok === false && <p className="text-sm text-error">{state.error}</p>}
      {state?.ok === true && (
        <p className="text-sm text-ink-soft">
          Product created. Find it in the table and edit its variants.
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? "Creating..." : "Create Product"}
      </Button>
    </form>
  );
}
