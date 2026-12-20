"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ProductDetail } from "@/lib/catalog";

type ProductGalleryProps = {
  product: ProductDetail;
  customizedSvg: string;
  hasCustomColors: boolean;
  simulatorHref?: string;
  onResetColors: () => void;
};

export function ProductGallery({
  product,
  customizedSvg,
  hasCustomColors,
  simulatorHref,
  onResetColors,
}: ProductGalleryProps) {
  const [mosaicMode, setMosaicMode] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const hasPhotos = product.images.length > 0;
  const activePhoto = hasPhotos ? product.images[activeImageIdx] : null;
  const svgBgUrl = `url("data:image/svg+xml,${encodeURIComponent(customizedSvg)}")`;

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
        setZoomed(false);
      } else if (e.key === "ArrowRight" && product.images.length > 1) {
        setActiveImageIdx((i) => (i + 1) % product.images.length);
      } else if (e.key === "ArrowLeft" && product.images.length > 1) {
        setActiveImageIdx(
          (i) => (i - 1 + product.images.length) % product.images.length,
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, product.images.length]);

  const showSvgPreview = !activePhoto || hasCustomColors || mosaicMode;

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        {/* 4-icon action rail */}
        <div className="flex justify-center gap-6 lg:flex-col lg:gap-5 lg:pt-2">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            title="Plein écran"
            aria-label="Agrandir l'image en plein écran"
            className="flex h-9 w-9 items-center justify-center text-[#222222] transition-opacity hover:opacity-65"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => setMosaicMode((m) => !m)}
            aria-pressed={mosaicMode}
            title={mosaicMode ? "Vue carreau unitaire" : "Vue mosaïque"}
            aria-label="Basculer entre carreau unitaire et mosaïque"
            className={`flex h-9 w-9 items-center justify-center transition-opacity hover:opacity-65 ${
              mosaicMode ? "text-black" : "text-[#8e8d8a]"
            }`}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="4" height="4" />
              <rect x="10" y="3" width="4" height="4" />
              <rect x="17" y="3" width="4" height="4" />
              <rect x="3" y="10" width="4" height="4" />
              <rect x="10" y="10" width="4" height="4" />
              <rect x="17" y="10" width="4" height="4" />
              <rect x="3" y="17" width="4" height="4" />
              <rect x="10" y="17" width="4" height="4" />
              <rect x="17" y="17" width="4" height="4" />
            </svg>
          </button>

          <Link
            href={simulatorHref ?? `/simulateur?carreau=${product.slug}`}
            title="Essayer dans ma pièce"
            aria-label="Essayer ce carreau dans votre pièce"
            className="flex h-9 w-9 items-center justify-center text-[#222222] transition-opacity hover:opacity-65"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M4 8V6a2 2 0 0 1 2-2h2l1.5-1.5h5L16 4h2a2 2 0 0 1 2 2v2" />
              <rect x="3" y="7" width="18" height="13" rx="2" />
              <circle cx="12" cy="13.5" r="3.2" />
            </svg>
          </Link>

          <button
            type="button"
            onClick={() => {
              onResetColors();
              setMosaicMode(true);
            }}
            disabled={!hasCustomColors}
            title="Réinitialiser les couleurs"
            aria-label="Réinitialiser la personnalisation"
            className="flex h-9 w-9 items-center justify-center text-[#222222] transition-opacity hover:opacity-65 disabled:opacity-35"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        </div>

        {/* Main visual frame */}
        <div className="flex-1">
          <div
            onClick={() => setLightboxOpen(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setLightboxOpen(true);
              }
            }}
            aria-label={`Ouvrir ${product.title} en plein écran`}
            className="group relative cursor-zoom-in overflow-hidden border border-black/10 bg-[#f8f7f4]"
          >
            {showSvgPreview ? (
              <div
                className="aspect-[4/3] w-full transition-all duration-300"
                style={{
                  backgroundImage: svgBgUrl,
                  backgroundSize: mosaicMode ? "88px 88px" : "240px 240px",
                  backgroundPosition: mosaicMode ? "0 0" : "center",
                  backgroundRepeat: mosaicMode ? "repeat" : "no-repeat",
                }}
              />
            ) : (
              activePhoto && (
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src={activePhoto.url}
                    alt={activePhoto.alt}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              )
            )}

            <span className="pointer-events-none absolute bottom-3 right-3 bg-white/85 px-2.5 py-1 text-[11px] uppercase tracking-wider text-black opacity-0 transition-opacity group-hover:opacity-100">
              {mosaicMode ? "Mosaïque" : "Carreau seul"} · Cliquer pour agrandir
            </span>
          </div>

          {/* Thumbnails when multiple photos exist */}
          {hasPhotos && (
            <div className="mt-3 flex flex-wrap gap-2">
              {product.images.map((img, idx) => (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveImageIdx(idx);
                    setMosaicMode(false);
                  }}
                  className={`relative h-16 w-16 overflow-hidden border transition-colors ${
                    !mosaicMode && activeImageIdx === idx
                      ? "border-black"
                      : "border-black/15 opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.alt}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </button>
              ))}
              <button
                type="button"
                onClick={() => setMosaicMode(true)}
                className={`h-16 w-16 border transition-colors ${
                  mosaicMode
                    ? "border-black"
                    : "border-black/15 opacity-75 hover:opacity-100"
                }`}
                style={{
                  backgroundImage: svgBgUrl,
                  backgroundSize: "32px 32px",
                  backgroundRepeat: "repeat",
                }}
                aria-label="Aperçu mosaïque du motif"
              />
            </div>
          )}
        </div>
      </div>

      <p className="mt-3 text-xs text-black lg:pl-13">{product.stockLabel}</p>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Aperçu plein écran ${product.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => {
            setLightboxOpen(false);
            setZoomed(false);
          }}
        >
          <div
            className="relative w-full max-w-5xl bg-white p-3 sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4 border-b border-black/10 pb-2 text-xs">
              <span className="font-[family-name:var(--font-display)] text-base text-black">
                {product.title}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="border border-black/20 px-3 py-1 uppercase tracking-wider text-black hover:bg-black hover:text-white"
                >
                  {zoomed ? "Zoom 1×" : "Zoom 2×"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLightboxOpen(false);
                    setZoomed(false);
                  }}
                  aria-label="Fermer l'aperçu"
                  className="border border-black/20 px-3 py-1 uppercase tracking-wider text-black hover:bg-black hover:text-white"
                >
                  Fermer
                </button>
              </div>
            </div>

            <div className="overflow-auto bg-[#f8f7f4]">
              <div
                className="mx-auto aspect-[4/3] w-full transition-transform duration-300"
                style={{
                  transform: zoomed ? "scale(1.65)" : "scale(1)",
                  transformOrigin: "center",
                  backgroundImage: svgBgUrl,
                  backgroundSize: mosaicMode ? "96px 96px" : "300px 300px",
                  backgroundPosition: mosaicMode ? "0 0" : "center",
                  backgroundRepeat: mosaicMode ? "repeat" : "no-repeat",
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
