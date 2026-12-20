import type { PhotoAsset } from "../types/simulator.types";
import {
  computeTargetDimensions,
  loadHtmlImage,
  MAX_PREVIEW_DIMENSION,
  validateImageFile,
} from "../utils/imageProcessing";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Lecture du fichier impossible."));
      }
    };
    reader.onerror = () => reject(new Error("Erreur lors de la lecture du fichier."));
    reader.readAsDataURL(file);
  });
}

function renderResizedDataUrl(
  img: HTMLImageElement,
  targetWidth: number,
  targetHeight: number,
  mimeType = "image/jpeg",
  quality = 0.9,
): string {
  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Contexte Canvas 2D indisponible.");
  }
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  return canvas.toDataURL(mimeType, quality);
}

/**
 * Prepare a customer room photograph for the simulator:
 * - Validates MIME type & size (JPG/PNG/WebP <= 15 MB)
 * - Detects original dimensions
 * - Keeps original photo intact for high-res PNG exports
 * - Builds an optimized preview image for smooth canvas interaction
 */
export async function preparePhotoFromFile(file: File): Promise<PhotoAsset> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const originalUrl = await readFileAsDataUrl(file);
  const img = await loadHtmlImage(originalUrl);
  const originalWidth = img.naturalWidth || img.width;
  const originalHeight = img.naturalHeight || img.height;

  if (originalWidth <= 0 || originalHeight <= 0) {
    throw new Error("Dimensions de l'image invalides.");
  }

  const previewDims = computeTargetDimensions(
    originalWidth,
    originalHeight,
    MAX_PREVIEW_DIMENSION,
  );

  const previewUrl =
    previewDims.scale < 1
      ? renderResizedDataUrl(img, previewDims.width, previewDims.height)
      : originalUrl;

  return {
    id:
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `photo_${Date.now()}`,
    name: file.name,
    previewUrl,
    originalUrl,
    originalWidth,
    originalHeight,
    previewWidth: previewDims.width,
    previewHeight: previewDims.height,
  };
}

/**
 * Build a compact JPEG data URL for optional browser localStorage snapshot persistence.
 */
export async function createCompactSnapshotPhoto(
  originalUrl: string,
  maxDimension = 960,
): Promise<string> {
  const img = await loadHtmlImage(originalUrl);
  const dims = computeTargetDimensions(
    img.naturalWidth || img.width,
    img.naturalHeight || img.height,
    maxDimension,
  );
  return renderResizedDataUrl(img, dims.width, dims.height, "image/jpeg", 0.78);
}
