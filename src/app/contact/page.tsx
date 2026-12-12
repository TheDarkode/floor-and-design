import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact — Floor and Design",
  description: "Contactez l'atelier Floor and Design à Béjaïa.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-serif text-3xl">Contact</h1>
      <p className="mt-4 text-ink/70">
        Une question sur un motif, une frise ou un projet sur mesure ? Le
        formulaire de contact arrivera avec la section devis.
      </p>
      <p className="mt-2 text-ink/70">Atelier : Béjaïa, Algérie.</p>
    </main>
  );
}
