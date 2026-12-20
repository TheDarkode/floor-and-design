import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { fetchCatalogProducts } from "@/lib/catalog.server";
import { formatCurrency } from "@/lib/tile-calculator";

export const metadata: Metadata = {
  title: "Catalogue — Floor and Design",
  description: "Carreaux de ciment artisanaux et frises, faits main.",
};

async function CatalogueGrid() {
  const products = await fetchCatalogProducts();

  return (
    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((c) => (
        <Link
          key={c.slug}
          href={`/carreaux/${c.slug}`}
          className="group overflow-hidden rounded-2xl border border-ink/10 bg-white/60 transition-colors hover:border-clay"
        >
          <div
            role="img"
            aria-label={`Motif ${c.title}`}
            className="aspect-square w-full"
            style={{
              backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(c.svg)}")`,
              backgroundSize: "80px 80px",
              backgroundRepeat: "repeat",
            }}
          />
          <div className="p-4">
            <h2 className="font-serif text-xl">{c.title}</h2>
            <p className="mt-1 text-sm text-ink/60">
              {formatCurrency(c.pricePerM2, c.currency)} / m² ·{" "}
              {formatCurrency(c.pricePerBox, c.currency)} / boîte
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function CataloguePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h1 className="font-serif text-3xl sm:text-4xl">Catalogue</h1>
      <p className="mt-2 text-ink/70">Carreaux et frises faits main, au m².</p>

      <Suspense
        fallback={
          <div className="mt-10 text-sm text-ink/60">
            Chargement du catalogue…
          </div>
        }
      >
        <CatalogueGrid />
      </Suspense>
    </main>
  );
}
