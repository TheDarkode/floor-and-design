import { carreaux as legacyCarreaux } from "./carreaux";
import type { CurrencyCode } from "./tile-calculator";

export type ProductSpecs = {
  presentation: string;
  characteristics: Record<string, string>;
  dimensionsWeight: Record<string, string>;
  installationTips: string[];
  maintenanceTips: string[];
};

export type ProductImage = {
  url: string;
  alt: string;
};

export type ProductMotif = {
  id: string;
  name: string;
  svg?: string;
  svgUrl?: string;
  defaultColor: string;
  palette: string[];
};

export type ProductDetail = {
  id?: string;
  slug: string;
  sku: string;
  title: string;
  story: string;
  categoryName: string;
  categorySlug: string;
  widthCm: number;
  heightCm: number;
  thicknessMm: number;
  pricePerM2: number;
  currency: CurrencyCode;
  pricePerBox: number;
  surfacePerBoxM2: number;
  tilesPerBox: number;
  weightPerBoxKg: number;
  stockStatus: "in_stock" | "on_order" | "out_of_stock";
  stockLabel: string;
  deliveryDelay: string;
  patternZones: string[];
  svg: string;
  images: ProductImage[];
  motifs: ProductMotif[];
  specs: ProductSpecs;
};

const kubrikSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect width="100" height="100" fill="#f5f4f0"/><polygon points="50,6 92,30 50,54 8,30" fill="#f5f4f0" stroke="#e2dfd8" stroke-width="0.6"/><polygon points="8,30 50,54 50,94 8,70" fill="#c15f3c"/><polygon points="92,30 50,54 50,94 92,70" fill="#8e9f99"/></svg>`;

const defaultDeliveryDelay =
  "Les délais de livraisons peuvent varier selon le pays de destination, entre 6 et 9 semaines";

export const fallbackProducts: ProductDetail[] = [
  {
    slug: "kubrik",
    sku: "FD-KUB-2020",
    title: "kubrik",
    story:
      "Motif géométrique en cubes 3D inspiré de l'illusion optique, pressé à la main avec des pigments minéraux.",
    categoryName: "Carré",
    categorySlug: "carre",
    widthCm: 20,
    heightCm: 20,
    thicknessMm: 16,
    pricePerM2: 50,
    currency: "EUR",
    pricePerBox: 24,
    surfacePerBoxM2: 0.48,
    tilesPerBox: 12,
    weightPerBoxKg: 18.5,
    stockStatus: "in_stock",
    stockLabel: "Les stocks disponibles immédiatement",
    deliveryDelay: defaultDeliveryDelay,
    patternZones: ["Pattern 1", "Pattern 2", "Pattern 3"],
    svg: kubrikSvg,
    images: [],
    motifs: [
      {
        id: "pattern-1",
        name: "Pattern 1",
        svg: kubrikSvg,
        defaultColor: "#c15f3c",
        palette: ["#c15f3c", "#8e9f99", "#f5f4f0", "#4a4a4a"],
      },
      {
        id: "pattern-2",
        name: "Pattern 2",
        svg: kubrikSvg,
        defaultColor: "#8e9f99",
        palette: ["#8e9f99", "#c15f3c", "#2d4c63", "#d6cec2"],
      },
      {
        id: "pattern-3",
        name: "Pattern 3",
        svg: kubrikSvg,
        defaultColor: "#f5f4f0",
        palette: ["#f5f4f0", "#e8dcc8", "#d6cec2", "#1e1b16"],
      },
    ],
    specs: {
      presentation:
        "Le carreau de ciment kubrik associe géométrie architecturale et fabrication artisanale traditionnelle à la presse hydraulique. Idéal en salle de bain, cuisine, entrée ou mur d'accent.",
      characteristics: {
        Matériau: "Ciment teinté dans la masse et poudre de marbre",
        Finition: "Mat velouté",
        Usage: "Sol et mur intérieur (pièces sèches et humides)",
        Fabrication: "Fait main à la presse hydraulique",
      },
      dimensionsWeight: {
        Format: "20 × 20 cm",
        Épaisseur: "16 mm",
        "Pièces par boîte": "12 carreaux",
        "Surface par boîte": "0,48 m²",
        "Poids par boîte": "18,5 kg",
      },
      installationTips: [
        "Poser sur chape ou support parfaitement plan, propre et sec avec un double encollage (colle flex C2S1).",
        "Prévoir un joint fin de 2 mm maximum et nettoyer immédiatement tout surplus de mortier-joint.",
        "Mélanger les carreaux de plusieurs boîtes lors de la pose pour harmoniser les nuances artisanales.",
      ],
      maintenanceTips: [
        "Appliquer un traitement hydrofuge et oléofuge bouche-pores après séchage complet et avant la mise en service.",
        "Nettoyer au quotidien avec un savon neutre (savon noir ou savon de Marseille dilué).",
        "Ne jamais utiliser de produits acides, anticalcaires, javel ou détergents abrasifs.",
      ],
    },
  },
  ...legacyCarreaux.map((c, idx) => {
    const m2Price = idx === 1 ? 54 : idx === 2 ? 48 : 50;
    const boxPrice = Math.round(m2Price * 0.48 * 100) / 100;
    return {
      slug: c.slug,
      sku: `FD-${c.slug.slice(0, 3).toUpperCase()}-2020`,
      title: c.title,
      story: c.story,
      categoryName: "Carré",
      categorySlug: "carre",
      widthCm: c.widthCm,
      heightCm: c.heightCm,
      thicknessMm: 16,
      pricePerM2: m2Price,
      currency: "EUR" as const,
      pricePerBox: boxPrice,
      surfacePerBoxM2: 0.48,
      tilesPerBox: 12,
      weightPerBoxKg: 18.5,
      stockStatus: "in_stock" as const,
      stockLabel: "Les stocks disponibles immédiatement",
      deliveryDelay: defaultDeliveryDelay,
      patternZones: ["Pattern 1", "Pattern 2", "Pattern 3"],
      svg: c.svg,
      images: [],
      motifs: c.motifs.map((m) => ({
        id: m.id,
        name: m.name,
        svg: m.svg,
        defaultColor: m.defaultColor,
        palette: m.palette,
      })),
      specs: {
        presentation: c.story,
        characteristics: {
          Matériau: "Ciment teinté dans la masse et poudre de marbre",
          Finition: "Mat velouté",
          Usage: "Sol et mur intérieur",
          Fabrication: "Fait main à la presse hydraulique",
        },
        dimensionsWeight: {
          Format: `${c.widthCm} × ${c.heightCm} cm`,
          Épaisseur: "16 mm",
          "Pièces par boîte": "12 carreaux",
          "Surface par boîte": "0,48 m²",
          "Poids par boîte": "18,5 kg",
        },
        installationTips: [
          "Poser par double encollage avec une colle flex C2S1 adaptée aux carreaux de ciment.",
          "Laisser un joint fin de 2 mm maximum et mélanger plusieurs boîtes à la pose.",
        ],
        maintenanceTips: [
          "Appliquer un hydrofuge bouche-pores après séchage complet avant la mise en service.",
          "Entretenir avec un savon doux au pH neutre, sans produit acide.",
        ],
      },
    };
  }),
];

export function getFallbackProductBySlug(slug: string): ProductDetail | undefined {
  return fallbackProducts.find((p) => p.slug === slug);
}
