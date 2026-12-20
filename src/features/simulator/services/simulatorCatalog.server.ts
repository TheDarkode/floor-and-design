import { fetchCatalogProducts } from "@/lib/catalog.server";
import type { SimulatorProduct } from "../types/simulator.types";

/**
 * Load published tile products for the photo simulator directly from the
 * shared catalog layer (`fetchCatalogProducts`), avoiding duplicate Supabase
 * queries and ensuring `kubrik` + all catalog items stay in sync.
 */
export async function fetchSimulatorCatalog(): Promise<SimulatorProduct[]> {
  const products = await fetchCatalogProducts();

  return products.map((p) => ({
    slug: p.slug,
    title: p.title,
    story: p.story,
    widthCm: p.widthCm,
    heightCm: p.heightCm,
    pricePerM2: p.pricePerM2,
    currency: p.currency,
    svg: p.svg,
    imageUrl: p.images[0]?.url,
    motifs: p.motifs.map((m) => ({
      id: m.id,
      name: m.name,
      svg: m.svg,
      svgUrl: m.svgUrl,
      defaultColor: m.defaultColor,
      palette: m.palette,
    })),
  }));
}
