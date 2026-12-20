"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProductDetail } from "@/lib/catalog";
import {
  calculateFromArea,
  calculateFromBoxes,
  formatCurrency,
  type TileCalculationResult,
} from "@/lib/tile-calculator";

type TileCalculatorWidgetProps = {
  product: ProductDetail;
  simulatorHref?: string;
  onAddToCart?: (result: TileCalculationResult) => void;
};

export function TileCalculatorWidget({
  product,
  simulatorHref,
  onAddToCart,
}: TileCalculatorWidgetProps) {
  const initial = calculateFromArea({
    areaM2: 1,
    surfacePerBoxM2: product.surfacePerBoxM2,
    pricePerBox: product.pricePerBox,
  });

  const [areaRaw, setAreaRaw] = useState<string>(String(initial.requestedAreaM2));
  const [boxesRaw, setBoxesRaw] = useState<string>(String(initial.boxes));
  const [calc, setCalc] = useState<TileCalculationResult>(initial);
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null);

  function applyArea(nextArea: number, rawText?: string) {
    const safeArea = Number.isFinite(nextArea) ? Math.max(0, nextArea) : 0;
    const next = calculateFromArea({
      areaM2: safeArea,
      surfacePerBoxM2: product.surfacePerBoxM2,
      pricePerBox: product.pricePerBox,
    });
    setCalc(next);
    setAreaRaw(rawText !== undefined ? rawText : String(next.requestedAreaM2));
    setBoxesRaw(next.boxes > 0 ? String(next.boxes) : "");
  }

  function applyBoxes(nextBoxes: number, rawText?: string) {
    const safeBoxes = Number.isFinite(nextBoxes)
      ? Math.max(0, Math.round(nextBoxes))
      : 0;
    const next = calculateFromBoxes({
      boxes: safeBoxes,
      surfacePerBoxM2: product.surfacePerBoxM2,
      pricePerBox: product.pricePerBox,
    });
    setCalc(next);
    setBoxesRaw(rawText !== undefined ? rawText : String(next.boxes));
    setAreaRaw(next.coveredAreaM2 > 0 ? String(next.coveredAreaM2) : "");
  }

  function handleAreaChange(value: string) {
    setAreaRaw(value);
    if (value.trim() === "") {
      setCalc(
        calculateFromArea({
          areaM2: 0,
          surfacePerBoxM2: product.surfacePerBoxM2,
          pricePerBox: product.pricePerBox,
        }),
      );
      setBoxesRaw("");
      return;
    }
    const parsed = Number(value.replace(",", "."));
    if (!Number.isNaN(parsed)) {
      applyArea(parsed, value);
    }
  }

  function handleBoxesChange(value: string) {
    setBoxesRaw(value);
    if (value.trim() === "") {
      setCalc(
        calculateFromBoxes({
          boxes: 0,
          surfacePerBoxM2: product.surfacePerBoxM2,
          pricePerBox: product.pricePerBox,
        }),
      );
      setAreaRaw("");
      return;
    }
    const parsed = Number(value);
    if (!Number.isNaN(parsed)) {
      applyBoxes(parsed, value);
    }
  }

  function handleAddClick() {
    if (calc.boxes <= 0) return;
    onAddToCart?.(calc);
    setAddedFeedback(
      `${calc.boxes} boîte${calc.boxes > 1 ? "s" : ""} (${calc.coveredAreaM2.toFixed(2).replace(".", ",")} m²) — ${formatCurrency(calc.totalPrice, product.currency)}`,
    );
    window.setTimeout(() => setAddedFeedback(null), 3500);
  }

  const currencySymbol = product.currency === "DZD" ? "DZD" : "€";

  return (
    <div className="mt-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {/* Surface (m²) */}
        <div>
          <label
            htmlFor="tile_area_input"
            className="block text-xs font-medium text-[#222222]"
          >
            Nombre de mètres carré
          </label>
          <div className="mt-1.5 flex h-10 border border-black/15">
            <button
              type="button"
              aria-label="Diminuer la surface en m²"
              onClick={() => {
                const current = Number(areaRaw.replace(",", ".")) || 0;
                applyArea(Math.max(1, Math.floor(current - 1)));
              }}
              className="flex w-9 items-center justify-center bg-[#f3f3f3] text-base text-[#4a4a4a] transition-colors hover:bg-[#e8e6e2]"
            >
              −
            </button>
            <input
              id="tile_area_input"
              type="number"
              min={0}
              step="0.1"
              inputMode="decimal"
              value={areaRaw}
              onChange={(e) => handleAreaChange(e.target.value)}
              className="w-full bg-white text-center text-sm text-black focus:outline-none"
            />
            <button
              type="button"
              aria-label="Augmenter la surface en m²"
              onClick={() => {
                const current = Number(areaRaw.replace(",", ".")) || 0;
                applyArea(Math.max(1, Math.floor(current) + 1));
              }}
              className="flex w-9 items-center justify-center bg-[#f3f3f3] text-base text-[#4a4a4a] transition-colors hover:bg-[#e8e6e2]"
            >
              +
            </button>
          </div>
        </div>

        {/* Boxes */}
        <div>
          <label
            htmlFor="box_required"
            className="block text-xs font-medium text-[#222222]"
          >
            Nombre de boites
          </label>
          <div className="mt-1.5 flex h-10 border border-black/15">
            <button
              type="button"
              aria-label="Diminuer le nombre de boîtes"
              onClick={() => applyBoxes(Math.max(1, calc.boxes - 1))}
              className="flex w-9 items-center justify-center bg-[#f3f3f3] text-base text-[#4a4a4a] transition-colors hover:bg-[#e8e6e2]"
            >
              −
            </button>
            <input
              id="box_required"
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              value={boxesRaw}
              onChange={(e) => handleBoxesChange(e.target.value)}
              className="w-full bg-white text-center text-sm text-black focus:outline-none"
            />
            <button
              type="button"
              aria-label="Augmenter le nombre de boîtes"
              onClick={() => applyBoxes(Math.max(1, calc.boxes + 1))}
              className="flex w-9 items-center justify-center bg-[#f3f3f3] text-base text-[#4a4a4a] transition-colors hover:bg-[#e8e6e2]"
            >
              +
            </button>
          </div>
        </div>

        {/* Total TTC Price */}
        <div>
          <label
            htmlFor="tile_total_price"
            className="block text-xs font-medium text-[#222222]"
          >
            PRIX TTC ({currencySymbol})
          </label>
          <input
            id="tile_total_price"
            type="text"
            readOnly
            value={
              product.currency === "DZD"
                ? formatCurrency(calc.totalPrice, "DZD")
                : calc.totalPrice.toFixed(2)
            }
            className="mt-1.5 h-10 w-full border border-black/15 bg-white px-3 text-center text-sm font-semibold text-black focus:outline-none"
          />
        </div>
      </div>

      <p className="mt-2 text-xs text-[#6e6e6e]">
        {calc.boxes > 0
          ? `Surface réellement couverte : ${calc.coveredAreaM2.toFixed(2).replace(".", ",")} m² (${calc.boxes * product.tilesPerBox} carreaux)`
          : "Indiquez une surface ou un nombre de boîtes pour calculer le total."}
      </p>

      <div className="mt-5 space-y-2.5">
        <button
          type="button"
          disabled={calc.boxes <= 0}
          onClick={handleAddClick}
          className="w-full bg-[#4f4f4c] px-6 py-3 text-sm font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-45"
        >
          AJOUTER AU PANIER
        </button>

        {addedFeedback && (
          <div
            role="status"
            className="border border-black/15 bg-[#efede6] px-4 py-2.5 text-xs text-black"
          >
            Ajout préparé : <strong>{addedFeedback}</strong>
          </div>
        )}

        <Link
          href={simulatorHref ?? `/simulateur?carreau=${product.slug}`}
          className="block w-full border border-black/20 px-6 py-2.5 text-center text-xs font-medium uppercase tracking-[0.14em] text-black transition-colors hover:border-black"
        >
          Essayer dans ma pièce
        </Link>
      </div>
    </div>
  );
}
