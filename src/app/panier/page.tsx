import type { Metadata } from "next";
import { CartPageClient } from "@/components/cart/cart-page-client";

export const metadata: Metadata = {
  title: "Mon panier — Floor and Design",
  description: "Consultez et ajustez votre sélection de carreaux de ciment.",
};

export default function PanierPage() {
  return (
    <main className="bg-white font-serif text-[#4a4a4a]">
      <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-8">
        <h1 className="mb-8 font-[family-name:var(--font-display)] text-3xl uppercase tracking-[0.08em] text-black">
          Mon panier
        </h1>
        <CartPageClient />
      </div>
    </main>
  );
}
