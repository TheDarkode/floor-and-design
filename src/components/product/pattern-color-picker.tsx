"use client";

import type { ProductDetail } from "@/lib/catalog";
import { TILE_COLOR_PALETTE, type TileColorSwatch } from "@/lib/tile-colors";

type PatternColorPickerProps = {
  product: ProductDetail;
  activeZone: string;
  onSelectZone: (zone: string) => void;
  selectedColors: Record<string, string>;
  onSelectColor: (zone: string, swatch: TileColorSwatch) => void;
};

export function PatternColorPicker({
  product,
  activeZone,
  onSelectZone,
  selectedColors,
  onSelectColor,
}: PatternColorPickerProps) {
  const zones =
    product.patternZones.length > 0
      ? product.patternZones
      : ["Pattern 1", "Pattern 2", "Pattern 3"];

  const activeHex =
    selectedColors[activeZone] ??
    product.motifs.find((m) => m.name === activeZone)?.defaultColor ??
    TILE_COLOR_PALETTE[0].hex;

  const activeSwatch = TILE_COLOR_PALETTE.find(
    (s) => s.hex.toLowerCase() === activeHex.toLowerCase(),
  );

  return (
    <div className="mt-5">
      {/* Pattern 1 / 2 / 3 tabs */}
      <div
        role="tablist"
        aria-label="Zones de couleur du motif"
        className="grid grid-cols-3 gap-2"
      >
        {zones.map((zone) => {
          const isActive = zone === activeZone;
          const zoneColor =
            selectedColors[zone] ??
            product.motifs.find((m) => m.name === zone)?.defaultColor ??
            "#c15f3c";

          return (
            <button
              key={zone}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectZone(zone)}
              className={`flex items-center justify-center gap-2 py-2.5 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-black text-white"
                  : "bg-[#f3f3f3] text-[#4a4a4a] hover:bg-[#e8e6e2]"
              }`}
            >
              <span
                className="inline-block h-3 w-3 shrink-0 border border-white/40"
                style={{ backgroundColor: zoneColor }}
                aria-hidden="true"
              />
              <span>{zone}</span>
            </button>
          );
        })}
      </div>

      {/* Swatch palette matrix */}
      <div className="mt-3 border border-black/15 p-2.5">
        <div className="grid grid-cols-12 gap-1.5 sm:grid-cols-16">
          {TILE_COLOR_PALETTE.slice(0, 96).map((swatch) => {
            const isSelected =
              swatch.hex.toLowerCase() === activeHex.toLowerCase();
            return (
              <button
                key={swatch.id}
                type="button"
                title={swatch.name}
                aria-label={`${activeZone} : ${swatch.name}`}
                aria-pressed={isSelected}
                onClick={() => onSelectColor(activeZone, swatch)}
                className={`aspect-square w-full border transition-transform ${
                  isSelected
                    ? "scale-110 border-2 border-black ring-1 ring-black"
                    : "border-black/15 hover:scale-110"
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}
        </div>
        <p className="mt-2 text-[11px] text-[#6e6e6e]">
          {activeZone} :{" "}
          <span className="font-medium text-black">
            {activeSwatch?.name ?? activeHex}
          </span>
        </p>
      </div>
    </div>
  );
}
