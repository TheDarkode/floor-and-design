"use client";

import { useSimulatorStore } from "@/features/simulator/store/simulatorStore";
import type { SimulatorProduct } from "@/features/simulator/types/simulator.types";
import { formatCurrency } from "@/lib/tile-calculator";

function productPreviewStyle(product: SimulatorProduct): string | undefined {
  const svg = product.motifs[0]?.svg ?? product.svg;
  if (svg) {
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }
  const url = product.motifs[0]?.svgUrl ?? product.imageUrl;
  return url ? `url("${url}")` : undefined;
}

export function TileCatalog({ products }: { products: SimulatorProduct[] }) {
  const activeProductSlug = useSimulatorStore((s) => s.activeProductSlug);
  const selectedSurfaceId = useSimulatorStore((s) => s.selectedSurfaceId);
  const surfaces = useSimulatorStore((s) => s.surfaces);
  const setActiveProduct = useSimulatorStore((s) => s.setActiveProduct);

  const selectedSurface = surfaces.find((s) => s.id === selectedSurfaceId);
  const highlightedSlug = selectedSurface?.carreauSlug ?? activeProductSlug;

  return (
    <aside className="flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white/50 p-4">
      <div>
        <h2 className="font-serif text-lg">Catalogue carreaux</h2>
        <p className="text-xs text-ink/60">
          {selectedSurface
            ? `Appliquer à : ${selectedSurface.name}`
            : "Sélectionnez un modèle (vos tracés sont conservés)"}
        </p>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
        {products.map((product) => {
          const isSelected = product.slug === highlightedSlug;
          const bg = productPreviewStyle(product);
          return (
            <button
              key={product.slug}
              type="button"
              onClick={() => setActiveProduct(product)}
              className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition-colors ${
                isSelected
                  ? "border-clay bg-clay/10"
                  : "border-ink/10 bg-white/70 hover:border-clay/60"
              }`}
            >
              <div
                aria-hidden="true"
                className="h-14 w-14 shrink-0 rounded-lg border border-ink/10 bg-sand"
                style={{
                  backgroundImage: bg,
                  backgroundSize: "28px 28px",
                  backgroundRepeat: "repeat",
                }}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif text-base font-medium">
                  {product.title}
                </p>
                <p className="text-xs text-ink/60">
                  {product.widthCm} × {product.heightCm} cm
                </p>
                <p className="text-xs font-medium text-clay">
                  {formatCurrency(product.pricePerM2, product.currency ?? "EUR")} / m²
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
