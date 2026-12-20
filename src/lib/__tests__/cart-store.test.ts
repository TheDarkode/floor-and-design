import { beforeEach, describe, expect, it } from "vitest";
import {
  buildCartVariantId,
  cartTotal,
  getCartItemTotal,
  useCart,
} from "../cart-store";

describe("cart-store", () => {
  beforeEach(() => {
    useCart.getState().clear();
  });

  it("adds packaged box products, separates color variants, and accumulates identical variants", () => {
    const defaultId = buildCartVariantId("kubrik");
    const customId = buildCartVariantId("kubrik", {
      "Pattern 1": "#33547d",
      "Pattern 2": "#f5f4f0",
    });
    expect(defaultId).not.toBe(customId);

    const store = useCart.getState();
    store.add(
      {
        id: defaultId,
        kind: "carreau",
        title: "kubrik",
        href: "/carreaux/kubrik",
        pricePerUnit: 50,
        unit: "m2",
        currency: "EUR",
        boxes: 3,
        surfacePerBoxM2: 0.48,
        pricePerBox: 24,
      },
      1.44,
    );

    // Add same default variant again (2 boxes -> total 5 boxes)
    store.add(
      {
        id: defaultId,
        kind: "carreau",
        title: "kubrik",
        href: "/carreaux/kubrik",
        pricePerUnit: 50,
        unit: "m2",
        currency: "EUR",
        boxes: 2,
        surfacePerBoxM2: 0.48,
        pricePerBox: 24,
      },
      0.96,
    );

    // Add customized variant (1 box)
    store.add(
      {
        id: customId,
        kind: "carreau",
        title: "kubrik",
        href: "/carreaux/kubrik",
        pricePerUnit: 50,
        unit: "m2",
        currency: "EUR",
        boxes: 1,
        surfacePerBoxM2: 0.48,
        pricePerBox: 24,
        patternColors: { "Pattern 1": "#33547d", "Pattern 2": "#f5f4f0" },
      },
      0.48,
    );

    const items = useCart.getState().items;
    expect(items).toHaveLength(2);
    expect(items[0].boxes).toBe(5);
    expect(items[0].quantity).toBe(2.4);
    expect(getCartItemTotal(items[0])).toBe(120);
    expect(cartTotal(items)).toBe(144);
  });

  it("updates boxes, recalculates m², and removes items cleanly", () => {
    const id = buildCartVariantId("kubrik");
    useCart.getState().add(
      {
        id,
        kind: "carreau",
        title: "kubrik",
        href: "/carreaux/kubrik",
        pricePerUnit: 50,
        unit: "m2",
        currency: "EUR",
        boxes: 3,
        surfacePerBoxM2: 0.48,
        pricePerBox: 24,
      },
      1.44,
    );

    useCart.getState().setBoxes(id, 13);
    const updated = useCart.getState().items[0];
    expect(updated.boxes).toBe(13);
    expect(updated.quantity).toBe(6.24);
    expect(getCartItemTotal(updated)).toBe(312);

    useCart.getState().remove(id);
    expect(useCart.getState().items).toHaveLength(0);
    expect(cartTotal(useCart.getState().items)).toBe(0);
  });
});
