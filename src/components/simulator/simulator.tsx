"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import type { Carreau } from "@/lib/carreaux";

const FloorCanvas = dynamic(
  () => import("./floor-canvas").then((m) => m.FloorCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-sm text-ink/50">
        Chargement du rendu…
      </div>
    ),
  },
);

function recolor(svg: string, from: string, to: string) {
  if (!from || from.toLowerCase() === to.toLowerCase()) return svg;
  return svg.split(from).join(to);
}

export function Simulator({ carreau }: { carreau: Carreau }) {
  const palette = useMemo(
    () => Array.from(new Set(carreau.motifs.flatMap((m) => m.palette))),
    [carreau],
  );
  const primary = carreau.motifs[0];
  const [tileColor, setTileColor] = useState(primary.defaultColor);
  const [friseColor, setFriseColor] = useState(palette[1] ?? "#1e1b16");

  const tileSvg = useMemo(
    () => recolor(primary.svg, primary.defaultColor, tileColor),
    [primary, tileColor],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
      <div className="h-[340px] overflow-hidden rounded-2xl border border-ink/10 sm:h-[460px]">
        <FloorCanvas tileSvg={tileSvg} friseColor={friseColor} />
      </div>

      <aside className="flex flex-col gap-6">
        <div>
          <p className="text-sm font-medium">Motif</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {palette.map((color) => (
              <button
                key={`motif-${color}`}
                type="button"
                onClick={() => setTileColor(color)}
                aria-pressed={tileColor === color}
                aria-label={`Couleur du motif ${color}`}
                className={`h-9 w-9 rounded-full border transition-transform ${
                  tileColor === color
                    ? "scale-110 border-ink"
                    : "border-ink/15 hover:scale-105"
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium">Frise</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {palette.map((color) => (
              <button
                key={`frise-${color}`}
                type="button"
                onClick={() => setFriseColor(color)}
                aria-pressed={friseColor === color}
                aria-label={`Couleur de la frise ${color}`}
                className={`h-9 w-9 rounded-full border transition-transform ${
                  friseColor === color
                    ? "scale-110 border-ink"
                    : "border-ink/15 hover:scale-105"
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <p className="text-xs leading-relaxed text-ink/50">
          Aperçu à plat en perspective. Le rendu 3D et l’import de photos
          arriveront ensuite.
        </p>
      </aside>
    </div>
  );
}
