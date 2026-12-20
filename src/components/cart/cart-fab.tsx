"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-store";

export function CartFab() {
  const count = useCart((s) => s.items.length);

  if (count === 0) return null;

  return (
    <Link
      href="/panier"
      className="fixed bottom-5 right-5 z-40 rounded-full bg-[#4f4f4c] px-5 py-3 text-sm font-medium text-white shadow-lg transition-colors hover:bg-black"
    >
      Panier ({count})
    </Link>
  );
}
