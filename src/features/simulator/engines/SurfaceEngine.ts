import type { Point2D, SimulatorSurface } from "../types/simulator.types";
import { distanceBetween } from "../utils/coordinates";

/** Minimum distance (in image px normalized by stage scale) to snap-close a polygon. */
export function isNearFirstPoint(
  candidate: Point2D,
  draftPoints: Point2D[],
  stageScale: number,
  snapThresholdScreenPx = 14,
): boolean {
  if (draftPoints.length < 3) return false;
  const thresholdInImage = snapThresholdScreenPx / Math.max(stageScale, 0.1);
  return distanceBetween(candidate, draftPoints[0]) <= thresholdInImage;
}

/** Compute signed shoelace polygon area (absolute value in image px^2). */
export function getPolygonArea(points: Point2D[]): number {
  if (points.length < 3) return 0;
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    area += points[i].x * points[j].y;
    area -= points[j].x * points[i].y;
  }
  return Math.abs(area / 2);
}

export function isValidPolygon(points: Point2D[]): boolean {
  return points.length >= 3 && getPolygonArea(points) >= 16;
}

/** Ray-casting point-in-polygon test in image space. */
export function isPointInPolygon(point: Point2D, polygon: Point2D[]): boolean {
  if (polygon.length < 3) return false;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;

    const intersect =
      yi > point.y !== yj > point.y &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi || 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/** Flatten Point2D[] to Konva Line `points` array [x1, y1, x2, y2, ...]. */
export function toKonvaPoints(points: Point2D[]): number[] {
  const flat: number[] = [];
  for (const p of points) {
    flat.push(p.x, p.y);
  }
  return flat;
}

export function getSurfaceAccentColor(surface: SimulatorSurface): string {
  return surface.type === "floor" ? "#c15f3c" : "#1f6f6b";
}
