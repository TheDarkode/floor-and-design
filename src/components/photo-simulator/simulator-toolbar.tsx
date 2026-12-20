"use client";

import { useRef } from "react";
import { useImageUpload } from "@/features/simulator/hooks/useImageUpload";
import {
  hasRedo,
  hasUndo,
  useSimulatorStore,
} from "@/features/simulator/store/simulatorStore";
import type { SimulatorProduct } from "@/features/simulator/types/simulator.types";

type SimulatorToolbarProps = {
  products: SimulatorProduct[];
  isExporting: boolean;
  isSavingLocal: boolean;
  hasSavedLocal: boolean;
  onExportPng: () => void;
  onSaveLocal: () => void;
  onRestoreLocal: () => void;
};

export function SimulatorToolbar({
  products,
  isExporting,
  isSavingLocal,
  hasSavedLocal,
  onExportPng,
  onSaveLocal,
  onRestoreLocal,
}: SimulatorToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { isUploading, handleFile } = useImageUpload();

  const photo = useSimulatorStore((s) => s.photo);
  const surfaces = useSimulatorStore((s) => s.surfaces);
  const activeTool = useSimulatorStore((s) => s.activeTool);
  const draftPoints = useSimulatorStore((s) => s.draftPoints);
  const activeProductSlug = useSimulatorStore((s) => s.activeProductSlug);
  const compareMode = useSimulatorStore((s) => s.compareMode);
  const openCVStatus = useSimulatorStore((s) => s.openCVStatus);
  const openCVError = useSimulatorStore((s) => s.openCVError);
  const canUndo = useSimulatorStore(hasUndo);
  const canRedo = useSimulatorStore(hasRedo);

  const setTool = useSimulatorStore((s) => s.setTool);
  const popDraftPoint = useSimulatorStore((s) => s.popDraftPoint);
  const cancelDraft = useSimulatorStore((s) => s.cancelDraft);
  const commitDraftSurface = useSimulatorStore((s) => s.commitDraftSurface);
  const undo = useSimulatorStore((s) => s.undo);
  const redo = useSimulatorStore((s) => s.redo);
  const setCompareMode = useSimulatorStore((s) => s.setCompareMode);

  const activeProduct =
    products.find((p) => p.slug === activeProductSlug) ?? products[0] ?? null;
  const isDrawing = activeTool === "floor" || activeTool === "wall";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white/60 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="rounded-full bg-clay px-4 py-2 text-sm font-medium text-cream transition-colors hover:bg-clay/90 disabled:opacity-50"
        >
          {isUploading
            ? "Chargement…"
            : photo
              ? "Changer la photo"
              : "Importer une photo"}
        </button>

        <div
          className="flex flex-wrap items-center gap-1 rounded-full border border-ink/10 bg-cream/70 p-1"
          role="group"
          aria-label="Outils de tracé"
        >
          <button
            type="button"
            disabled={!photo}
            onClick={() => setTool("select")}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-40 ${
              activeTool === "select"
                ? "bg-ink text-cream"
                : "text-ink/75 hover:text-ink"
            }`}
          >
            Sélectionner
          </button>
          <button
            type="button"
            disabled={!photo}
            onClick={() => setTool("floor")}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-40 ${
              activeTool === "floor"
                ? "bg-clay text-cream"
                : "text-ink/75 hover:text-clay"
            }`}
          >
            + Sol
          </button>
          <button
            type="button"
            disabled={!photo}
            onClick={() => setTool("wall")}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-40 ${
              activeTool === "wall"
                ? "bg-teal text-cream"
                : "text-ink/75 hover:text-teal"
            }`}
          >
            + Mur
          </button>
        </div>

        {isDrawing && draftPoints.length > 0 && (
          <div className="flex items-center gap-1.5">
            {draftPoints.length >= 3 && (
              <button
                type="button"
                onClick={() => commitDraftSurface(activeTool, activeProduct)}
                className="rounded-full bg-teal px-3 py-1.5 text-xs font-medium text-cream hover:bg-teal/90"
              >
                Fermer la surface
              </button>
            )}
            <button
              type="button"
              onClick={popDraftPoint}
              className="rounded-full border border-ink/15 px-3 py-1.5 text-xs hover:border-clay"
            >
              Retirer dernier point
            </button>
            <button
              type="button"
              onClick={cancelDraft}
              className="rounded-full border border-ink/15 px-3 py-1.5 text-xs text-ink/60 hover:text-ink"
            >
              Annuler
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={undo}
          disabled={!canUndo}
          className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-medium hover:border-clay disabled:opacity-40"
          title="Annuler"
        >
          ↶ Annuler
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={!canRedo}
          className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-medium hover:border-clay disabled:opacity-40"
          title="Rétablir"
        >
          ↷ Rétablir
        </button>

        <button
          type="button"
          disabled={!photo || surfaces.length === 0}
          onClick={() => setCompareMode(!compareMode)}
          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-40 ${
            compareMode
              ? "border-ink bg-ink text-cream"
              : "border-ink/15 hover:border-clay hover:text-clay"
          }`}
        >
          Avant / Après
        </button>

        {hasSavedLocal && (
          <button
            type="button"
            onClick={onRestoreLocal}
            className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-medium hover:border-teal hover:text-teal"
          >
            Restaurer
          </button>
        )}

        <button
          type="button"
          disabled={!photo || isSavingLocal}
          onClick={onSaveLocal}
          className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-medium hover:border-clay disabled:opacity-40"
        >
          {isSavingLocal ? "Sauvegarde…" : "Sauvegarder"}
        </button>

        <button
          type="button"
          disabled={!photo || isExporting}
          onClick={onExportPng}
          className="rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-cream transition-colors hover:bg-ink/90 disabled:opacity-40"
        >
          {isExporting ? "Export…" : "Exporter PNG"}
        </button>

        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
            openCVStatus === "ready"
              ? "bg-teal/15 text-teal"
              : openCVStatus === "error"
                ? "bg-red-100 text-red-700"
                : "bg-sand text-ink/70"
          }`}
          title={openCVError ?? undefined}
        >
          {openCVStatus === "ready"
            ? "Perspective prête"
            : openCVStatus === "error"
              ? "Mode simplifié"
              : "OpenCV…"}
        </span>
      </div>
    </div>
  );
}
