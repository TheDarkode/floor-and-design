import Link from "next/link";
import { carreaux } from "@/lib/carreaux";
import { TilePreview } from "@/components/tile-preview";

export default function Home() {
  return (
    <main>
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-12 sm:px-6 sm:pt-24">
        <p className="text-sm uppercase tracking-[0.2em] text-clay">
          Artisanat · Béjaïa, Algérie
        </p>
        <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">
          Des carreaux de ciment qui portent une mémoire.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-ink/70">
          Floor and Design recrée, en Algérie, des carreaux de ciment artisanaux —
          un lien entre tradition et modernité, terre et esprit. Chaque modèle
          raconte une histoire.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/catalogue"
            className="rounded-full bg-clay px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-clay/90"
          >
            Découvrir le catalogue
          </Link>
          <Link
            href="/devis"
            className="rounded-full border border-ink/15 px-6 py-3 text-sm font-medium transition-colors hover:border-clay hover:text-clay"
          >
            Demander un devis
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <h2 className="font-serif text-2xl">Quelques modèles</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {carreaux.map((c) => (
            <Link
              key={c.slug}
              href={`/carreaux/${c.slug}`}
              className="group overflow-hidden rounded-2xl border border-ink/10 bg-white/40 transition-colors hover:border-clay"
            >
              <TilePreview carreau={c} size={80} className="aspect-square w-full" />
              <div className="p-4">
                <h3 className="font-serif text-xl">{c.title}</h3>
                <p className="mt-1 text-sm text-ink/60">
                  {c.pricePerM2.toLocaleString("fr-FR")} DZD / m²
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
