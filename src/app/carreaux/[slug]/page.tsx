import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { carreaux, getCarreau } from "@/lib/carreaux";
import { Simulator } from "@/components/simulator/simulator";
import { AddToCart } from "@/components/devis/add-to-cart";

export function generateStaticParams() {
  return carreaux.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const c = getCarreau(slug);
  if (!c) return { title: "Carreau introuvable — Floor and Design" };
  return { title: `${c.title} — Floor and Design`, description: c.story };
}

export default async function CarreauPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = getCarreau(slug);
  if (!c) notFound();

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <Link href="/catalogue" className="text-sm text-ink/60 hover:text-clay">
        ← Catalogue
      </Link>

      <div className="mt-6">
        <Simulator carreau={c} />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h1 className="font-serif text-4xl">{c.title}</h1>
          <p className="mt-4 text-ink/70">{c.story}</p>
        </div>

        <div>
          <p className="text-2xl font-medium">
            {c.pricePerM2.toLocaleString("fr-FR")}{" "}
            <span className="text-base text-ink/60">DZD / m²</span>
          </p>
          <p className="mt-2 text-sm text-ink/60">
            Dimensions : {c.widthCm} × {c.heightCm} cm
          </p>
          <AddToCart
            id={`carreau:${c.slug}`}
            kind="carreau"
            title={c.title}
            href={`/carreaux/${c.slug}`}
            pricePerUnit={c.pricePerM2}
            unit="m2"
          />
        </div>
      </div>
    </main>
  );
}
