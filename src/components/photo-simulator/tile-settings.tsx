"use client";

import { useState } from "react";
import { useSimulatorStore } from "@/features/simulator/store/simulatorStore";
import type { SimulatorProduct } from "@/features/simulator/types/simulator.types";
import { useCart } from "@/lib/cart-store";
import { formatCurrency } from "@/lib/tile-calculator";
import { SurfaceSelector } from "./surface-selector";

const GROUT_PRESETS = [
  { label: "Sable", color: "#d6cec2" },
  { label: "Blanc cassé", color: "#f3efe7" },
  { label: "Gris ciment", color: "#8c8982" },
  { label: "Anthracite", color: "#2b2824" },
];

export function TileSettings({ products }: { products: SimulatorProduct[] }) {
  const surfaces = useSimulatorStore((s) => s.surfaces);
  const selectedSurfaceId = useSimulatorStore((s) => s.selectedSurfaceId);
  const updateSurfaceTileConfig = useSimulatorStore(
    (s) => s.updateSurfaceTileConfig,
  );
  const resetSurfacePerspective = useSimulatorStore(
    (s) => s.resetSurfacePerspective,
  );
  const addToCart = useCart((s) => s.add);
  const [addedSlug, setAddedSlug] = useState<string | null>(null);

  const selectedSurface = surfaces.find((s) => s.id === selectedSurfaceId);
  const product = selectedSurface
    ? (products.find((p) => p.slug === selectedSurface.carreauSlug) ??
      products[0])
    : undefined;
  const palette = product
    ? Array.from(new Set(product.motifs.flatMap((m) => m.palette)))
    : [];

  return (
    <aside className="flex flex-col gap-5 rounded-2xl border border-ink/10 bg-white/50 p-4">
      <SurfaceSelector products={products} />

      {!selectedSurface ? (
        <div className="rounded-xl border border-ink/10 bg-cream/60 p-3 text-xs leading-relaxed text-ink/65">
          Sélectionnez une surface sur la photo ou dans la liste ci-dessus pour
          régler les dimensions des carreaux, l’orientation et la largeur des
          joints.
        </div>
      ) : (
        <div className="space-y-4 border-t border-ink/10 pt-4">
          {product && (
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs uppercase tracking-wider text-ink/50">
                  Carreau appliqué
                </p>
                <p className="font-serif text-lg">{product.title}</p>
                <p className="text-xs text-ink/60">
                  {formatCurrency(product.pricePerM2, product.currency ?? "EUR")} / m²
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  addToCart(
                    {
                      id: `carreau:${product.slug}`,
                      kind: "carreau",
                      title: product.title,
                      href: `/carreaux/${product.slug}`,
                      pricePerUnit: product.pricePerM2,
                      unit: "m2",
                      currency: product.currency,
                    },
                    1,
                  );
                  setAddedSlug(product.slug);
                  window.setTimeout(() => setAddedSlug(null), 1600);
                }}
                className="rounded-full bg-clay px-3 py-1.5 text-xs font-medium text-cream hover:bg-clay/90"
              >
                {addedSlug === product.slug ? "Ajouté ✓" : "+ Devis"}
              </button>
            </div>
          )}

          {palette.length > 0 && (
            <div>
              <p className="text-xs font-medium text-ink/80">Couleur dominante</p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {palette.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() =>
                      updateSurfaceTileConfig(
                        selectedSurface.id,
                        { motifColor: color },
                        true,
                      )
                    }
                    aria-label={`Couleur ${color}`}
                    className={`h-7 w-7 rounded-full border transition-transform ${
                      selectedSurface.tileConfig.motifColor === color
                        ? "scale-110 border-ink"
                        : "border-ink/15 hover:scale-105"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <label className="text-xs">
              <span className="text-ink/70">Largeur (cm)</span>
              <input
                type="number"
                min={5}
                max={120}
                value={selectedSurface.tileConfig.tileWidthCm}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isNaN(v) && v >= 5) {
                    updateSurfaceTileConfig(selectedSurface.id, {
                      tileWidthCm: v,
                    });
                  }
                }}
                className="mt-1 w-full rounded-lg border border-ink/15 bg-white px-2.5 py-1.5 text-sm"
              />
            </label>
            <label className="text-xs">
              <span className="text-ink/70">Hauteur (cm)</span>
              <input
                type="number"
                min={5}
                max={120}
                value={selectedSurface.tileConfig.tileHeightCm}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isNaN(v) && v >= 5) {
                    updateSurfaceTileConfig(selectedSurface.id, {
                      tileHeightCm: v,
                    });
                  }
                }}
                className="mt-1 w-full rounded-lg border border-ink/15 bg-white px-2.5 py-1.5 text-sm"
              />
            </label>
          </div>

          <label className="block text-xs">
            <div className="flex justify-between text-ink/70">
              <span>Échelle du motif</span>
              <span>{selectedSurface.tileConfig.scale.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.5}
              step={0.05}
              value={selectedSurface.tileConfig.scale}
              onChange={(e) =>
                updateSurfaceTileConfig(selectedSurface.id, {
                  scale: Number(e.target.value),
                })
              }
              className="mt-1 w-full accent-clay"
            />
          </label>

          <div>
            <div className="flex justify-between text-xs text-ink/70">
              <span>Orientation</span>
              <span>{selectedSurface.tileConfig.rotationDeg}°</span>
            </div>
            <input
              type="range"
              min={-180}
              max={180}
              step={5}
              value={selectedSurface.tileConfig.rotationDeg}
              onChange={(e) =>
                updateSurfaceTileConfig(selectedSurface.id, {
                  rotationDeg: Number(e.target.value),
                })
              }
              className="mt-1 w-full accent-clay"
            />
            <div className="mt-1 flex gap-1.5 text-[11px]">
              {[0, 45, 90].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() =>
                    updateSurfaceTileConfig(
                      selectedSurface.id,
                      { rotationDeg: deg },
                      true,
                    )
                  }
                  className="rounded-full border border-ink/15 px-2.5 py-0.5 hover:border-clay"
                >
                  {deg}°
                </button>
              ))}
            </div>
          </div>

          <label className="block text-xs">
            <div className="flex justify-between text-ink/70">
              <span>Largeur des joints</span>
              <span>{selectedSurface.tileConfig.groutWidthPx} px</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={1}
              value={selectedSurface.tileConfig.groutWidthPx}
              onChange={(e) =>
                updateSurfaceTileConfig(selectedSurface.id, {
                  groutWidthPx: Number(e.target.value),
                })
              }
              className="mt-1 w-full accent-clay"
            />
          </label>

          <div>
            <p className="text-xs text-ink/70">Couleur du joint</p>
            <div className="mt-1.5 flex items-center gap-2">
              {GROUT_PRESETS.map((preset) => (
                <button
                  key={preset.color}
                  type="button"
                  title={preset.label}
                  onClick={() =>
                    updateSurfaceTileConfig(
                      selectedSurface.id,
                      { groutColor: preset.color },
                      true,
                    )
                  }
                  className={`h-6 w-6 rounded-full border ${
                    selectedSurface.tileConfig.groutColor === preset.color
                      ? "scale-110 border-ink"
                      : "border-ink/15"
                  }`}
                  style={{ backgroundColor: preset.color }}
                />
              ))}
              <input
                type="color"
                aria-label="Couleur personnalisée du joint"
                value={selectedSurface.tileConfig.groutColor}
                onChange={(e) =>
                  updateSurfaceTileConfig(selectedSurface.id, {
                    groutColor: e.target.value,
                  })
                }
                className="h-6 w-8 cursor-pointer rounded border border-ink/15 bg-transparent"
              />
            </div>
          </div>

          <label className="block text-xs">
            <div className="flex justify-between text-ink/70">
              <span>Opacité / intégration</span>
              <span>{Math.round(selectedSurface.tileConfig.opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.3}
              max={1}
              step={0.02}
              value={selectedSurface.tileConfig.opacity}
              onChange={(e) =>
                updateSurfaceTileConfig(selectedSurface.id, {
                  opacity: Number(e.target.value),
                })
              }
              className="mt-1 w-full accent-clay"
            />
          </label>

          <label className="flex items-center gap-2 text-xs text-ink/80">
            <input
              type="checkbox"
              checked={selectedSurface.tileConfig.blendMultiply}
              onChange={(e) =>
                updateSurfaceTileConfig(
                  selectedSurface.id,
                  { blendMultiply: e.target.checked },
                  true,
                )
              }
              className="accent-clay"
            />
            Conserver les ombres naturelles de la pièce
          </label>

          {selectedSurface.points.length !== 4 && (
            <div className="rounded-xl border border-teal/25 bg-teal/5 p-2.5 text-[11px] text-ink/75">
              <p>
                Polygone complexe ({selectedSurface.points.length} sommets) :
                ajustez les 4 points verts pour orienter la perspective.
              </p>
              {selectedSurface.customPerspective && (
                <button
                  type="button"
                  onClick={() => resetSurfacePerspective(selectedSurface.id)}
                  className="mt-1.5 font-medium text-teal underline"
                >
                  Réinitialiser la perspective
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
