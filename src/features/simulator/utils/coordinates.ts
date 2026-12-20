import type {
  BoundingBox,
  PerspectiveQuad,
  Point2D,
} from "../types/simulator.types";

/** Clamp a numeric value to [min, max]. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Clamp a 2D point inside [0, width] x [0, height]. */
export function clampPointToImage(
  point: Point2D,
  width: number,
  height: number,
): Point2D {
  return {
    x: clamp(point.x, 0, width),
    y: clamp(point.y, 0, height),
  };
}

/** Convert screen/stage pointer coordinates into original image coordinates. */
export function stageToImagePoint(
  pointer: Point2D,
  stageOffset: Point2D,
  stageScale: number,
  imageWidth: number,
  imageHeight: number,
): Point2D {
  const safeScale = stageScale > 0 ? stageScale : 1;
  return clampPointToImage(
    {
      x: (pointer.x - stageOffset.x) / safeScale,
      y: (pointer.y - stageOffset.y) / safeScale,
    },
    imageWidth,
    imageHeight,
  );
}

/** Compute the axis-aligned bounding box of a polygon, optionally padded. */
export function getPolygonBoundingBox(
  points: Point2D[],
  padding = 0,
  bounds?: { width: number; height: number },
): BoundingBox {
  if (points.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }

  minX = Math.floor(minX - padding);
  minY = Math.floor(minY - padding);
  maxX = Math.ceil(maxX + padding);
  maxY = Math.ceil(maxY + padding);

  if (bounds) {
    minX = clamp(minX, 0, bounds.width);
    minY = clamp(minY, 0, bounds.height);
    maxX = clamp(maxX, 0, bounds.width);
    maxY = clamp(maxY, 0, bounds.height);
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
  };
}

/**
 * Order 4 arbitrary quad points clockwise starting from top-left:
 * [topLeft, topRight, bottomRight, bottomLeft].
 */
export function orderQuadPoints(points: Point2D[]): PerspectiveQuad {
  if (points.length !== 4) {
    throw new Error("orderQuadPoints expects exactly 4 points.");
  }

  const cx = points.reduce((sum, p) => sum + p.x, 0) / 4;
  const cy = points.reduce((sum, p) => sum + p.y, 0) / 4;

  // In image coordinates (Y downward), ascending atan2 sorts clockwise.
  const sorted = [...points].sort(
    (a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx),
  );

  // Rotate cycle so top-leftmost vertex (minimum x + y) is index 0.
  let tlIndex = 0;
  let minSum = Infinity;
  for (let i = 0; i < 4; i++) {
    const sum = sorted[i].x + sorted[i].y;
    if (sum < minSum) {
      minSum = sum;
      tlIndex = i;
    }
  }

  return [
    sorted[tlIndex],
    sorted[(tlIndex + 1) % 4],
    sorted[(tlIndex + 2) % 4],
    sorted[(tlIndex + 3) % 4],
  ];
}

/**
 * Derive a 4-point perspective reference quad from any polygon:
 * - For 4 vertices: orders the 4 vertices as [TL, TR, BR, BL].
 * - For >4 or 3 vertices: uses the bounding rectangle [TL, TR, BR, BL].
 */
export function derivePerspectiveQuad(points: Point2D[]): PerspectiveQuad {
  if (points.length === 4) {
    return orderQuadPoints(points);
  }
  const bbox = getPolygonBoundingBox(points);
  return [
    { x: bbox.minX, y: bbox.minY },
    { x: bbox.maxX, y: bbox.minY },
    { x: bbox.maxX, y: bbox.maxY },
    { x: bbox.minX, y: bbox.maxY },
  ];
}

/** Scale a point from original image space to a working target resolution. */
export function scalePoint(point: Point2D, scale: number): Point2D {
  return { x: point.x * scale, y: point.y * scale };
}

/** Translate a list of points by (-dx, -dy). */
export function translatePoints(
  points: Point2D[],
  offsetX: number,
  offsetY: number,
): Point2D[] {
  return points.map((p) => ({ x: p.x - offsetX, y: p.y - offsetY }));
}

/** Euclidean distance between two points. */
export function distanceBetween(a: Point2D, b: Point2D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Compute polygon centroid. */
export function getPolygonCentroid(points: Point2D[]): Point2D {
  if (points.length === 0) return { x: 0, y: 0 };
  const sum = points.reduce(
    (acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }),
    { x: 0, y: 0 },
  );
  return { x: sum.x / points.length, y: sum.y / points.length };
}
