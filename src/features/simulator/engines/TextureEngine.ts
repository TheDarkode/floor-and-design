import type { SimulatorProduct, TileConfig } from "../types/simulator.types";
import { loadHtmlImage, recolorSvg } from "../utils/imageProcessing";

const imageCache = new Map<string, Promise<HTMLImageElement>>();
const patternCache = new Map<string, HTMLCanvasElement>();
const MAX_PATTERN_CACHE = 24;

function getTileSourceUrl(
  product: SimulatorProduct,
  motifColor?: string,
): string | null {
  const primaryMotif = product.motifs[0];
  const rawSvg = primaryMotif?.svg ?? product.svg;
  if (rawSvg) {
    const recolored = recolorSvg(
      rawSvg,
      primaryMotif?.defaultColor,
      motifColor,
    );
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(recolored)}`;
  }
  return primaryMotif?.svgUrl ?? product.imageUrl ?? null;
}

function loadCachedImage(src: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(src);
  if (existing) return existing;
  const promise = loadHtmlImage(src).catch((err) => {
    imageCache.delete(src);
    throw err;
  });
  imageCache.set(src, promise);
  return promise;
}

export function buildPatternSignature(
  product: SimulatorProduct,
  config: TileConfig,
  width: number,
  height: number,
): string {
  return [
    product.slug,
    config.tileWidthCm,
    config.tileHeightCm,
    config.scale,
    config.rotationDeg,
    config.groutWidthPx,
    config.groutColor,
    config.motifColor ?? "",
    width,
    height,
  ].join("|");
}

/**
 * Generate a flat repeating tile grid canvas (never stretching a single tile).
 * Supports real cm dimensions, scale, rotation, grout width & grout color.
 */
export async function buildTilePatternCanvas(
  product: SimulatorProduct,
  config: TileConfig,
  patternWidth = 1024,
  patternHeight = 1024,
): Promise<HTMLCanvasElement> {
  const signature = buildPatternSignature(
    product,
    config,
    patternWidth,
    patternHeight,
  );
  const cached = patternCache.get(signature);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = patternWidth;
  canvas.height = patternHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D indisponible pour générer la texture.");
  }

  // Grout background
  ctx.fillStyle = config.groutColor || "#d6cec2";
  ctx.fillRect(0, 0, patternWidth, patternHeight);

  const src = getTileSourceUrl(product, config.motifColor);
  const pxPerCm = 3.2 * Math.max(0.25, config.scale);
  const tileW = Math.max(12, config.tileWidthCm * pxPerCm);
  const tileH = Math.max(12, config.tileHeightCm * pxPerCm);
  const grout = Math.max(0, config.groutWidthPx);
  const stepX = tileW + grout;
  const stepY = tileH + grout;

  let tileImage: HTMLImageElement | null = null;
  if (src) {
    tileImage = await loadCachedImage(src);
  }

  ctx.save();
  ctx.translate(patternWidth / 2, patternHeight / 2);
  ctx.rotate((config.rotationDeg * Math.PI) / 180);

  // Cover full rotated diagonal so corners never expose unfilled background
  const diag = Math.ceil(Math.hypot(patternWidth, patternHeight));
  const startX = -diag / 2 - stepX;
  const startY = -diag / 2 - stepY;
  const endX = diag / 2 + stepX;
  const endY = diag / 2 + stepY;

  for (let y = startY; y < endY; y += stepY) {
    for (let x = startX; x < endX; x += stepX) {
      if (tileImage) {
        ctx.drawImage(tileImage, x, y, tileW, tileH);
      } else {
        ctx.fillStyle = "#e8dcc8";
        ctx.fillRect(x, y, tileW, tileH);
      }
    }
  }
  ctx.restore();

  if (patternCache.size >= MAX_PATTERN_CACHE) {
    const oldestKey = patternCache.keys().next().value;
    if (oldestKey) patternCache.delete(oldestKey);
  }
  patternCache.set(signature, canvas);
  return canvas;
}
