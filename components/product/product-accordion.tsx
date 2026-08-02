"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export function ProductAccordion({
  items,
}: {
  items: { title: string; content: string }[];
}) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <div key={item.title}>
            <button
              onClick={() => setOpen(isOpen ? null : index)}
              className="flex w-full items-center justify-between py-4 text-left text-sm font-medium uppercase tracking-wide"
            >
              {item.title}
              <ChevronDown
                className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            {isOpen && (
              <p className="pb-4 text-sm leading-relaxed text-ink-soft">
                {item.content}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
