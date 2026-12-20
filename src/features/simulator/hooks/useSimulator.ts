"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  buildSurfaceRenderSignature,
  exportSimulationToPng,
  renderSurfaceTexture,
} from "../engines/RenderingEngine";
import { getLoadedOpenCV, loadOpenCV } from "../opencv/opencvLoader";
import {
  loadLocalSimulation,
  readLocalSimulationMetadata,
  saveSimulationLocally,
  triggerPngDownload,
} from "../services/simulatorService";
import { useSimulatorStore } from "../store/simulatorStore";
import type {
  RenderedSurfaceTexture,
  SimulatorProduct,
} from "../types/simulator.types";

const LOCAL_SNAPSHOT_EVENT = "fad-sim-local-snapshot";
const EMPTY_TEXTURES: Record<string, RenderedSurfaceTexture> = {};

let cachedRawSnapshot: string | null = null;
let cachedParsedMeta: ReturnType<typeof readLocalSimulationMetadata> = null;

function subscribeLocalSnapshot(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(LOCAL_SNAPSHOT_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(LOCAL_SNAPSHOT_EVENT, handler);
  };
}

function getLocalSnapshotMeta() {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem("fad-simulator-snapshot-v1");
  if (raw === cachedRawSnapshot) return cachedParsedMeta;
  cachedRawSnapshot = raw;
  cachedParsedMeta = readLocalSimulationMetadata();
  return cachedParsedMeta;
}

function getServerSnapshotMeta() {
  return null;
}

