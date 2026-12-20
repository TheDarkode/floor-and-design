"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-store";

const CATEGORY_LINKS = [
  { href: "/catalogue?categorie=carre", label: "CARRÉ" },
  { href: "/catalogue?categorie=hexagone", label: "HEXAGONE" },
  { href: "/catalogue?categorie=ethnique", label: "ETHNIQUE" },
  { href: "/catalogue?categorie=frise", label: "FRISE" },
  { href: "/catalogue?categorie=prestige", label: "PRESTIGE" },
  { href: "/catalogue?categorie=baguette", label: "BAGUETTE" },
  { href: "/blog", label: "INSPIRATION" },
];

function HexLogo({ inverted = false }: { inverted?: boolean }) {
  return (
    <svg
      width="44"
      height="50"
      viewBox="0 0 44 50"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <polygon
        points="22,2 42,13.5 42,36.5 22,48 2,36.5 2,13.5"
        fill={inverted ? "#ffffff" : "#353c40"}
      />
      <text
        x="22"
        y="30"
        textAnchor="middle"
        fill={inverted ? "#353c40" : "#ffffff"}
        fontSize="16"
        fontFamily="Georgia, serif"
        letterSpacing="-0.5"
      >
        F&amp;D
      </text>
    </svg>
  );
}

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const cartCount = useCart((s) => s.items.length);
  const setDrawerOpen = useCart((s) => s.setDrawerOpen);

  return (
    <header className="sticky top-0 z-50 border-b border-black/10 bg-white font-serif text-[#4a4a4a]">
      {/* Mobile top micro-bar */}
      <div className="flex items-center justify-center gap-6 border-b border-black/5 px-4 py-2 text-[11px] uppercase tracking-[0.14em] lg:hidden">
        <Link href="/a-propos" className="hover:text-black">
          La marque
        </Link>
        <Link href="/simulateur" className="hover:text-black">
          Simulateur
        </Link>
      </div>

      {/* Desktop centered hexagon emblem */}
      <div className="hidden justify-center pt-3 lg:flex">
        <Link href="/" aria-label="Floor and Design — Accueil">
          <HexLogo />
        </Link>
      </div>

      {/* Main row */}
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-8 lg:py-2">
        {/* Left nav (desktop) / Logo (mobile) */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            aria-label="Floor and Design — Accueil"
            className="lg:hidden"
          >
            <HexLogo />
          </Link>

          <nav
            aria-label="Liens principaux"
            className="hidden items-center gap-7 text-xs uppercase tracking-[0.14em] lg:flex"
          >
            <Link href="/a-propos" className="transition-colors hover:text-black">
              La marque
            </Link>
            <Link href="/simulateur" className="transition-colors hover:text-black">
              Simulateur
            </Link>
            <Link href="/catalogue" className="transition-colors hover:text-black">
              Catalogue
            </Link>
          </nav>
        </div>

        {/* Right utility actions (desktop) */}
        <div className="hidden items-center gap-5 lg:flex">
          <Link
            href="/catalogue"
            className="flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] transition-colors hover:text-black"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span>Rechercher</span>
          </Link>

          <Link
            href="/catalogue"
            aria-label="Favoris et catalogue"
            className="transition-colors hover:text-black"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M12 20s-7-4.35-9-8.5C1.3 8 3.6 4.5 7.2 4.5c2 0 3.7 1.1 4.8 2.6 1.1-1.5 2.8-2.6 4.8-2.6 3.6 0 5.9 3.5 4.2 7-2 4.15-9 8.5-9 8.5Z" />
            </svg>
          </Link>

          <Link
            href="/contact"
            aria-label="Atelier et points de contact"
            className="transition-colors hover:text-black"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z" />
              <circle cx="12" cy="11" r="2.2" />
            </svg>
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Ouvrir le panier (${cartCount})`}
            className="relative transition-colors hover:text-black"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M4 10h16l-1.5 9h-13L4 10Z" />
              <path d="m8 10 4-6 4 6" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#4f4f4c] px-1 font-sans text-[10px] font-medium text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
          className="border border-black/20 p-2 text-black lg:hidden"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            {mobileOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile utility bar */}
      <div className="flex items-center justify-center gap-6 border-t border-black/5 px-4 py-2.5 lg:hidden">
        <Link
          href="/catalogue"
          className="flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] hover:text-black"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <span>Rechercher</span>
        </Link>
        <Link href="/catalogue" aria-label="Catalogue" className="hover:text-black">
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M12 20s-7-4.35-9-8.5C1.3 8 3.6 4.5 7.2 4.5c2 0 3.7 1.1 4.8 2.6 1.1-1.5 2.8-2.6 4.8-2.6 3.6 0 5.9 3.5 4.2 7-2 4.15-9 8.5-9 8.5Z" />
          </svg>
        </Link>
        <Link href="/contact" aria-label="Contact" className="hover:text-black">
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z" />
            <circle cx="12" cy="11" r="2.2" />
          </svg>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label={`Ouvrir le panier (${cartCount})`}
          className="relative hover:text-black"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M4 10h16l-1.5 9h-13L4 10Z" />
            <path d="m8 10 4-6 4 6" />
          </svg>
          {cartCount > 0 && (
            <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#4f4f4c] px-1 font-sans text-[10px] font-medium text-white">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      {/* Desktop category bar */}
      <nav
        aria-label="Catégories de carreaux"
        className="hidden border-t border-black/5 bg-white px-4 py-3 lg:block"
      >
        <ul className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-x-10 gap-y-2 text-xs font-medium uppercase tracking-[0.14em] text-black">
          {CATEGORY_LINKS.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className="transition-colors hover:text-clay"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Mobile slide-down drawer */}
      {mobileOpen && (
        <nav
          aria-label="Menu mobile"
          className="border-t border-black/10 bg-white px-6 py-4 lg:hidden"
        >
          <ul className="space-y-3 text-sm uppercase tracking-[0.12em] text-black">
            {CATEGORY_LINKS.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-1 hover:text-clay"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="border-t border-black/10 pt-3">
              <Link
                href="/devis"
                onClick={() => setMobileOpen(false)}
                className="block py-1 font-medium text-clay"
              >
                Mon panier / Devis ({cartCount})
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
