import { describe, expect, it } from "vitest";
import {
  getPolygonArea,
  isNearFirstPoint,
  isPointInPolygon,
  isValidPolygon,
} from "../engines/SurfaceEngine";
import { validateImageFile } from "../utils/imageProcessing";

describe("SurfaceEngine and image validation", () => {
  const square = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 100, y: 100 },
    { x: 0, y: 100 },
  ];

  it("computes polygon area and validity", () => {
    expect(getPolygonArea(square)).toBe(10000);
    expect(isValidPolygon(square)).toBe(true);
    expect(isValidPolygon([{ x: 0, y: 0 }, { x: 10, y: 0 }])).toBe(false);
  });

  it("checks point-in-polygon accurately", () => {
    expect(isPointInPolygon({ x: 50, y: 50 }, square)).toBe(true);
    expect(isPointInPolygon({ x: 150, y: 50 }, square)).toBe(false);
  });

  it("snaps near first vertex only when >= 3 points exist", () => {
    const draft2 = [
      { x: 100, y: 100 },
      { x: 200, y: 100 },
    ];
    expect(isNearFirstPoint({ x: 102, y: 102 }, draft2, 1)).toBe(false);

    const draft3 = [...draft2, { x: 200, y: 200 }];
    expect(isNearFirstPoint({ x: 104, y: 104 }, draft3, 1)).toBe(true);
    expect(isNearFirstPoint({ x: 140, y: 140 }, draft3, 1)).toBe(false);
  });

  it("validates allowed MIME types and file size bounds", () => {
    const validPng = new File([new Uint8Array(100)], "room.png", {
      type: "image/png",
    });
    expect(validateImageFile(validPng)).toBeNull();

    const invalidGif = new File([new Uint8Array(100)], "room.gif", {
      type: "image/gif",
    });
    expect(validateImageFile(invalidGif)).toMatch(/Format non pris en charge/);

    const emptyFile = new File([], "empty.jpg", { type: "image/jpeg" });
    expect(validateImageFile(emptyFile)).toMatch(/vide/);
  });
});
