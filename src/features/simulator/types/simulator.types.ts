import type { CurrencyCode } from "@/lib/tile-calculator";

export type Point2D = {
  x: number;
  y: number;
};

export type PerspectiveQuad = [Point2D, Point2D, Point2D, Point2D];

export type SurfaceType = "floor" | "wall";

export type SimulatorTool = "select" | "floor" | "wall";

export type OpenCVStatus = "idle" | "loading" | "ready" | "error";

export type SimulatorMotif = {
  id: string;
  name: string;
  svg?: string;
  svgUrl?: string;
  defaultColor: string;
  palette: string[];
};

export type SimulatorProduct = {
  slug: string;
  title: string;
  story: string;
  widthCm: number;
  heightCm: number;
  pricePerM2: number;
  currency?: CurrencyCode;
  svg?: string;
  imageUrl?: string;
  motifs: SimulatorMotif[];
};

export type TileConfig = {
  tileWidthCm: number;
  tileHeightCm: number;
  scale: number;
  rotationDeg: number;
  groutWidthPx: number;
  groutColor: string;
  opacity: number;
  blendMultiply: boolean;
  motifColor?: string;
};

export type SimulatorSurface = {
  id: string;
  name: string;
  type: SurfaceType;
  /** Polygon vertices in ORIGINAL image pixel coordinates */
  points: Point2D[];
  /** 4 perspective reference corners [TL, TR, BR, BL] in ORIGINAL image coordinates */
  perspectiveQuad: PerspectiveQuad;
  /** True when user manually adjusted perspective corners on a >4-vertex polygon */
  customPerspective: boolean;
  carreauSlug: string | null;
  tileConfig: TileConfig;
};

export type PhotoAsset = {
  id: string;
  name: string;
  /** Preview object URL or data URL used for canvas rendering */
  previewUrl: string;
  /** Original image data/object URL preserved for high-res PNG export */
  originalUrl: string;
  originalWidth: number;
  originalHeight: number;
  previewWidth: number;
  previewHeight: number;
  /** Optional public/signed URL when uploaded to Supabase Storage */
  storageUrl?: string;
};

export type BoundingBox = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
};

export type RenderedSurfaceTexture = {
  surfaceId: string;
  canvas: HTMLCanvasElement;
  bbox: BoundingBox;
  signature: string;
};

export type SavedSimulationSnapshot = {
  version: 1;
  savedAt: string;
  photoName: string;
  photoDataUrl: string;
  originalWidth: number;
  originalHeight: number;
  surfaces: SimulatorSurface[];
  activeProductSlug: string | null;
};
