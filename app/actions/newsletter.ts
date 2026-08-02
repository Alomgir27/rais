"use server";

import { z } from "zod";
import { prisma } from "@/lib/db";

const emailSchema = z.string().email();

export type NewsletterResult =
  | { ok: true; message: string }
  | { ok: false; error: string };

export async function subscribeAction(
  _prevState: NewsletterResult | undefined,
  formData: FormData,
): Promise<NewsletterResult> {
  const email = String(formData.get("email") ?? "").trim();
  const parsed = emailSchema.safeParse(email);

  if (!parsed.success) {
    return { ok: false, error: "Enter a valid email address." };
  }

  try {
    await prisma.newsletterSubscriber.upsert({
      where: { email: parsed.data },
      create: { email: parsed.data },
      update: {},
    });
    return { ok: true, message: "You're on the list. Welcome to RAIS." };
  } catch (error) {
    console.error("[actions/newsletter] subscribe failed", error);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}
