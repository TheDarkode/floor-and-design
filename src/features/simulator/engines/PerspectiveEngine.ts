import type { OpenCVInstance } from "../opencv/opencvLoader";
import type { PerspectiveQuad, Point2D } from "../types/simulator.types";

/**
 * Clip any source canvas using an arbitrary N-point polygon mask.
 * Keeps pixels strictly inside the polygon and transparent outside so the
 * original photograph remains untouched around furniture, walls, or trims.
 */
function clipCanvasToPolygon(
  sourceCanvas: HTMLCanvasElement,
  localPolygon: Point2D[],
  width: number,
  height: number,
): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const ctx = out.getContext("2d");
  if (!ctx) {
    throw new Error("Contexte Canvas 2D indisponible pour le masquage.");
  }

  if (localPolygon.length >= 3) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(localPolygon[0].x, localPolygon[0].y);
    for (let i = 1; i < localPolygon.length; i++) {
      ctx.lineTo(localPolygon[i].x, localPolygon[i].y);
    }
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(sourceCanvas, 0, 0);
    ctx.restore();
  }

  return out;
}

/**
 * Warp a flat repeating tile pattern into 4-point perspective using OpenCV.js
 * (`getPerspectiveTransform` + `warpPerspective`), then clip it cleanly to the
 * complete N-point polygon mask.
 *
 * All OpenCV `cv.Mat` instances are explicitly deleted in `finally` to prevent
 * WASM heap leaks.
 */
export function warpTextureWithOpenCV(
  cv: OpenCVInstance,
  patternCanvas: HTMLCanvasElement,
  localQuad: PerspectiveQuad,
  localPolygon: Point2D[],
  outputWidth: number,
  outputHeight: number,
): HTMLCanvasElement {
  const safeW = Math.max(2, Math.round(outputWidth));
  const safeH = Math.max(2, Math.round(outputHeight));
  const srcW = patternCanvas.width;
  const srcH = patternCanvas.height;

  const patternCtx = patternCanvas.getContext("2d");
  if (!patternCtx) {
    throw new Error("Contexte 2D indisponible sur la texture source.");
  }
  const imageData = patternCtx.getImageData(0, 0, srcW, srcH);

  let srcMat: ReturnType<typeof cv.matFromImageData> | null = null;
  let srcTri: ReturnType<typeof cv.matFromArray> | null = null;
  let dstTri: ReturnType<typeof cv.matFromArray> | null = null;
  let transformMatrix: ReturnType<typeof cv.getPerspectiveTransform> | null = null;
  let warpedMat: InstanceType<typeof cv.Mat> | null = null;

  try {
    srcMat = cv.matFromImageData(imageData);
    srcTri = cv.matFromArray(4, 1, cv.CV_32FC2, [
      0,
      0,
      srcW,
      0,
      srcW,
      srcH,
      0,
      srcH,
    ]);
    dstTri = cv.matFromArray(4, 1, cv.CV_32FC2, [
      localQuad[0].x,
      localQuad[0].y,
      localQuad[1].x,
      localQuad[1].y,
      localQuad[2].x,
      localQuad[2].y,
      localQuad[3].x,
      localQuad[3].y,
    ]);

    transformMatrix = cv.getPerspectiveTransform(srcTri, dstTri);
    warpedMat = new cv.Mat();

    cv.warpPerspective(
      srcMat,
      warpedMat,
      transformMatrix,
      new cv.Size(safeW, safeH),
      cv.INTER_LINEAR,
      cv.BORDER_CONSTANT,
      new cv.Scalar(0, 0, 0, 0),
    );

    const warpedCanvas = document.createElement("canvas");
    warpedCanvas.width = safeW;
    warpedCanvas.height = safeH;
    const warpedCtx = warpedCanvas.getContext("2d");
    if (!warpedCtx) {
      throw new Error("Contexte 2D indisponible après transformation perspective.");
    }

    const outData = new ImageData(
      new Uint8ClampedArray(warpedMat.data),
      warpedMat.cols,
      warpedMat.rows,
    );
    warpedCtx.putImageData(outData, 0, 0);

    return clipCanvasToPolygon(warpedCanvas, localPolygon, safeW, safeH);
  } finally {
    srcMat?.delete();
    srcTri?.delete();
    dstTri?.delete();
    transformMatrix?.delete();
    warpedMat?.delete();
  }
}

/**
 * Graceful non-perspective polygon fallback used only while OpenCV.js is still
 * loading or if OpenCV initialization fails.
 */
export function clipFlatPatternFallback(
  patternCanvas: HTMLCanvasElement,
  localPolygon: Point2D[],
  outputWidth: number,
  outputHeight: number,
): HTMLCanvasElement {
  const safeW = Math.max(2, Math.round(outputWidth));
  const safeH = Math.max(2, Math.round(outputHeight));
  const scaled = document.createElement("canvas");
  scaled.width = safeW;
  scaled.height = safeH;
  const ctx = scaled.getContext("2d");
  if (ctx) {
    ctx.drawImage(patternCanvas, 0, 0, safeW, safeH);
  }
  return clipCanvasToPolygon(scaled, localPolygon, safeW, safeH);
}
