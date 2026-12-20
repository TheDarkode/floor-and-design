"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ProductDetail } from "@/lib/catalog";
import { buildCartVariantId, useCart } from "@/lib/cart-store";
import { formatCurrency, type TileCalculationResult } from "@/lib/tile-calculator";
import type { TileColorSwatch } from "@/lib/tile-colors";
import { applyZoneColorsToSvg } from "@/lib/tile-svg";
import { PatternColorPicker } from "./pattern-color-picker";
import { ProductGallery } from "./product-gallery";
import { TechnicalSheet } from "./technical-sheet";
import { TileCalculatorWidget } from "./tile-calculator-widget";

function buildInitialZoneColors(product: ProductDetail): Record<string, string> {
  const initial: Record<string, string> = {};
  product.motifs.forEach((m) => {
    initial[m.name] = m.defaultColor;
  });
  return initial;
}

export function ProductPageView({
  product,
  relatedProducts,
}: {
  product: ProductDetail;
  relatedProducts: ProductDetail[];
}) {
  const defaultZoneColors = useMemo(
    () => buildInitialZoneColors(product),
    [product],
  );
  const [selectedColors, setSelectedColors] =
    useState<Record<string, string>>(defaultZoneColors);
  const [activeZone, setActiveZone] = useState<string>(
    product.patternZones[0] ?? "Pattern 1",
  );

  const customizedSvg = useMemo(
    () => applyZoneColorsToSvg(product.svg, product.motifs, selectedColors),
    [product.svg, product.motifs, selectedColors],
  );

  const hasCustomColors = useMemo(
    () =>
      Object.entries(selectedColors).some(
        ([zone, hex]) =>
          defaultZoneColors[zone] &&
          defaultZoneColors[zone].toLowerCase() !== hex.toLowerCase(),
      ),
    [selectedColors, defaultZoneColors],
  );

  function handleSelectColor(zone: string, swatch: TileColorSwatch) {
    setSelectedColors((prev) => ({
      ...prev,
      [zone]: swatch.hex,
    }));
  }

  const primaryZone = product.patternZones[0] ?? "Pattern 1";
  const primaryColor = selectedColors[primaryZone];
  const simulatorHref =
    hasCustomColors && primaryColor
      ? `/simulateur?carreau=${product.slug}&color=${encodeURIComponent(primaryColor)}`
      : `/simulateur?carreau=${product.slug}`;

  const addToCart = useCart((s) => s.add);
  const setDrawerOpen = useCart((s) => s.setDrawerOpen);

  function handleAddToCart(calc: TileCalculationResult) {
    const variantColors = hasCustomColors ? selectedColors : undefined;
    addToCart(
      {
        id: buildCartVariantId(product.slug, variantColors),
        kind: "carreau",
        title: product.title,
        href: `/carreaux/${product.slug}`,
        pricePerUnit: product.pricePerM2,
        unit: "m2",
        sku: product.sku,
        currency: product.currency,
        boxes: calc.boxes,
        surfacePerBoxM2: product.surfacePerBoxM2,
        pricePerBox: product.pricePerBox,
        requestedAreaM2: calc.requestedAreaM2,
        patternColors: selectedColors,
      },
      calc.coveredAreaM2,
    );
    setDrawerOpen(true);
  }

  return (
    <div className="bg-white font-serif text-[#4a4a4a]">
      <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-8 lg:py-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Fil d'Ariane"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#6e6e6e]"
        >
          <Link href="/" className="hover:text-black">
            Accueil
          </Link>
          <span>/</span>
          <Link href="/catalogue" className="hover:text-black">
            {product.categoryName}
          </Link>
          <span>/</span>
          <span className="text-black">{product.title}</span>
        </nav>

        {/* Main 2-column product section */}
        <div className="grid gap-10 lg:grid-cols-[1.28fr_1fr] lg:items-start">
          <ProductGallery
            product={product}
            customizedSvg={customizedSvg}
            hasCustomColors={hasCustomColors}
            simulatorHref={simulatorHref}
            onResetColors={() => setSelectedColors(defaultZoneColors)}
          />

          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-medium tracking-[0.025em] text-black">
              {product.title}
            </h1>

            <div className="mt-3 space-y-1 border-t border-black/10 pt-3 text-sm text-[#4a4a4a]">
              <p>
                À partir de{" "}
                <strong className="font-semibold text-black">
                  {formatCurrency(product.pricePerM2, product.currency)}
                </strong>{" "}
                (TTC / m²)
              </p>
              <p>
                Soit{" "}
                <strong className="font-semibold text-black">
                  {formatCurrency(product.pricePerBox, product.currency)}
                </strong>{" "}
                par boîte ({product.surfacePerBoxM2.toFixed(2).replace(".", ",")}{" "}
                m²)
              </p>
              <p className="text-xs text-[#6e6e6e]">
                Couleurs disponibles sur demande · Réf. {product.sku}
              </p>
            </div>

            <PatternColorPicker
              product={product}
              activeZone={activeZone}
              onSelectZone={setActiveZone}
              selectedColors={selectedColors}
              onSelectColor={handleSelectColor}
            />

            <div className="mt-4 bg-[#e8e6e2] px-4 py-3 text-center text-xs leading-relaxed text-[#222222]">
              {product.deliveryDelay}
            </div>

            <TileCalculatorWidget
              product={product}
              simulatorHref={simulatorHref}
              onAddToCart={handleAddToCart}
            />
          </div>
        </div>

        <TechnicalSheet product={product} />

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-14 border-t border-black/10 pt-12">
            <h2 className="text-center font-[family-name:var(--font-display)] text-2xl uppercase tracking-[0.12em] text-black">
              VOUS AIMEREZ AUSSI
            </h2>

            <div
              className={`mt-8 grid gap-6 sm:grid-cols-2 ${
                relatedProducts.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
              }`}
            >
              {relatedProducts.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/carreaux/${rel.slug}`}
                  className="group block border border-black/10 bg-white transition-colors hover:border-black"
                >
                  <div
                    className="aspect-square w-full"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(rel.svg)}")`,
                      backgroundSize: "64px 64px",
                      backgroundRepeat: "repeat",
                    }}
                  />
                  <div className="p-4">
                    <h3 className="font-[family-name:var(--font-display)] text-lg text-black">
                      {rel.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#6e6e6e]">
                      À partir de{" "}
                      {formatCurrency(rel.pricePerM2, rel.currency)} / m²
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
