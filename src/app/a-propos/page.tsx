import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "À propos — Floor and Design",
  description: "L’histoire de Floor and Design, née d’un souvenir à Béjaïa.",
};

export default function AProposPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-serif text-3xl">Notre histoire</h1>
      <div className="mt-6 space-y-4 text-ink/70">
        <p>
          L’histoire de Floor and Design commence bien avant sa création. En 2014,
          quittant l’ancien appartement familial de Béjaïa, j’ai ressenti un
          profond attachement à ce lieu, empreint de souvenirs d’enfance. Ce qui
          m’a le plus manqué, ce furent les carreaux de ciment : ces motifs
          colorés et imparfaits qui avaient vu grandir des générations.
        </p>
        <p>
          Quelques années plus tard, à Paris, en rénovant mon appartement, je me
          suis heurtée à la difficulté de retrouver ces mêmes carreaux, authentiques
          et vibrants. Cette quête du motif perdu a fait naître une idée : et si je
          recréais, en Algérie, ces carreaux qui portent en eux une mémoire, une
          âme, une histoire ?
        </p>
        <p>
          C’est ainsi qu’en 2022, après avoir exercé comme professeure de
          mathématiques en France, le destin m’a ramenée à Béjaïa pour fonder Floor
          and Design : une entreprise sociale et écologique, dédiée à la fabrication
          artisanale de carreaux de ciment.
        </p>
        <p>
          Chaque modèle raconte une histoire. Certains portent le prénom de mes
          anciens élèves, d’autres celui de proches qui ont marqué ma vie. Floor and
          Design, c’est plus qu’une marque : un lien entre tradition et modernité,
          entre terre et esprit, entre l’Algérie et le monde.
        </p>
      </div>
    </main>
  );
}
