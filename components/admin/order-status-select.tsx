"use client";

import { useState, useTransition } from "react";
import { updateOrderStatusAction } from "@/app/actions/admin";

const statuses = ["PENDING", "PAID", "FULFILLED", "CANCELLED", "REFUNDED"] as const;

export function OrderStatusSelect({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const [value, setValue] = useState(status);
  const [pending, startTransition] = useTransition();

  function handleChange(next: string) {
    setValue(next);
    startTransition(async () => {
      await updateOrderStatusAction(
        orderId,
        next as (typeof statuses)[number],
      );
    });
  }

  return (
    <select
      value={value}
      disabled={pending}
      onChange={(e) => handleChange(e.target.value)}
      className="h-9 border border-line bg-paper px-2 text-xs uppercase tracking-wide"
    >
      {statuses.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
