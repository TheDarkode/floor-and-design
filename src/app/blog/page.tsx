import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Journal — Floor and Design",
  description: "Histoires, motifs et coulisses de l’atelier Floor and Design.",
};

export default function BlogPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-serif text-3xl">Journal</h1>
      <p className="mt-4 text-ink/70">
        Les articles du blog arriveront bientôt : histoires des motifs, coulisses
        de l’atelier et savoir-faire artisanal.
      </p>
    </main>
  );
}
