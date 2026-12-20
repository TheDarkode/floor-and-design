import { describe, expect, it } from "vitest";
import {
  calculateFromArea,
  calculateFromBoxes,
  formatCurrency,
} from "../tile-calculator";

describe("tile-calculator", () => {
  const kubrikBoxArea = 0.48;
  const kubrikBoxPrice = 24;

  it("matches reference kubrik calculations from area (m²)", () => {
    expect(
      calculateFromArea({
        areaM2: 1,
        surfacePerBoxM2: kubrikBoxArea,
        pricePerBox: kubrikBoxPrice,
      }),
    ).toEqual({
      requestedAreaM2: 1,
      boxes: 3,
      coveredAreaM2: 1.44,
      totalPriceCents: 7200,
      totalPrice: 72,
    });

    expect(
      calculateFromArea({
        areaM2: 5,
        surfacePerBoxM2: kubrikBoxArea,
        pricePerBox: kubrikBoxPrice,
      }),
    ).toEqual({
      requestedAreaM2: 5,
      boxes: 11,
      coveredAreaM2: 5.28,
      totalPriceCents: 26400,
      totalPrice: 264,
    });

    expect(
      calculateFromArea({
        areaM2: 6,
        surfacePerBoxM2: kubrikBoxArea,
        pricePerBox: kubrikBoxPrice,
      }),
    ).toEqual({
      requestedAreaM2: 6,
      boxes: 13,
      coveredAreaM2: 6.24,
      totalPriceCents: 31200,
      totalPrice: 312,
    });
  });

  it("handles exact box multiples without IEEE-754 float over-rounding", () => {
    const exact = calculateFromArea({
      areaM2: 0.96,
      surfacePerBoxM2: 0.48,
      pricePerBox: 24,
    });
    expect(exact.boxes).toBe(2);
    expect(exact.coveredAreaM2).toBe(0.96);
    expect(exact.totalPrice).toBe(48);

    const decimal = calculateFromArea({
      areaM2: 10.5,
      surfacePerBoxM2: 0.48,
      pricePerBox: 24,
    });
    expect(decimal.boxes).toBe(22);
    expect(decimal.coveredAreaM2).toBe(10.56);
    expect(decimal.totalPrice).toBe(528);
  });

  it("computes covered area and total price from boxes", () => {
    expect(
      calculateFromBoxes({
        boxes: 3,
        surfacePerBoxM2: kubrikBoxArea,
        pricePerBox: kubrikBoxPrice,
      }),
    ).toEqual({
      requestedAreaM2: 1.44,
      boxes: 3,
      coveredAreaM2: 1.44,
      totalPriceCents: 7200,
      totalPrice: 72,
    });
  });

  it("handles zero, negative, and NaN inputs safely", () => {
    expect(
      calculateFromArea({
        areaM2: 0,
        surfacePerBoxM2: 0.48,
        pricePerBox: 24,
      }).boxes,
    ).toBe(0);

    expect(
      calculateFromArea({
        areaM2: -4,
        surfacePerBoxM2: 0.48,
        pricePerBox: 24,
      }).totalPrice,
    ).toBe(0);

    expect(
      calculateFromBoxes({
        boxes: Number.NaN,
        surfacePerBoxM2: 0.48,
        pricePerBox: 24,
      }).boxes,
    ).toBe(0);
  });

  it("avoids floating-point monetary drift on fractional box prices", () => {
    const res = calculateFromBoxes({
      boxes: 3,
      surfacePerBoxM2: 0.48,
      pricePerBox: 25.92,
    });
    expect(res.totalPriceCents).toBe(7776);
    expect(res.totalPrice).toBe(77.76);
  });

  it("formats EUR and DZD currencies cleanly", () => {
    expect(formatCurrency(50, "EUR")).toContain("50,00");
    expect(formatCurrency(50, "EUR")).toContain("€");
    expect(formatCurrency(9500, "DZD")).toContain("DZD");
  });
});
