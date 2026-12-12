"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-store";

export function CartFab() {
  const count = useCart((s) => s.items.length);

  if (count === 0) return null;

  return (
    <Link
      href="/devis"
      className="fixed bottom-5 right-5 z-50 rounded-full bg-clay px-5 py-3 text-sm font-medium text-cream shadow-lg transition-colors hover:bg-clay/90"
    >
      Devis ({count})
    </Link>
  );
}
