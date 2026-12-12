import type { Metadata } from "next";
import Link from "next/link";
import { carreaux } from "@/lib/carreaux";
import { TilePreview } from "@/components/tile-preview";

export const metadata: Metadata = {
  title: "Catalogue — Floor and Design",
  description: "Carreaux de ciment artisanaux et frises, faits main en Algérie.",
};

export default function CataloguePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h1 className="font-serif text-3xl sm:text-4xl">Catalogue</h1>
      <p className="mt-2 text-ink/70">Carreaux et frises faits main, au m².</p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {carreaux.map((c) => (
          <Link
            key={c.slug}
            href={`/carreaux/${c.slug}`}
            className="group overflow-hidden rounded-2xl border border-ink/10 bg-white/40 transition-colors hover:border-clay"
          >
            <TilePreview carreau={c} size={80} className="aspect-square w-full" />
            <div className="p-4">
              <h2 className="font-serif text-xl">{c.title}</h2>
              <p className="mt-1 text-sm text-ink/60">
                {c.pricePerM2.toLocaleString("fr-FR")} DZD / m²
              </p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