export function useSimulator(
  products: SimulatorProduct[],
  initialProductSlug?: string,
  initialColor?: string,
) {
  const photo = useSimulatorStore((s) => s.photo);
  const surfaces = useSimulatorStore((s) => s.surfaces);
  const activeProductSlug = useSimulatorStore((s) => s.activeProductSlug);
  const openCVStatus = useSimulatorStore((s) => s.openCVStatus);
  const setOpenCVStatus = useSimulatorStore((s) => s.setOpenCVStatus);
  const setActiveProduct = useSimulatorStore((s) => s.setActiveProduct);
  const restoreSimulation = useSimulatorStore((s) => s.restoreSimulation);

  const [renderedTextures, setRenderedTextures] = useState<
    Record<string, RenderedSurfaceTexture>
  >(EMPTY_TEXTURES);
  const [isExporting, setIsExporting] = useState(false);
  const [isSavingLocal, setIsSavingLocal] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const savedMeta = useSyncExternalStore(
    subscribeLocalSnapshot,
    getLocalSnapshotMeta,
    getServerSnapshotMeta,
  );

  const cacheRef = useRef<Map<string, RenderedSurfaceTexture>>(new Map());

  // Pre-select product coming from /carreaux/[slug]?carreau=... without overwriting
  // an already selected product if user explicitly picked another one.
  useEffect(() => {
    if (!initialProductSlug || products.length === 0) return;
    const match = products.find((p) => p.slug === initialProductSlug);
    if (match && !activeProductSlug) {
      if (initialColor && match.motifs[0]) {
        setActiveProduct({
          ...match,
          motifs: [
            { ...match.motifs[0], defaultColor: initialColor },
            ...match.motifs.slice(1),
          ],
        });
      } else {
        setActiveProduct(match);
      }
    }
  }, [initialProductSlug, initialColor, products, activeProductSlug, setActiveProduct]);

  // Load OpenCV.js asynchronously on client mount without blocking UI
  useEffect(() => {
    let active = true;
    if (openCVStatus !== "idle") return;

    const timer = window.setTimeout(() => {
      if (!active) return;
      setOpenCVStatus("loading", null);
      loadOpenCV()
        .then(() => {
          if (active) setOpenCVStatus("ready", null);
        })
        .catch((err) => {
          if (!active) return;
          const msg =
            err instanceof Error
              ? err.message
              : "Échec de chargement d'OpenCV.js.";
          setOpenCVStatus("error", msg);
        });
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [openCVStatus, setOpenCVStatus]);

  const previewScale = useMemo(() => {
    if (!photo || photo.originalWidth <= 0) return 1;
    return photo.previewWidth / photo.originalWidth;
  }, [photo]);

  // Recompute warped surface textures ONLY when surface geometry/config/product or OpenCV status changes
  useEffect(() => {
    if (!photo || surfaces.length === 0) {
      return;
    }

    let cancelled = false;
    const cv = openCVStatus === "ready" ? getLoadedOpenCV() : null;
    const activeIds = new Set(surfaces.map((s) => s.id));
    for (const cachedId of cacheRef.current.keys()) {
      if (!activeIds.has(cachedId)) cacheRef.current.delete(cachedId);
    }

    async function compute() {
      if (!photo) return;
      const nextMap: Record<string, RenderedSurfaceTexture> = {};

      for (const surface of surfaces) {
        if (surface.points.length < 3) continue;
        const product =
          products.find((p) => p.slug === surface.carreauSlug) ?? products[0];
        if (!product) continue;

        const sig = buildSurfaceRenderSignature(
          surface,
          product,
          previewScale,
          Boolean(cv),
        );
        const cached = cacheRef.current.get(surface.id);
        if (cached && cached.signature === sig) {
          nextMap[surface.id] = cached;
          continue;
        }

        const rendered = await renderSurfaceTexture({
          surface,
          product,
          imageWidth: photo.originalWidth,
          imageHeight: photo.originalHeight,
          renderScale: previewScale,
          cv,
          patternResolution: 1024,
        });

        if (cancelled) return;
        cacheRef.current.set(surface.id, rendered);
        nextMap[surface.id] = rendered;
      }

      if (!cancelled) {
        setRenderedTextures(nextMap);
      }
    }

    void compute();
    return () => {
      cancelled = true;
    };
  }, [photo, surfaces, products, previewScale, openCVStatus]);

  const activeTextures =
    !photo || surfaces.length === 0 ? EMPTY_TEXTURES : renderedTextures;

  const exportPng = useCallback(async () => {
    if (!photo) return;
    setIsExporting(true);
    setFeedback(null);
    try {
      const cv = getLoadedOpenCV();
      const dataUrl = await exportSimulationToPng({
        photo,
        surfaces,
        products,
        cv,
      });
      const baseName = photo.name.replace(/\.[^.]+$/, "") || "simulation";
      triggerPngDownload(dataUrl, `${baseName}-floor-and-design.png`);
      setFeedback("Image PNG exportée.");
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Échec de l'export PNG.",
      );
    } finally {
      setIsExporting(false);
    }
  }, [photo, surfaces, products]);

  const saveLocal = useCallback(async () => {
    if (!photo) return;
    setIsSavingLocal(true);
    setFeedback(null);
    try {
      await saveSimulationLocally({
        photo,
        surfaces,
        activeProductSlug,
      });
      window.dispatchEvent(new Event(LOCAL_SNAPSHOT_EVENT));
      setFeedback("Simulation enregistrée dans ce navigateur.");
    } catch (err) {
      setFeedback(
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer localement.",
      );
    } finally {
      setIsSavingLocal(false);
    }
  }, [photo, surfaces, activeProductSlug]);

  const restoreLocal = useCallback(async () => {
    setFeedback(null);
    try {
      const restored = await loadLocalSimulation();
      if (!restored) {
        setFeedback("Aucune simulation locale trouvée.");
        return;
      }
      restoreSimulation(restored);
      setFeedback("Simulation restaurée.");
    } catch {
      setFeedback("Impossible de restaurer la simulation.");
    }
  }, [restoreSimulation]);

  return {
    renderedTextures: activeTextures,
    isExporting,
    isSavingLocal,
    feedback,
    savedMeta,
    exportPng,
    saveLocal,
    restoreLocal,
  };
}
