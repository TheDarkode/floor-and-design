"use client";

import { useSimulatorStore } from "@/features/simulator/store/simulatorStore";
import type { SimulatorProduct } from "@/features/simulator/types/simulator.types";

export function SurfaceSelector({
  products,
}: {
  products: SimulatorProduct[];
}) {
  const surfaces = useSimulatorStore((s) => s.surfaces);
  const selectedSurfaceId = useSimulatorStore((s) => s.selectedSurfaceId);
  const selectSurface = useSimulatorStore((s) => s.selectSurface);
  const deleteSurface = useSimulatorStore((s) => s.deleteSurface);
  const setTool = useSimulatorStore((s) => s.setTool);

  if (surfaces.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-ink/15 p-3 text-xs text-ink/60">
        Aucune surface tracée. Choisissez <strong>+ Sol</strong> ou{" "}
        <strong>+ Mur</strong> dans la barre d’outils puis cliquez sur la photo.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/60">
          Surfaces ({surfaces.length})
        </h3>
      </div>
      <ul className="space-y-1.5">
        {surfaces.map((surface) => {
          const isSelected = surface.id === selectedSurfaceId;
          const product = products.find((p) => p.slug === surface.carreauSlug);
          return (
            <li
              key={surface.id}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm transition-colors ${
                isSelected
                  ? "border-clay bg-clay/10"
                  : "border-ink/10 bg-white/50 hover:border-ink/25"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  selectSurface(surface.id);
                  setTool("select");
                }}
                className="min-w-0 flex-1 text-left"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block h-2.5 w-2.5 rounded-full ${
                      surface.type === "floor" ? "bg-clay" : "bg-teal"
                    }`}
                  />
                  <span className="truncate font-medium">{surface.name}</span>
                </div>
                <p className="truncate pl-4 text-xs text-ink/60">
                  {product ? product.title : "Aucun carreau"} ·{" "}
                  {surface.points.length} pts
                </p>
              </button>
              <button
                type="button"
                onClick={() => deleteSurface(surface.id)}
                className="rounded-lg px-2 py-1 text-xs text-ink/50 hover:bg-red-50 hover:text-red-600"
                aria-label={`Supprimer ${surface.name}`}
              >
                Suppr.
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
