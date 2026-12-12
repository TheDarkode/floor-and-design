"use client";

import { useState } from "react";
import { useCart, type CartKind } from "@/lib/cart-store";

export function AddToCart({
  id,
  kind,
  title,
  href,
  pricePerUnit,
  unit,
}: {
  id: string;
  kind: CartKind;
  title: string;
  href: string;
  pricePerUnit: number;
  unit: "m2" | "ml";
}) {
  const add = useCart((s) => s.add);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  function handleAdd() {
    add({ id, kind, title, href, pricePerUnit, unit }, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  return (
    <div className="mt-6 flex flex-wrap items-end gap-3">
      <label className="text-sm">
        <span className="mb-1 block text-ink/60">
          Surface ({unit === "m2" ? "m²" : "ml"})
        </span>
        <input
          type="number"
          min={0.5}
          step={0.5}
          value={quantity}
          onChange={(e) => {
            const next = Number(e.target.value);
            if (!Number.isNaN(next)) setQuantity(Math.max(0.5, next));
          }}
          className="w-24 rounded-lg border border-ink/15 bg-white px-3 py-2"
          aria-label="Quantité"
        />
      </label>
      <button
        type="button"
        onClick={handleAdd}
        className="rounded-full bg-clay px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-clay/90"
      >
        {added ? "Ajouté au devis ✓" : "Ajouter au devis"}
      </button>
    </div>
  );
}
