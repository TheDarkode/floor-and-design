export type CurrencyCode = "EUR" | "DZD";

export type TileCalculationResult = {
  requestedAreaM2: number;
  boxes: number;
  coveredAreaM2: number;
  totalPriceCents: number;
  totalPrice: number;
};

const FLOAT_EPSILON = 1e-9;

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Bidirectional calculation from requested surface area (m²):
 * - Rounds boxes UP to whole boxes (with IEEE-754 epsilon guard so exact multiples
 *   like 0.96 / 0.48 stay 2 instead of 3).
 * - Computes real covered surface = boxes * surfacePerBoxM2.
 * - Computes total price in integer cents to prevent floating-point drift.
 */
export function calculateFromArea(params: {
  areaM2: number;
  surfacePerBoxM2: number;
  pricePerBox: number;
}): TileCalculationResult {
  const safeBoxArea = params.surfacePerBoxM2 > 0 ? params.surfacePerBoxM2 : 0.48;
  const safeBoxPriceCents = Math.max(0, Math.round(params.pricePerBox * 100));

  if (!Number.isFinite(params.areaM2) || params.areaM2 <= 0) {
    return {
      requestedAreaM2: 0,
      boxes: 0,
      coveredAreaM2: 0,
      totalPriceCents: 0,
      totalPrice: 0,
    };
  }

  const requestedAreaM2 = round2(params.areaM2);
  const rawBoxes = requestedAreaM2 / safeBoxArea;
  const boxes = Math.max(1, Math.ceil(rawBoxes - FLOAT_EPSILON));
  const coveredAreaM2 = round2(boxes * safeBoxArea);
  const totalPriceCents = boxes * safeBoxPriceCents;

  return {
    requestedAreaM2,
    boxes,
    coveredAreaM2,
    totalPriceCents,
    totalPrice: totalPriceCents / 100,
  };
}

/**
 * Bidirectional calculation from whole number of boxes:
 * - Updates requested/covered area = boxes * surfacePerBoxM2.
 * - Computes total price in integer cents.
 */
export function calculateFromBoxes(params: {
  boxes: number;
  surfacePerBoxM2: number;
  pricePerBox: number;
}): TileCalculationResult {
  const safeBoxArea = params.surfacePerBoxM2 > 0 ? params.surfacePerBoxM2 : 0.48;
  const safeBoxPriceCents = Math.max(0, Math.round(params.pricePerBox * 100));

  if (!Number.isFinite(params.boxes) || params.boxes <= 0) {
    return {
      requestedAreaM2: 0,
      boxes: 0,
      coveredAreaM2: 0,
      totalPriceCents: 0,
      totalPrice: 0,
    };
  }

  const boxes = Math.max(1, Math.round(params.boxes));
  const coveredAreaM2 = round2(boxes * safeBoxArea);
  const totalPriceCents = boxes * safeBoxPriceCents;

  return {
    requestedAreaM2: coveredAreaM2,
    boxes,
    coveredAreaM2,
    totalPriceCents,
    totalPrice: totalPriceCents / 100,
  };
}

export function formatCurrency(
  amount: number,
  currency: CurrencyCode = "EUR",
): string {
  if (currency === "DZD") {
    return `${new Intl.NumberFormat("fr-FR").format(Math.round(amount))} DZD`;
  }
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
