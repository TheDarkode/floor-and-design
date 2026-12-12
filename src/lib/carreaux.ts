export type Motif = {
  id: string;
  name: string;
  svg: string;
  defaultColor: string;
  palette: string[];
};

export type Carreau = {
  slug: string;
  title: string;
  story: string;
  widthCm: number;
  heightCm: number;
  pricePerM2: number;
  svg: string;
  motifs: Motif[];
};

const bayaSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect width="100" height="100" fill="#1f6f6b"/><polygon points="50,10 60,40 90,50 60,60 50,90 40,60 10,50 40,40" fill="#e8dcc8"/><polygon points="50,26 55,45 74,50 55,55 50,74 45,55 26,50 45,45" fill="#c15f3c"/><rect x="0" y="0" width="100" height="8" fill="#e8dcc8"/><rect x="0" y="92" width="100" height="8" fill="#e8dcc8"/></svg>`;

const yasmineSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect width="100" height="100" fill="#e8dcc8"/><circle cx="50" cy="50" r="26" fill="#1f6f6b"/><circle cx="50" cy="50" r="14" fill="#c15f3c"/><g fill="#e8dcc8"><circle cx="50" cy="12" r="6"/><circle cx="50" cy="88" r="6"/><circle cx="12" cy="50" r="6"/><circle cx="88" cy="50" r="6"/></g><rect x="0" y="0" width="100" height="6" fill="#1f6f6b"/><rect x="0" y="94" width="100" height="6" fill="#1f6f6b"/></svg>`;

const nourSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect width="100" height="100" fill="#1e1b16"/><polygon points="50,0 100,50 50,100 0,50" fill="#c15f3c"/><polygon points="50,15 85,50 50,85 15,50" fill="#e8dcc8"/><polygon points="50,32 68,50 50,68 32,50" fill="#1f6f6b"/><polygon points="50,42 58,50 50,58 42,50" fill="#e8dcc8"/></svg>`;

export const carreaux: Carreau[] = [
  {
    slug: "baya",
    title: "Baya",
    story:
      "Hommage à ma grand-mère, femme lumineuse qui m'a appris à rire, à danser et à m'épanouir.",
    widthCm: 20,
    heightCm: 20,
    pricePerM2: 9500,
    svg: bayaSvg,
    motifs: [
      {
        id: "etoile",
        name: "Étoile",
        svg: bayaSvg,
        defaultColor: "#1f6f6b",
        palette: ["#1f6f6b", "#2f8f86", "#e8dcc8", "#c15f3c"],
      },
      {
        id: "coeur",
        name: "Cœur",
        svg: bayaSvg,
        defaultColor: "#c15f3c",
        palette: ["#c15f3c", "#a84a2c", "#e8dcc8", "#1e1b16"],
      },
    ],
  },
  {
    slug: "yasmine",
    title: "Yasmine",
    story:
      "Un motif floral dédié aux élèves qui ont marqué mon parcours d'enseignante.",
    widthCm: 20,
    heightCm: 20,
    pricePerM2: 11000,
    svg: yasmineSvg,
    motifs: [
      {
        id: "fleur",
        name: "Fleur",
        svg: yasmineSvg,
        defaultColor: "#1f6f6b",
        palette: ["#1f6f6b", "#3e6b57", "#e8dcc8", "#c15f3c"],
      },
    ],
  },
  {
    slug: "nour",
    title: "Nour",
    story:
      "Lumière et géométrie, inspiré des zelliges andalous qui ont traversé la Méditerranée.",
    widthCm: 20,
    heightCm: 20,
    pricePerM2: 8700,
    svg: nourSvg,
    motifs: [
      {
        id: "losange",
        name: "Losange",
        svg: nourSvg,
        defaultColor: "#c15f3c",
        palette: ["#c15f3c", "#1e1b16", "#e8dcc8", "#1f6f6b"],
      },
    ],
  },
];

export function getCarreau(slug: string): Carreau | undefined {
  return carreaux.find((c) => c.slug === slug);
}

export function svgDataUrl(svg: string): string {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
