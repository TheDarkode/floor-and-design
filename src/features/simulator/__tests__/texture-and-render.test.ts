import { describe, expect, it } from "vitest";
import { buildSurfaceRenderSignature } from "../engines/RenderingEngine";
import { buildPatternSignature } from "../engines/TextureEngine";
import { createDefaultTileConfig } from "../store/simulatorStore";
import type {
  SimulatorProduct,
  SimulatorSurface,
} from "../types/simulator.types";
import { computeTargetDimensions, recolorSvg } from "../utils/imageProcessing";

const sampleProduct: SimulatorProduct = {
  slug: "baya",
  title: "Baya",
  story: "",
  widthCm: 20,
  heightCm: 20,
  pricePerM2: 9500,
  motifs: [
    {
      id: "etoile",
      name: "Étoile",
      svg: '<svg><rect fill="#1f6f6b"/></svg>',
      defaultColor: "#1f6f6b",
      palette: ["#1f6f6b", "#c15f3c"],
    },
  ],
};

describe("TextureEngine, RenderingEngine signatures, and imageProcessing", () => {
  it("computes preview dimensions preserving aspect ratio", () => {
    expect(computeTargetDimensions(4000, 2000, 1600)).toEqual({
      width: 1600,
      height: 800,
      scale: 0.4,
    });
    expect(computeTargetDimensions(1000, 800, 1600)).toEqual({
      width: 1000,
      height: 800,
      scale: 1,
    });
  });

  it("recolors inline SVG markup safely", () => {
    const svg = '<svg><rect fill="#1f6f6b"/></svg>';
    expect(recolorSvg(svg, "#1f6f6b", "#c15f3c")).toBe(
      '<svg><rect fill="#c15f3c"/></svg>',
    );
    expect(recolorSvg(svg, "#1f6f6b", "#1F6F6B")).toBe(svg);
  });

  it("produces distinct render signatures when tile settings or geometry change", () => {
    const config = createDefaultTileConfig(sampleProduct);
    const basePatternSig = buildPatternSignature(
      sampleProduct,
      config,
      1024,
      1024,
    );
    const rotatedPatternSig = buildPatternSignature(
      sampleProduct,
      { ...config, rotationDeg: 45 },
      1024,
      1024,
    );
    expect(basePatternSig).not.toBe(rotatedPatternSig);

    const surface: SimulatorSurface = {
      id: "s1",
      name: "Sol 1",
      type: "floor",
      points: [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 100 },
        { x: 0, y: 100 },
      ],
      perspectiveQuad: [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 100 },
        { x: 0, y: 100 },
      ],
      customPerspective: false,
      carreauSlug: "baya",
      tileConfig: config,
    };

    const sigWithoutCv = buildSurfaceRenderSignature(
      surface,
      sampleProduct,
      0.5,
      false,
    );
    const sigWithCv = buildSurfaceRenderSignature(
      surface,
      sampleProduct,
      0.5,
      true,
    );
    expect(sigWithoutCv).not.toBe(sigWithCv);
  });
});
