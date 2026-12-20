"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  cartTotal,
  getCartItemTotal,
  useCart,
} from "@/lib/cart-store";
import { formatCurrency } from "@/lib/tile-calculator";

export function CartDrawer() {
  const items = useCart((s) => s.items);
  const drawerOpen = useCart((s) => s.drawerOpen);
  const setDrawerOpen = useCart((s) => s.setDrawerOpen);
  const setBoxes = useCart((s) => s.setBoxes);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;

  const currency = items[0]?.currency ?? "EUR";
  const total = cartTotal(items);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Panier"
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      onClick={() => setDrawerOpen(false)}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white font-serif text-[#4a4a4a] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
          <h2 className="font-[family-name:var(--font-display)] text-xl uppercase tracking-[0.08em] text-black">
            Mon panier ({items.length})
          </h2>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Fermer le panier"
            className="border border-black/15 px-2.5 py-1 text-xs uppercase tracking-wider text-black hover:bg-black hover:text-white"
          >
            Fermer
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-[#6e6e6e]">Votre panier est vide.</p>
              <Link
                href="/catalogue"
                onClick={() => setDrawerOpen(false)}
                className="mt-4 inline-block bg-[#4f4f4c] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-black"
              >
                Découvrir le catalogue
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-black/10">
              {items.map((item) => {
                const itemCurrency = item.currency ?? "EUR";
                const lineTotal = getCartItemTotal(item);
                return (
                  <li key={item.id} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <Link
                          href={item.href}
                          onClick={() => setDrawerOpen(false)}
                          className="font-[family-name:var(--font-display)] text-base font-medium text-black hover:underline"
                        >
                          {item.title}
                        </Link>
                        {item.boxes !== undefined ? (
                          <p className="mt-1 text-xs text-[#6e6e6e]">
                            {item.boxes} boîte{item.boxes > 1 ? "s" : ""} ·{" "}
                            {item.quantity.toFixed(2).replace(".", ",")} m²
                          </p>
                        ) : (
                          <p className="mt-1 text-xs text-[#6e6e6e]">
                            {item.quantity} {item.unit === "m2" ? "m²" : "ml"}
                          </p>
                        )}
                        {item.patternColors &&
                          Object.keys(item.patternColors).length > 0 && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              {Object.entries(item.patternColors).map(
                                ([zone, hex]) => (
                                  <span
                                    key={zone}
                                    className="inline-flex items-center gap-1 text-[11px] text-[#6e6e6e]"
                                  >
                                    <span
                                      className="inline-block h-2.5 w-2.5 border border-black/20"
                                      style={{ backgroundColor: hex }}
                                    />
                                    {zone}
                                  </span>
                                ),
                              )}
                            </div>
                          )}
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-semibold text-black">
                          {formatCurrency(lineTotal, itemCurrency)}
                        </p>
                        <button
                          type="button"
                          onClick={() => remove(item.id)}
                          className="mt-1 text-xs text-[#6e6e6e] underline hover:text-black"
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      {item.boxes !== undefined ? (
                        <div className="flex h-8 w-28 border border-black/15">
                          <button
                            type="button"
                            aria-label={`Diminuer boîtes ${item.title}`}
                            onClick={() =>
                              setBoxes(item.id, Math.max(1, item.boxes! - 1))
                            }
                            className="flex w-8 items-center justify-center bg-[#f3f3f3] text-sm hover:bg-[#e8e6e2]"
                          >
                            −
                          </button>
                          <span className="flex flex-1 items-center justify-center text-xs text-black">
                            {item.boxes} b.
                          </span>
                          <button
                            type="button"
                            aria-label={`Augmenter boîtes ${item.title}`}
                            onClick={() => setBoxes(item.id, item.boxes! + 1)}
                            className="flex w-8 items-center justify-center bg-[#f3f3f3] text-sm hover:bg-[#e8e6e2]"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <div className="flex h-8 w-28 border border-black/15">
                          <button
                            type="button"
                            onClick={() =>
                              setQuantity(
                                item.id,
                                Math.max(0.5, item.quantity - 0.5),
                              )
                            }
                            className="flex w-8 items-center justify-center bg-[#f3f3f3] text-sm hover:bg-[#e8e6e2]"
                          >
                            −
                          </button>
                          <span className="flex flex-1 items-center justify-center text-xs text-black">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setQuantity(item.id, item.quantity + 0.5)
                            }
                            className="flex w-8 items-center justify-center bg-[#f3f3f3] text-sm hover:bg-[#e8e6e2]"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-black/10 bg-[#f8f7f4] p-6">
            <div className="flex items-center justify-between text-base font-semibold text-black">
              <span>Total TTC</span>
              <span>{formatCurrency(total, currency)}</span>
            </div>
            <div className="mt-4 grid gap-2">
              <Link
                href="/panier"
                onClick={() => setDrawerOpen(false)}
                className="block w-full border border-black bg-white px-5 py-2.5 text-center text-xs font-medium uppercase tracking-[0.14em] text-black hover:bg-[#efede6]"
              >
                Voir mon panier
              </Link>
              <Link
                href="/devis"
                onClick={() => setDrawerOpen(false)}
                className="block w-full bg-[#4f4f4c] px-5 py-3 text-center text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-black"
              >
                Finaliser / Demander un devis
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
