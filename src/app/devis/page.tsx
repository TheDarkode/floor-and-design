import type { Metadata } from "next";
import { DevisClient } from "@/components/devis/devis-client";

export const metadata: Metadata = {
  title: "Devis — Floor and Design",
  description: "Demandez un devis pour vos carreaux de ciment au m².",
};

export default function DevisPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h1 className="font-serif text-3xl sm:text-4xl">Demande de devis</h1>
      <p className="mt-2 max-w-2xl text-ink/70">
        Sélectionnez vos carreaux au m², ajustez les quantités, puis complétez
        vos coordonnées.
      </p>
      <div className="mt-8">
        <DevisClient />
      </div>
    </main>
  );
}
