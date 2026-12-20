"use client";

import dynamic from "next/dynamic";
import { useRef, type DragEvent } from "react";
import { useImageUpload } from "@/features/simulator/hooks/useImageUpload";
import { useSimulator } from "@/features/simulator/hooks/useSimulator";
import { useSimulatorStore } from "@/features/simulator/store/simulatorStore";
import type { SimulatorProduct } from "@/features/simulator/types/simulator.types";
import { ComparisonView } from "./comparison-view";
import { SimulatorToolbar } from "./simulator-toolbar";
import { TileCatalog } from "./tile-catalog";
import { TileSettings } from "./tile-settings";

const SimulatorCanvas = dynamic(
  () => import("./simulator-canvas").then((m) => m.SimulatorCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[440px] items-center justify-center rounded-2xl border border-ink/10 bg-sand/40 text-sm text-ink/60 sm:h-[560px]">
        Initialisation du canevas interactif…
      </div>
    ),
  },
);

export function PhotoSimulator({
  products,
  initialProductSlug,
  initialColor,
}: {
  products: SimulatorProduct[];
  initialProductSlug?: string;
  initialColor?: string;
}) {
  const dropInputRef = useRef<HTMLInputElement | null>(null);
  const photo = useSimulatorStore((s) => s.photo);
  const openCVError = useSimulatorStore((s) => s.openCVError);

  const { isUploading, uploadError, handleFile } = useImageUpload();
  const {
    renderedTextures,
    isExporting,
    isSavingLocal,
    feedback,
    savedMeta,
    exportPng,
    saveLocal,
    restoreLocal,
  } = useSimulator(products, initialProductSlug, initialColor);

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  }

  return (
    <div className="space-y-4">
      <SimulatorToolbar
        products={products}
        isExporting={isExporting}
        isSavingLocal={isSavingLocal}
        hasSavedLocal={Boolean(savedMeta)}
        onExportPng={() => void exportPng()}
        onSaveLocal={() => void saveLocal()}
        onRestoreLocal={() => void restoreLocal()}
      />

      {(uploadError || openCVError || feedback) && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-2.5 text-sm ${
            uploadError
              ? "border-red-200 bg-red-50 text-red-700"
              : openCVError
                ? "border-amber-200 bg-amber-50 text-amber-800"
                : "border-teal/25 bg-teal/10 text-teal"
          }`}
        >
          {uploadError ?? openCVError ?? feedback}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)_300px] lg:items-start">
        <TileCatalog products={products} />

        <div className="min-w-0">
          {!photo ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="flex h-[440px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-ink/20 bg-white/40 p-8 text-center sm:h-[560px]"
            >
              <input
                ref={dropInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  void handleFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <p className="font-serif text-2xl">
                Importez une photo de votre pièce
              </p>
              <p className="mt-2 max-w-md text-sm text-ink/65">
                Glissez-déposez une photographie (JPG, PNG ou WebP, max 15 Mo),
                tracez votre sol ou vos murs, puis visualisez nos carreaux en
                perspective.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => dropInputRef.current?.click()}
                  disabled={isUploading}
                  className="rounded-full bg-clay px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-clay/90 disabled:opacity-50"
                >
                  {isUploading ? "Chargement…" : "Choisir une photo"}
                </button>
                {savedMeta && (
                  <button
                    type="button"
                    onClick={() => void restoreLocal()}
                    className="rounded-full border border-ink/15 px-5 py-3 text-sm font-medium hover:border-teal hover:text-teal"
                  >
                    Reprendre ma simulation ({savedMeta.surfaceCount} surface
                    {savedMeta.surfaceCount > 1 ? "s" : ""})
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <SimulatorCanvas
                products={products}
                renderedTextures={renderedTextures}
              />
              <ComparisonView />
            </>
          )}
        </div>

        <TileSettings products={products} />
      </div>
    </div>
  );
}
