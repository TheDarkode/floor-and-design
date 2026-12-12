function loadSvgImage(svg: string): Promise<HTMLImageElement> {
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Impossible de charger le motif SVG"));
    img.src = url;
  });
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r, cy);
  ctx.closePath();
  ctx.fill();
}

export async function buildFloorCanvas(
  tileSvg: string,
  friseColor: string,
): Promise<HTMLCanvasElement> {
  const SIZE = 1024;
  const CELL = 128;
  const FRISE = 88;

  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponible");

  ctx.fillStyle = "#efe7da";
  ctx.fillRect(0, 0, SIZE, SIZE);

  const tile = await loadSvgImage(tileSvg);
  for (let y = 0; y < SIZE; y += CELL) {
    for (let x = 0; x < SIZE; x += CELL) {
      ctx.drawImage(tile, x, y, CELL, CELL);
    }
  }

  ctx.fillStyle = friseColor;
  ctx.fillRect(0, 0, SIZE, FRISE);
  ctx.fillRect(0, SIZE - FRISE, SIZE, FRISE);
  ctx.fillRect(0, 0, FRISE, SIZE);
  ctx.fillRect(SIZE - FRISE, 0, FRISE, SIZE);

  ctx.fillStyle = "#efe7da";
  const step = 40;
  for (let i = FRISE / 2; i < SIZE - FRISE / 2; i += step) {
    drawDiamond(ctx, i, FRISE / 2, 7);
    drawDiamond(ctx, i, SIZE - FRISE / 2, 7);
    drawDiamond(ctx, FRISE / 2, i, 7);
    drawDiamond(ctx, SIZE - FRISE / 2, i, 7);
  }

  ctx.strokeStyle = "#1e1b16";
  ctx.lineWidth = 3;
  ctx.strokeRect(FRISE, FRISE, SIZE - 2 * FRISE, SIZE - 2 * FRISE);

  return canvas;
}
