import type { OpenCVInstance } from "../opencv/opencvLoader";
import type {
  PerspectiveQuad,
  PhotoAsset,
  RenderedSurfaceTexture,
  SimulatorProduct,
  SimulatorSurface,
} from "../types/simulator.types";
import {
  getPolygonBoundingBox,
  scalePoint,
  translatePoints,
} from "../utils/coordinates";
import { loadHtmlImage } from "../utils/imageProcessing";
import {
  clipFlatPatternFallback,
  warpTextureWithOpenCV,
} from "./PerspectiveEngine";
import { buildPatternSignature, buildTilePatternCanvas } from "./TextureEngine";

export function buildSurfaceRenderSignature(
  surface: SimulatorSurface,
  product: SimulatorProduct,
  renderScale: number,
  hasOpenCV: boolean,
): string {
  const patternSig = buildPatternSignature(
    product,
    surface.tileConfig,
    1024,
    1024,
  );
  const pts = surface.points
    .map((p) => `${Math.round(p.x * 10)}:${Math.round(p.y * 10)}`)
    .join(",");
  const quad = surface.perspectiveQuad
    .map((p) => `${Math.round(p.x * 10)}:${Math.round(p.y * 10)}`)
    .join(",");
  return `${patternSig}|pts=${pts}|quad=${quad}|scale=${renderScale.toFixed(4)}|cv=${hasOpenCV}`;
}

/**
 * Render a single surface's warped & masked tile texture inside its tight
 * bounding box in preview coordinates (avoids warping full 4K canvases on edits).
 */
export async function renderSurfaceTexture(params: {
  surface: SimulatorSurface;
  product: SimulatorProduct;
  imageWidth: number;
  imageHeight: number;
  renderScale: number;
  cv: OpenCVInstance | null;
  patternResolution?: number;
}): Promise<RenderedSurfaceTexture> {
  const {
    surface,
    product,
    imageWidth,
    imageHeight,
    renderScale,
    cv,
    patternResolution = 1024,
  } = params;

  // Compute tight bounding box in original image coordinates (covering both
  // polygon vertices and perspective handles).
  const bboxOriginal = getPolygonBoundingBox(
    [...surface.points, ...surface.perspectiveQuad],
    4,
    { width: imageWidth, height: imageHeight },
  );

  const targetW = Math.max(2, Math.round(bboxOriginal.width * renderScale));
  const targetH = Math.max(2, Math.round(bboxOriginal.height * renderScale));

  const localPolygon = translatePoints(
    surface.points,
    bboxOriginal.minX,
    bboxOriginal.minY,
  ).map((p) => scalePoint(p, renderScale));

  const localQuad = translatePoints(
    surface.perspectiveQuad,
    bboxOriginal.minX,
    bboxOriginal.minY,
  ).map((p) => scalePoint(p, renderScale)) as PerspectiveQuad;

  const patternCanvas = await buildTilePatternCanvas(
    product,
    surface.tileConfig,
    patternResolution,
    patternResolution,
  );

  const canvas = cv
    ? warpTextureWithOpenCV(
        cv,
        patternCanvas,
        localQuad,
        localPolygon,
        targetW,
        targetH,
      )
    : clipFlatPatternFallback(patternCanvas, localPolygon, targetW, targetH);

  return {
    surfaceId: surface.id,
    canvas,
    bbox: bboxOriginal,
    signature: buildSurfaceRenderSignature(
      surface,
      product,
      renderScale,
      Boolean(cv),
    ),
  };
}

/**
 * Export the final simulation at full original photograph resolution as PNG.
 * Uses the untouched original image + high-resolution warped surface textures.
 */
export async function exportSimulationToPng(params: {
  photo: PhotoAsset;
  surfaces: SimulatorSurface[];
  products: SimulatorProduct[];
  cv: OpenCVInstance | null;
}): Promise<string> {
  const { photo, surfaces, products, cv } = params;
  const originalImg = await loadHtmlImage(photo.originalUrl);

  const canvas = document.createElement("canvas");
  canvas.width = photo.originalWidth;
  canvas.height = photo.originalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Contexte Canvas 2D indisponible pour l'export PNG.");
  }

  ctx.drawImage(originalImg, 0, 0, photo.originalWidth, photo.originalHeight);

  // Limit per-surface export resolution multiplier to avoid browser OOM on huge 8K photos
  const maxExportDim = 2400;
  const longest = Math.max(photo.originalWidth, photo.originalHeight);
  const exportScale = longest > maxExportDim ? maxExportDim / longest : 1;

  for (const surface of surfaces) {
    if (surface.points.length < 3) continue;
    const product =
      products.find((p) => p.slug === surface.carreauSlug) ?? products[0];
    if (!product) continue;

    const rendered = await renderSurfaceTexture({
      surface,
      product,
      imageWidth: photo.originalWidth,
      imageHeight: photo.originalHeight,
      renderScale: exportScale,
      cv,
      patternResolution: 1280,
    });

    ctx.save();
    ctx.globalAlpha = surface.tileConfig.opacity;
    ctx.globalCompositeOperation = surface.tileConfig.blendMultiply
      ? "multiply"
      : "source-over";
    ctx.drawImage(
      rendered.canvas,
      rendered.bbox.minX,
      rendered.bbox.minY,
      rendered.bbox.width,
      rendered.bbox.height,
    );
    ctx.restore();
  }

  return canvas.toDataURL("image/png");
}
