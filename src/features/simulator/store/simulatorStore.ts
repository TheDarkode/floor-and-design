"use client";

import { create } from "zustand";
import type {
  OpenCVStatus,
  PerspectiveQuad,
  PhotoAsset,
  Point2D,
  SimulatorProduct,
  SimulatorSurface,
  SimulatorTool,
  SurfaceType,
  TileConfig,
} from "../types/simulator.types";
import {
  clampPointToImage,
  derivePerspectiveQuad,
  orderQuadPoints,
} from "../utils/coordinates";

const MAX_HISTORY = 30;

export function createDefaultTileConfig(
  product?: SimulatorProduct | null,
): TileConfig {
  return {
    tileWidthCm: product?.widthCm ?? 20,
    tileHeightCm: product?.heightCm ?? 20,
    scale: 1,
    rotationDeg: 0,
    groutWidthPx: 2,
    groutColor: "#d6cec2",
    opacity: 0.92,
    blendMultiply: true,
    motifColor: product?.motifs[0]?.defaultColor,
  };
}

function cloneSurfaces(surfaces: SimulatorSurface[]): SimulatorSurface[] {
  return surfaces.map((s) => ({
    ...s,
    points: s.points.map((p) => ({ ...p })),
    perspectiveQuad: [
      { ...s.perspectiveQuad[0] },
      { ...s.perspectiveQuad[1] },
      { ...s.perspectiveQuad[2] },
      { ...s.perspectiveQuad[3] },
    ],
    tileConfig: { ...s.tileConfig },
  }));
}

type SimulatorState = {
  // Persistent simulation data
  photo: PhotoAsset | null;
  surfaces: SimulatorSurface[];
  activeProductSlug: string | null;

  // Undo / redo stacks (snapshots of surfaces)
  past: SimulatorSurface[][];
  future: SimulatorSurface[][];

  // Ephemeral UI / interaction state
  activeTool: SimulatorTool;
  selectedSurfaceId: string | null;
  draftPoints: Point2D[];
  zoom: number;
  pan: Point2D;
  compareMode: boolean;
  compareSplit: number; // 0..1
  openCVStatus: OpenCVStatus;
  openCVError: string | null;
  isUploadingPhoto: boolean;
  uploadError: string | null;

  // Actions
  setPhoto: (photo: PhotoAsset | null) => void;
  setUploadState: (uploading: boolean, error?: string | null) => void;
  setOpenCVStatus: (status: OpenCVStatus, error?: string | null) => void;
  setTool: (tool: SimulatorTool) => void;
  selectSurface: (id: string | null) => void;
  setActiveProduct: (product: SimulatorProduct) => void;

  // Drawing polygon actions
  addDraftPoint: (point: Point2D) => void;
  popDraftPoint: () => void;
  cancelDraft: () => void;
  commitDraftSurface: (type: SurfaceType, product?: SimulatorProduct | null) => void;

  // Surface editing actions
  updateSurfaceVertex: (
    surfaceId: string,
    vertexIndex: number,
    point: Point2D,
    commitHistory?: boolean,
  ) => void;
  updatePerspectiveCorner: (
    surfaceId: string,
    cornerIndex: 0 | 1 | 2 | 3,
    point: Point2D,
    commitHistory?: boolean,
  ) => void;
  moveSurface: (
    surfaceId: string,
    dx: number,
    dy: number,
    commitHistory?: boolean,
  ) => void;
  pushHistoryCheckpoint: () => void;
  deleteSurface: (surfaceId: string) => void;
  assignProductToSurface: (surfaceId: string, product: SimulatorProduct) => void;
  updateSurfaceTileConfig: (
    surfaceId: string,
    patch: Partial<TileConfig>,
    commitHistory?: boolean,
  ) => void;
  resetSurfacePerspective: (surfaceId: string) => void;

  // View & comparison controls
  setZoom: (zoom: number) => void;
  setPan: (pan: Point2D) => void;
  resetView: () => void;
  setCompareMode: (enabled: boolean) => void;
  setCompareSplit: (ratio: number) => void;

  // History & session restore
  undo: () => void;
  redo: () => void;
  restoreSimulation: (payload: {
    photo: PhotoAsset;
    surfaces: SimulatorSurface[];
    activeProductSlug: string | null;
  }) => void;
  clearAll: () => void;
};

