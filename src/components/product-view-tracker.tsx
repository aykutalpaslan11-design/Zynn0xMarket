"use client";

import { useEffect } from "react";

export function ProductViewTracker({ productId }: { productId: string }) {
  useEffect(() => { void fetch("/api/product-views", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ productId }) }); }, [productId]);
  return null;
}
