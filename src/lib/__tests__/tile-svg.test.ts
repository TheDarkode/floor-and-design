import { describe, expect, it } from "vitest";
import { fallbackProducts } from "../catalog";
import { applyZoneColorsToSvg } from "../tile-svg";

describe("applyZoneColorsToSvg", () => {
  const kubrik = fallbackProducts[0];

  it("returns original SVG when no custom colors differ from defaults", () => {
    const out = applyZoneColorsToSvg(kubrik.svg, kubrik.motifs, {
      "Pattern 1": "#c15f3c",
      "Pattern 2": "#8e9f99",
      "Pattern 3": "#f5f4f0",
    });
    expect(out).toBe(kubrik.svg);
  });

  it("swaps two zone colors without colliding", () => {
    const out = applyZoneColorsToSvg(kubrik.svg, kubrik.motifs, {
      "Pattern 1": "#8e9f99",
      "Pattern 2": "#c15f3c",
    });
    expect(out).not.toContain("__FAD_COLOR_");
    expect(out).toContain('fill="#8e9f99"');
    expect(out).toContain('fill="#c15f3c"');
  });
});