function createSurfaceId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `surf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useSimulatorStore = create<SimulatorState>((set) => ({
  photo: null,
  surfaces: [],
  activeProductSlug: null,
  past: [],
  future: [],

  activeTool: "floor",
  selectedSurfaceId: null,
  draftPoints: [],
  zoom: 1,
  pan: { x: 0, y: 0 },
  compareMode: false,
  compareSplit: 0.5,
  openCVStatus: "idle",
  openCVError: null,
  isUploadingPhoto: false,
  uploadError: null,

  setPhoto: (photo) =>
    set({
      photo,
      surfaces: [],
      past: [],
      future: [],
      draftPoints: [],
      selectedSurfaceId: null,
      zoom: 1,
      pan: { x: 0, y: 0 },
      compareMode: false,
      uploadError: null,
    }),

  setUploadState: (isUploadingPhoto, uploadError = null) =>
    set({ isUploadingPhoto, uploadError }),

  setOpenCVStatus: (openCVStatus, openCVError = null) =>
    set({ openCVStatus, openCVError }),

  setTool: (activeTool) =>
    set((state) => ({
      activeTool,
      draftPoints: activeTool === state.activeTool ? state.draftPoints : [],
    })),

  selectSurface: (selectedSurfaceId) => set({ selectedSurfaceId }),

  setActiveProduct: (product) =>
    set((state) => {
      // If a surface is selected, assign the product to it while preserving
      // user's existing grout/scale/rotation/opacity settings.
      if (!state.selectedSurfaceId) {
        return { activeProductSlug: product.slug };
      }
      const nextPast = [...state.past, cloneSurfaces(state.surfaces)].slice(
        -MAX_HISTORY,
      );
      return {
        activeProductSlug: product.slug,
        past: nextPast,
        future: [],
        surfaces: state.surfaces.map((s) =>
          s.id === state.selectedSurfaceId
            ? {
                ...s,
                carreauSlug: product.slug,
                tileConfig: {
                  ...s.tileConfig,
                  tileWidthCm: product.widthCm,
                  tileHeightCm: product.heightCm,
                  motifColor: product.motifs[0]?.defaultColor,
                },
              }
            : s,
        ),
      };
    }),

  addDraftPoint: (point) =>
    set((state) => ({
      draftPoints: [...state.draftPoints, point],
    })),

  popDraftPoint: () =>
    set((state) => ({
      draftPoints: state.draftPoints.slice(0, -1),
    })),

  cancelDraft: () => set({ draftPoints: [] }),

  commitDraftSurface: (type, product) =>
    set((state) => {
      if (state.draftPoints.length < 3) return state;

      const countOfType = state.surfaces.filter((s) => s.type === type).length;
      const label = type === "floor" ? "Sol" : "Mur";
      const points = state.draftPoints.map((p) => ({ ...p }));
      const newSurface: SimulatorSurface = {
        id: createSurfaceId(),
        name: `${label} ${countOfType + 1}`,
        type,
        points,
        perspectiveQuad: derivePerspectiveQuad(points),
        customPerspective: false,
        carreauSlug: product?.slug ?? state.activeProductSlug,
        tileConfig: createDefaultTileConfig(product),
      };

      const nextPast = [...state.past, cloneSurfaces(state.surfaces)].slice(
        -MAX_HISTORY,
      );

      return {
        surfaces: [...state.surfaces, newSurface],
        selectedSurfaceId: newSurface.id,
        draftPoints: [],
        activeTool: "select",
        past: nextPast,
        future: [],
      };
    }),

  pushHistoryCheckpoint: () =>
    set((state) => ({
      past: [...state.past, cloneSurfaces(state.surfaces)].slice(-MAX_HISTORY),
      future: [],
    })),

  updateSurfaceVertex: (surfaceId, vertexIndex, point, commitHistory = false) =>
    set((state) => {
      const photo = state.photo;
      const clamped = photo
        ? clampPointToImage(point, photo.originalWidth, photo.originalHeight)
        : point;
      const past = commitHistory
        ? [...state.past, cloneSurfaces(state.surfaces)].slice(-MAX_HISTORY)
        : state.past;

      return {
        past,
        future: commitHistory ? [] : state.future,
        surfaces: state.surfaces.map((s) => {
          if (s.id !== surfaceId) return s;
          const nextPoints = s.points.map((p, idx) =>
            idx === vertexIndex ? clamped : p,
          );
          const nextQuad =
            nextPoints.length === 4 && !s.customPerspective
              ? orderQuadPoints(nextPoints)
              : s.customPerspective
                ? s.perspectiveQuad
                : derivePerspectiveQuad(nextPoints);
          return {
            ...s,
            points: nextPoints,
            perspectiveQuad: nextQuad,
          };
        }),
      };
    }),

  updatePerspectiveCorner: (
    surfaceId,
    cornerIndex,
    point,
    commitHistory = false,
  ) =>
    set((state) => {
      const photo = state.photo;
      const clamped = photo
        ? clampPointToImage(point, photo.originalWidth, photo.originalHeight)
        : point;
      const past = commitHistory
        ? [...state.past, cloneSurfaces(state.surfaces)].slice(-MAX_HISTORY)
        : state.past;

      return {
        past,
        future: commitHistory ? [] : state.future,
        surfaces: state.surfaces.map((s) => {
          if (s.id !== surfaceId) return s;
          const nextQuad = [...s.perspectiveQuad] as PerspectiveQuad;
          nextQuad[cornerIndex] = clamped;
          return {
            ...s,
            perspectiveQuad: nextQuad,
            customPerspective: true,
          };
        }),
      };
    }),

  moveSurface: (surfaceId, dx, dy, commitHistory = false) =>
    set((state) => {
      const photo = state.photo;
      const past = commitHistory
        ? [...state.past, cloneSurfaces(state.surfaces)].slice(-MAX_HISTORY)
        : state.past;

      return {
        past,
        future: commitHistory ? [] : state.future,
        surfaces: state.surfaces.map((s) => {
          if (s.id !== surfaceId) return s;
          const shift = (p: Point2D): Point2D => {
            const moved = { x: p.x + dx, y: p.y + dy };
            return photo
              ? clampPointToImage(moved, photo.originalWidth, photo.originalHeight)
              : moved;
          };
          return {
            ...s,
            points: s.points.map(shift),
            perspectiveQuad: [
              shift(s.perspectiveQuad[0]),
              shift(s.perspectiveQuad[1]),
              shift(s.perspectiveQuad[2]),
              shift(s.perspectiveQuad[3]),
            ],
          };
        }),
      };
    }),

  deleteSurface: (surfaceId) =>
    set((state) => {
      const nextPast = [...state.past, cloneSurfaces(state.surfaces)].slice(
        -MAX_HISTORY,
      );
      return {
        surfaces: state.surfaces.filter((s) => s.id !== surfaceId),
        selectedSurfaceId:
          state.selectedSurfaceId === surfaceId ? null : state.selectedSurfaceId,
        past: nextPast,
        future: [],
      };
    }),

  assignProductToSurface: (surfaceId, product) =>
    set((state) => {
      const nextPast = [...state.past, cloneSurfaces(state.surfaces)].slice(
        -MAX_HISTORY,
      );
      return {
        activeProductSlug: product.slug,
        past: nextPast,
        future: [],
        surfaces: state.surfaces.map((s) =>
          s.id === surfaceId
            ? {
                ...s,
                carreauSlug: product.slug,
                tileConfig: {
                  ...s.tileConfig,
                  tileWidthCm: product.widthCm,
                  tileHeightCm: product.heightCm,
                  motifColor: product.motifs[0]?.defaultColor,
                },
              }
            : s,
        ),
      };
    }),

  updateSurfaceTileConfig: (surfaceId, patch, commitHistory = false) =>
    set((state) => {
      const past = commitHistory
        ? [...state.past, cloneSurfaces(state.surfaces)].slice(-MAX_HISTORY)
        : state.past;
      return {
        past,
        future: commitHistory ? [] : state.future,
        surfaces: state.surfaces.map((s) =>
          s.id === surfaceId
            ? { ...s, tileConfig: { ...s.tileConfig, ...patch } }
            : s,
        ),
      };
    }),

  resetSurfacePerspective: (surfaceId) =>
    set((state) => {
      const nextPast = [...state.past, cloneSurfaces(state.surfaces)].slice(
        -MAX_HISTORY,
      );
      return {
        past: nextPast,
        future: [],
        surfaces: state.surfaces.map((s) =>
          s.id === surfaceId
            ? {
                ...s,
                perspectiveQuad: derivePerspectiveQuad(s.points),
                customPerspective: false,
              }
            : s,
        ),
      };
    }),

  setZoom: (zoom) => set({ zoom: Math.min(4, Math.max(0.5, zoom)) }),
  setPan: (pan) => set({ pan }),
  resetView: () => set({ zoom: 1, pan: { x: 0, y: 0 } }),
  setCompareMode: (compareMode) => set({ compareMode }),
  setCompareSplit: (compareSplit) =>
    set({ compareSplit: Math.min(1, Math.max(0, compareSplit)) }),

  undo: () =>
    set((state) => {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      const nextPast = state.past.slice(0, -1);
      const nextFuture = [cloneSurfaces(state.surfaces), ...state.future].slice(
        0,
        MAX_HISTORY,
      );
      const stillSelected = previous.some(
        (s) => s.id === state.selectedSurfaceId,
      );
      return {
        surfaces: previous,
        past: nextPast,
        future: nextFuture,
        selectedSurfaceId: stillSelected ? state.selectedSurfaceId : null,
      };
    }),

  redo: () =>
    set((state) => {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      const nextFuture = state.future.slice(1);
      const nextPast = [...state.past, cloneSurfaces(state.surfaces)].slice(
        -MAX_HISTORY,
      );
      const stillSelected = next.some((s) => s.id === state.selectedSurfaceId);
      return {
        surfaces: next,
        past: nextPast,
        future: nextFuture,
        selectedSurfaceId: stillSelected ? state.selectedSurfaceId : null,
      };
    }),

  restoreSimulation: ({ photo, surfaces, activeProductSlug }) =>
    set({
      photo,
      surfaces: cloneSurfaces(surfaces),
      activeProductSlug,
      selectedSurfaceId: surfaces[0]?.id ?? null,
      past: [],
      future: [],
      draftPoints: [],
      zoom: 1,
      pan: { x: 0, y: 0 },
      compareMode: false,
    }),

  clearAll: () =>
    set({
      photo: null,
      surfaces: [],
      past: [],
      future: [],
      draftPoints: [],
      selectedSurfaceId: null,
      zoom: 1,
      pan: { x: 0, y: 0 },
      compareMode: false,
    }),
}));

export function getActiveProductForSurface(
  products: SimulatorProduct[],
  slug: string | null,
): SimulatorProduct | undefined {
  if (!slug) return products[0];
  return products.find((p) => p.slug === slug) ?? products[0];
}

// Re-export helper so callers can check surface availability cleanly
export function hasUndo(state: Pick<SimulatorState, "past">): boolean {
  return state.past.length > 0;
}

export function hasRedo(state: Pick<SimulatorState, "future">): boolean {
  return state.future.length > 0;
}
