export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_UPLOAD_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB
export const MAX_PREVIEW_DIMENSION = 1600;

export function validateImageFile(file: File): string | null {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
    )
  ) {
    return "Format non pris en charge. Utilisez un fichier JPG, PNG ou WebP.";
  }
  if (file.size <= 0) {
    return "Le fichier image est vide.";
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return "L'image dépasse la taille maximale autorisée (15 Mo).";
  }
  return null;
}

export function computeTargetDimensions(
  width: number,
  height: number,
  maxDimension: number,
): { width: number; height: number; scale: number } {
  if (width <= 0 || height <= 0) {
    return { width: 1, height: 1, scale: 1 };
  }
  const longest = Math.max(width, height);
  if (longest <= maxDimension) {
    return { width, height, scale: 1 };
  }
  const scale = maxDimension / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    scale,
  };
}

/** Recolor a hex string inside inline SVG markup safely. */
export function recolorSvg(svg: string, fromColor?: string, toColor?: string): string {
  if (!fromColor || !toColor || fromColor.toLowerCase() === toColor.toLowerCase()) {
    return svg;
  }
  return svg.split(fromColor).join(toColor);
}

/** Load an HTMLImageElement from URL/data URL with CORS support. */
export function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith("data:") && !src.startsWith("blob:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Impossible de charger l'image."));
    img.src = src;
  });
}
