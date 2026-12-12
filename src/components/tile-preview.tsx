import type { Carreau } from "@/lib/carreaux";
import { svgDataUrl } from "@/lib/carreaux";

export function TilePreview({
  carreau,
  size = 96,
  className = "",
}: {
  carreau: Carreau;
  size?: number;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={`Motif ${carreau.title}`}
      className={className}
      style={{
        backgroundImage: svgDataUrl(carreau.svg),
        backgroundSize: `${size}px ${size}px`,
        backgroundRepeat: "repeat",
      }}
    />
  );
}
