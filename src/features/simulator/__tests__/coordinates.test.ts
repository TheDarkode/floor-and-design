import { describe, expect, it } from "vitest";
import {
  derivePerspectiveQuad,
  getPolygonBoundingBox,
  orderQuadPoints,
  stageToImagePoint,
} from "../utils/coordinates";

describe("simulator coordinates utilities", () => {
  it("converts stage pointer coordinates back to clamped original image coordinates", () => {
    // Stage shifted by (50, 20) with effective scale 0.5, original image 2000x1000
    const pt = stageToImagePoint(
      { x: 550, y: 270 },
      { x: 50, y: 20 },
      0.5,
      2000,
      1000,
    );
    expect(pt).toEqual({ x: 1000, y: 500 });

    const clamped = stageToImagePoint(
      { x: -100, y: 9999 },
      { x: 0, y: 0 },
      1,
      2000,
      1000,
    );
    expect(clamped).toEqual({ x: 0, y: 1000 });
  });

  it("orders arbitrary 4-point quads clockwise starting from top-left", () => {
    const shuffled = [
      { x: 800, y: 900 }, // BR
      { x: 100, y: 200 }, // TL
      { x: 200, y: 850 }, // BL
      { x: 750, y: 150 }, // TR
    ];
    const ordered = orderQuadPoints(shuffled);
    expect(ordered).toEqual([
      { x: 100, y: 200 },
      { x: 750, y: 150 },
      { x: 800, y: 900 },
      { x: 200, y: 850 },
    ]);
  });

  it("derives bounding perspective quad for >4-vertex polygons", () => {
    const lShape = [
      { x: 100, y: 100 },
      { x: 500, y: 100 },
      { x: 500, y: 300 },
      { x: 300, y: 300 },
      { x: 300, y: 600 },
      { x: 100, y: 600 },
    ];
    const quad = derivePerspectiveQuad(lShape);
    expect(quad).toEqual([
      { x: 100, y: 100 },
      { x: 500, y: 100 },
      { x: 500, y: 600 },
      { x: 100, y: 600 },
    ]);
  });

  it("computes clamped bounding boxes with padding", () => {
    const bbox = getPolygonBoundingBox(
      [
        { x: 2, y: 5 },
        { x: 198, y: 90 },
        { x: 10, y: 95 },
      ],
      10,
      { width: 200, height: 100 },
    );
    expect(bbox).toEqual({
      minX: 0,
      minY: 0,
      maxX: 200,
      maxY: 100,
      width: 200,
      height: 100,
    });
  });
});
