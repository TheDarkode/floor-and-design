import { createClient } from "@/lib/supabase/server";
import {
  fallbackProducts,
  getFallbackProductBySlug,
  type ProductDetail,
  type ProductSpecs,
} from "./catalog";
import type { CurrencyCode } from "./tile-calculator";

type DbCategoryRel = { name: string; slug: string } | { name: string; slug: string }[] | null;

type DbProductRow = {
  id: string;
  slug: string;
  sku?: string | null;
  title: string;
  story: string | null;
  width_cm: number | null;
  height_cm: number | null;
  thickness_mm?: number | null;
  price_per_m2: number;
  currency?: string | null;
  price_per_box?: number | null;
  surface_per_box_m2?: number | null;
  tiles_per_box?: number | null;
  weight_per_box_kg?: number | null;
  stock_status?: string | null;
  stock_label?: string | null;
  delivery_delay?: string | null;
  pattern_zones?: unknown;
  specs?: unknown;
  categories?: DbCategoryRel;
  carreau_motifs?: Array<{
    id: string;
    name: string;
    svg_url: string | null;
    default_color: string | null;
    palette: unknown;
    sort: number;
  }> | null;
  carreau_images?: Array<{
    url: string;
    alt: string | null;
    sort: number;
  }> | null;
};

function parseSpecs(raw: unknown, fallback: ProductSpecs): ProductSpecs {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return fallback;
  const obj = raw as Record<string, unknown>;
  return {
    presentation:
      typeof obj.presentation === "string" && obj.presentation.trim()
        ? obj.presentation
        : fallback.presentation,
    characteristics:
      obj.characteristics &&
      typeof obj.characteristics === "object" &&
      !Array.isArray(obj.characteristics)
        ? (obj.characteristics as Record<string, string>)
        : fallback.characteristics,
    dimensionsWeight:
      obj.dimensionsWeight &&
      typeof obj.dimensionsWeight === "object" &&
      !Array.isArray(obj.dimensionsWeight)
        ? (obj.dimensionsWeight as Record<string, string>)
        : fallback.dimensionsWeight,
    installationTips: Array.isArray(obj.installationTips)
      ? obj.installationTips.filter((t): t is string => typeof t === "string")
      : fallback.installationTips,
    maintenanceTips: Array.isArray(obj.maintenanceTips)
      ? obj.maintenanceTips.filter((t): t is string => typeof t === "string")
      : fallback.maintenanceTips,
  };
}

function mapDbRowToProduct(row: DbProductRow): ProductDetail {
  const fallback = getFallbackProductBySlug(row.slug) ?? fallbackProducts[0];
  const cat = Array.isArray(row.categories) ? row.categories[0] : row.categories;

  const sortedImages = [...(row.carreau_images ?? [])]
    .sort((a, b) => a.sort - b.sort)
    .map((img) => ({
      url: img.url,
      alt: img.alt || row.title,
    }));

  const sortedMotifs = [...(row.carreau_motifs ?? [])].sort(
    (a, b) => a.sort - b.sort,
  );

  const surfacePerBoxM2 =
    Number(row.surface_per_box_m2) > 0
      ? Number(row.surface_per_box_m2)
      : fallback.surfacePerBoxM2;
  const pricePerM2 =
    Number(row.price_per_m2) > 0 ? Number(row.price_per_m2) : fallback.pricePerM2;
  const pricePerBox =
    Number(row.price_per_box) > 0
      ? Number(row.price_per_box)
      : Math.round(pricePerM2 * surfacePerBoxM2 * 100) / 100;

  const currency: CurrencyCode = row.currency === "DZD" ? "DZD" : "EUR";
  const stockStatus =
    row.stock_status === "on_order" || row.stock_status === "out_of_stock"
      ? row.stock_status
      : "in_stock";

  const patternZones =
    Array.isArray(row.pattern_zones) && row.pattern_zones.length > 0
      ? row.pattern_zones.filter((z): z is string => typeof z === "string")
      : fallback.patternZones;

  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku || fallback.sku,
    title: row.title,
    story: row.story || fallback.story,
    categoryName: cat?.name || fallback.categoryName,
    categorySlug: cat?.slug || fallback.categorySlug,
    widthCm: Number(row.width_cm) || fallback.widthCm,
    heightCm: Number(row.height_cm) || fallback.heightCm,
    thicknessMm: Number(row.thickness_mm) || fallback.thicknessMm,
    pricePerM2,
    currency,
    pricePerBox,
    surfacePerBoxM2,
    tilesPerBox: Number(row.tiles_per_box) || fallback.tilesPerBox,
    weightPerBoxKg: Number(row.weight_per_box_kg) || fallback.weightPerBoxKg,
    stockStatus,
    stockLabel: row.stock_label || fallback.stockLabel,
    deliveryDelay: row.delivery_delay || fallback.deliveryDelay,
    patternZones,
    svg: fallback.svg,
    images: sortedImages,
    motifs:
      sortedMotifs.length > 0
        ? sortedMotifs.map((m, idx) => ({
            id: m.id,
            name: m.name,
            svgUrl: m.svg_url ?? undefined,
            svg: m.svg_url
              ? undefined
              : (fallback.motifs[idx]?.svg ?? fallback.svg),
            defaultColor:
              m.default_color ??
              fallback.motifs[idx]?.defaultColor ??
              "#c15f3c",
            palette: Array.isArray(m.palette)
              ? m.palette.filter((p): p is string => typeof p === "string")
              : (fallback.motifs[idx]?.palette ?? ["#c15f3c", "#8e9f99", "#f5f4f0"]),
          }))
        : fallback.motifs,
    specs: parseSpecs(row.specs, fallback.specs),
  };
}

/**
 * Fetch all published products from Supabase, falling back seamlessly to
 * `fallbackProducts` if Supabase is not configured or migration 0003 hasn't
 * been applied yet.
 */
export async function fetchCatalogProducts(): Promise<ProductDetail[]> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return fallbackProducts;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("carreaux")
      .select(
        "id, slug, sku, title, story, width_cm, height_cm, thickness_mm, price_per_m2, currency, price_per_box, surface_per_box_m2, tiles_per_box, weight_per_box_kg, stock_status, stock_label, delivery_delay, pattern_zones, specs, categories(name, slug), carreau_motifs(id, name, svg_url, default_color, palette, sort), carreau_images(url, alt, sort)",
      )
      .eq("published", true)
      .order("featured", { ascending: false })
      .order("title", { ascending: true });

    if (error || !data || data.length === 0) {
      return fallbackProducts;
    }

    return (data as DbProductRow[]).map(mapDbRowToProduct);
  } catch {
    return fallbackProducts;
  }
}

export async function fetchProductBySlug(
  slug: string,
): Promise<ProductDetail | null> {
  const all = await fetchCatalogProducts();
  return all.find((p) => p.slug === slug) ?? getFallbackProductBySlug(slug) ?? null;
}

export async function fetchRelatedProducts(
  currentSlug: string,
  limit = 4,
): Promise<ProductDetail[]> {
  const all = await fetchCatalogProducts();
  return all.filter((p) => p.slug !== currentSlug).slice(0, limit);
}
