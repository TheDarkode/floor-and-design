import type { Metadata } from "next";
import { Suspense } from "react";
import { PhotoSimulator } from "@/components/photo-simulator/photo-simulator";
import { fetchSimulatorCatalog } from "@/features/simulator/services/simulatorCatalog.server";

export const metadata: Metadata = {
  title: "Simulateur photo — Floor and Design",
  description:
    "Importez une photo de votre pièce et visualisez nos carreaux de ciment artisanaux en perspective.",
};

async function SimulatorLoader({
  searchParams,
}: {
  searchParams: Promise<{ carreau?: string; color?: string }>;
}) {
  const [{ carreau, color }, products] = await Promise.all([
    searchParams,
    fetchSimulatorCatalog(),
  ]);

  return (
    <PhotoSimulator
      products={products}
      initialProductSlug={carreau}
      initialColor={color}
    />
  );
}

export default function SimulateurPage({
  searchParams,
}: {
  searchParams: Promise<{ carreau?: string; color?: string }>;
}) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-clay">
          Atelier visuel · Sur photo
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl">
          Simulateur dans votre pièce
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink/70">
          Importez une photographie, tracez vos surfaces (sols et murs),
          choisissez vos carreaux et exportez le rendu final en PNG.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="flex h-[520px] items-center justify-center rounded-2xl border border-ink/10 bg-white/40 text-sm text-ink/60">
            Chargement du simulateur…
          </div>
        }
      >
        <SimulatorLoader searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
