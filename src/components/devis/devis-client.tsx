"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { cartTotal, getCartItemTotal, useCart } from "@/lib/cart-store";
import { formatCurrency } from "@/lib/tile-calculator";

type Errors = Partial<Record<"name" | "email", string>>;

const unitLabel = { m2: "m²", ml: "ml" } as const;

export function DevisClient() {
  const items = useCart((s) => s.items);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);

  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    message: "",
  });

  const total = cartTotal(items);

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Errors = {};
    if (form.name.trim().length < 2) next.name = "Indiquez votre nom.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
      next.email = "Adresse email invalide.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0 || items.length === 0) return;
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-ink/10 bg-white/50 p-6">
        <h2 className="font-serif text-2xl">Merci, votre demande est prête.</h2>
        <p className="mt-2 text-ink/70">
          {items.length} référence(s) — total estimé{" "}
          <strong>{formatCurrency(total, items[0]?.currency ?? "DZD")}</strong>.
        </p>
        <p className="mt-2 text-sm text-ink/60">
          Démo : l’envoi automatique par email sera activé à l’étape
          Supabase + Resend.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="rounded-full border border-ink/15 px-5 py-2.5 text-sm font-medium hover:border-clay hover:text-clay"
          >
            Modifier ma demande
          </button>
          <Link
            href="/catalogue"
            className="rounded-full bg-clay px-5 py-2.5 text-sm font-medium text-cream hover:bg-clay/90"
          >
            Continuer mes achats
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
      <section>
        <h2 className="font-serif text-xl">Votre sélection</h2>

        {items.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-ink/10 bg-white/40 p-6">
            <p className="text-ink/70">Votre sélection est vide.</p>
            <Link
              href="/catalogue"
              className="mt-4 inline-block rounded-full bg-clay px-5 py-2.5 text-sm font-medium text-cream hover:bg-clay/90"
            >
              Voir le catalogue
            </Link>
          </div>
        ) : (
          <>
            <ul className="mt-4 divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white/40">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center gap-3 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      href={item.href}
                      className="font-medium hover:text-clay"
                    >
                      {item.title}
                    </Link>
                    <p className="text-sm text-ink/60">
                      {item.boxes !== undefined
                        ? `${item.boxes} boîte(s) · ${item.quantity} m²`
                        : `${formatCurrency(item.pricePerUnit, item.currency ?? "DZD")} / ${unitLabel[item.unit]}`}
                    </p>
                  </div>
                  <label className="text-sm">
                    <span className="sr-only">Quantité</span>
                    <input
                      type="number"
                      min={0.5}
                      step={0.5}
                      value={item.quantity}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (!Number.isNaN(v)) setQuantity(item.id, v);
                      }}
                      className="w-20 rounded-lg border border-ink/15 bg-white px-2 py-1"
                    />
                  </label>
                  <span className="w-28 text-right text-sm font-medium">
                    {formatCurrency(
                      getCartItemTotal(item),
                      item.currency ?? "DZD",
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    className="text-sm text-ink/50 hover:text-clay"
                    aria-label={`Retirer ${item.title}`}
                  >
                    Retirer
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => clear()}
                className="text-sm text-ink/50 hover:text-clay"
              >
                Vider
              </button>
              <p className="text-lg font-medium">
                Total estimé :{" "}
                {formatCurrency(total, items[0]?.currency ?? "DZD")}
              </p>
            </div>
          </>
        )}
      </section>

      <section>
        <h2 className="font-serif text-xl">Vos coordonnées</h2>
        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div>
            <label htmlFor="name" className="text-sm">
              Nom *
            </label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-ink/15 bg-white px-3 py-2"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "name-error" : undefined}
            />
            {errors.name && (
              <p id="name-error" className="mt-1 text-sm text-red-600">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="text-sm">
              Email *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-ink/15 bg-white px-3 py-2"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
            />
            {errors.email && (
              <p id="email-error" className="mt-1 text-sm text-red-600">
                {errors.email}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="phone" className="text-sm">
                Téléphone
              </label>
              <input
                id="phone"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-ink/15 bg-white px-3 py-2"
              />
            </div>
            <div>
              <label htmlFor="city" className="text-sm">
                Ville
              </label>
              <input
                id="city"
                name="city"
                value={form.city}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-ink/15 bg-white px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label htmlFor="message" className="text-sm">
              Message
            </label>
            <textarea
              id="message"
              name="message"
              rows={4}
              value={form.message}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-ink/15 bg-white px-3 py-2"
            />
          </div>

          <button
            type="submit"
            disabled={items.length === 0}
            className="w-full rounded-full bg-clay px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-clay/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Envoyer ma demande
          </button>
          <p className="text-xs text-ink/50">
            Démo : l’envoi par email sera branché à l’étape Supabase + Resend.
          </p>
        </form>
      </section>
    </div>
  );
}
