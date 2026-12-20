import type { ProductMotif } from "./catalog";

/**
 * Replace each pattern zone's default hex color in an inline SVG string with the
 * visitor's chosen color using placeholders first so swapping colors between
 * two zones never collides.
 */
export function applyZoneColorsToSvg(
  baseSvg: string,
  motifs: ProductMotif[],
  selectedColors: Record<string, string>,
): string {
  if (!baseSvg || motifs.length === 0) return baseSvg;

  let result = baseSvg;
  const tokens: Array<{ token: string; target: string }> = [];

  motifs.forEach((motif, idx) => {
    const fromHex = motif.defaultColor;
    const toHex = selectedColors[motif.name] ?? fromHex;
    if (!fromHex || fromHex.toLowerCase() === toHex.toLowerCase()) return;

    const token = `__FAD_COLOR_${idx}__`;
    const escaped = fromHex.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    result = result.replace(new RegExp(escaped, "gi"), token);
    tokens.push({ token, target: toHex });
  });

  for (const { token, target } of tokens) {
    result = result.split(token).join(target);
  }

  return result;
}
