"use client";

import { createCompactSnapshotPhoto } from "../engines/PhotoEngine";
import type {
  PhotoAsset,
  SavedSimulationSnapshot,
  SimulatorSurface,
} from "../types/simulator.types";
import { loadHtmlImage } from "../utils/imageProcessing";

const LOCAL_STORAGE_KEY = "fad-simulator-snapshot-v1";

/**
 * Save current visitor simulation locally in browser `localStorage`
 * (no customer account required).
 */
export async function saveSimulationLocally(params: {
  photo: PhotoAsset;
  surfaces: SimulatorSurface[];
  activeProductSlug: string | null;
}): Promise<SavedSimulationSnapshot> {
  if (typeof window === "undefined") {
    throw new Error("Sauvegarde locale disponible uniquement dans le navigateur.");
  }

  const compactPhoto = await createCompactSnapshotPhoto(
    params.photo.originalUrl,
    960,
  );

  const snapshot: SavedSimulationSnapshot = {
    version: 1,
    savedAt: new Date().toISOString(),
    photoName: params.photo.name,
    photoDataUrl: compactPhoto,
    originalWidth: params.photo.originalWidth,
    originalHeight: params.photo.originalHeight,
    surfaces: params.surfaces,
    activeProductSlug: params.activeProductSlug,
  };

  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    throw new Error(
      "Espace de stockage navigateur insuffisant pour enregistrer cette photo.",
    );
  }

  return snapshot;
}

export function readLocalSimulationMetadata(): {
  savedAt: string;
  photoName: string;
  surfaceCount: number;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedSimulationSnapshot>;
    if (
      parsed.version !== 1 ||
      typeof parsed.photoDataUrl !== "string" ||
      !Array.isArray(parsed.surfaces)
    ) {
      return null;
    }
    return {
      savedAt: parsed.savedAt ?? "",
      photoName: parsed.photoName ?? "Simulation sauvegardée",
      surfaceCount: parsed.surfaces.length,
    };
  } catch {
    return null;
  }
}

export async function loadLocalSimulation(): Promise<{
  photo: PhotoAsset;
  surfaces: SimulatorSurface[];
  activeProductSlug: string | null;
} | null> {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!raw) return null;

  const parsed = JSON.parse(raw) as SavedSimulationSnapshot;
  if (parsed.version !== 1 || !parsed.photoDataUrl) {
    return null;
  }

  const img = await loadHtmlImage(parsed.photoDataUrl);
  const previewWidth = img.naturalWidth || img.width;
  const previewHeight = img.naturalHeight || img.height;

  const photo: PhotoAsset = {
    id: `restored_${Date.now()}`,
    name: parsed.photoName || "Simulation restaurée",
    previewUrl: parsed.photoDataUrl,
    originalUrl: parsed.photoDataUrl,
    originalWidth: parsed.originalWidth || previewWidth,
    originalHeight: parsed.originalHeight || previewHeight,
    previewWidth,
    previewHeight,
  };

  return {
    photo,
    surfaces: parsed.surfaces ?? [],
    activeProductSlug: parsed.activeProductSlug ?? null,
  };
}

export function clearLocalSimulation(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(LOCAL_STORAGE_KEY);
}

export function triggerPngDownload(dataUrl: string, filename: string): void {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
