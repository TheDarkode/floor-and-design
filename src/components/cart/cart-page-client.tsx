"use client";

import Link from "next/link";
import {
  cartTotal,
  getCartItemTotal,
  useCart,
} from "@/lib/cart-store";
import { formatCurrency } from "@/lib/tile-calculator";

export function CartPageClient() {
  const items = useCart((s) => s.items);
  const setBoxes = useCart((s) => s.setBoxes);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);

  if (items.length === 0) {
    return (
      <div className="border border-black/10 bg-[#f8f7f4] p-10 text-center">
        <p className="text-base text-[#4a4a4a]">
          Votre panier est actuellement vide.
        </p>
        <Link
          href="/catalogue"
          className="mt-5 inline-block bg-[#4f4f4c] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-black"
        >
          Parcourir le catalogue
        </Link>
      </div>
    );
  }

  const currency = items[0]?.currency ?? "EUR";
  const total = cartTotal(items);

  return (
    <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-start">
      <div className="space-y-6">
        <div className="overflow-x-auto border border-black/10">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/10 bg-[#f8f7f4] text-xs uppercase tracking-wider text-[#6e6e6e]">
              <tr>
                <th className="px-4 py-3">Produit</th>
                <th className="px-4 py-3">Quantité</th>
                <th className="px-4 py-3 text-right">Total (TTC)</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {items.map((item) => {
                const itemCurrency = item.currency ?? "EUR";
                const lineTotal = getCartItemTotal(item);
                return (
                  <tr key={item.id}>
                    <td className="px-4 py-4">
                      <Link
                        href={item.href}
                        className="font-[family-name:var(--font-display)] text-base font-medium text-black hover:underline"
                      >
                        {item.title}
                      </Link>
                      {item.boxes !== undefined ? (
                        <div className="mt-1 space-y-0.5 text-xs text-[#6e6e6e]">
                          <p>
                            Surface : {item.quantity.toFixed(2).replace(".", ",")}{" "}
                            m² · Boîtes : {item.boxes}
                          </p>
                          {item.pricePerBox !== undefined && (
                            <p>
                              Prix par boîte :{" "}
                              {formatCurrency(item.pricePerBox, itemCurrency)}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="mt-1 text-xs text-[#6e6e6e]">
                          {formatCurrency(item.pricePerUnit, itemCurrency)} /{" "}
                          {item.unit === "m2" ? "m²" : "ml"}
                        </p>
                      )}

                      {item.patternColors &&
                        Object.keys(item.patternColors).length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {Object.entries(item.patternColors).map(
                              ([zone, hex]) => (
                                <span
                                  key={zone}
                                  className="inline-flex items-center gap-1 border border-black/10 bg-[#f8f7f4] px-2 py-0.5 text-[11px] text-[#4a4a4a]"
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
                    </td>

                    <td className="px-4 py-4">
                      {item.boxes !== undefined ? (
                        <div className="flex h-9 w-28 border border-black/15">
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
                          <input
                            type="number"
                            min={1}
                            value={item.boxes}
                            onChange={(e) => {
                              const v = Number(e.target.value);
                              if (!Number.isNaN(v) && v >= 1) {
                                setBoxes(item.id, v);
                              }
                            }}
                            aria-label={`Nombre de boîtes pour ${item.title}`}
                            className="w-full bg-white text-center text-sm text-black focus:outline-none"
                          />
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
                        <div className="flex h-9 w-28 border border-black/15">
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
                          <input
                            type="number"
                            min={0.5}
                            step={0.5}
                            value={item.quantity}
                            onChange={(e) => {
                              const v = Number(e.target.value);
                              if (!Number.isNaN(v)) setQuantity(item.id, v);
                            }}
                            className="w-full bg-white text-center text-sm text-black focus:outline-none"
                          />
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
                    </td>

                    <td className="px-4 py-4 text-right font-semibold text-black">
                      {formatCurrency(lineTotal, itemCurrency)}
                    </td>

                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => remove(item.id)}
                        aria-label={`Supprimer ${item.title}`}
                        className="text-base text-[#6e6e6e] hover:text-black"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/catalogue"
            className="text-xs uppercase tracking-[0.12em] text-black underline"
          >
            ← Continuer mes achats
          </Link>
          <button
            type="button"
            onClick={() => clear()}
            className="text-xs uppercase tracking-[0.12em] text-[#6e6e6e] hover:text-black"
          >
            Vider le panier
          </button>
        </div>

        {/* Guarantees matching reference cart page */}
        <div className="border border-black/10 bg-[#efede6] p-5 text-xs leading-relaxed text-[#222222]">
          <p className="font-semibold uppercase tracking-[0.1em]">
            Garanties proposées pour ce panier
          </p>
          <ul className="mt-3 space-y-1.5">
            <li>
              <strong>Assurance casse facilitée :</strong> prise en charge des
              carreaux endommagés sur photos à la livraison.
            </li>
            <li>
              <strong>Retour gratuit :</strong> organisation du retour sous 30
              jours sur boîtes non ouvertes.
            </li>
          </ul>
        </div>
      </div>

      {/* Cart Summary */}
      <aside className="border border-black/10 bg-[#f8f7f4] p-6">
        <h2 className="font-[family-name:var(--font-display)] text-xl uppercase tracking-[0.08em] text-black">
          Total panier
        </h2>

        <dl className="mt-5 space-y-3 border-t border-black/10 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-[#6e6e6e]">Références</dt>
            <dd className="font-medium text-black">{items.length}</dd>
          </div>
          <div className="flex justify-between border-t border-black/10 pt-3 text-base font-semibold text-black">
            <dt>Total TTC</dt>
            <dd>{formatCurrency(total, currency)}</dd>
          </div>
        </dl>

        <Link
          href="/devis"
          className="mt-6 block w-full bg-[#4f4f4c] px-6 py-3.5 text-center text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-black"
        >
          Valider / Demander un devis
        </Link>
      </aside>
    </div>
  );
}
