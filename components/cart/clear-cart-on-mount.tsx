"use client";

import { useEffect } from "react";
import { useCartStore } from "@/store/cart";

/** Clears the local cart once a checkout completes successfully. */
export function ClearCartOnMount() {
  useEffect(() => {
    useCartStore.getState().clear();
  }, []);

  return null;
}
