"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CurrencyCode } from "./tile-calculator";

export type CartKind = "carreau" | "frise";
export type CartUnit = "m2" | "ml";

export type CartItem = {
  id: string;
  kind: CartKind;
  title: string;
  href: string;
  pricePerUnit: number;
  unit: CartUnit;
  quantity: number;
  sku?: string;
  currency?: CurrencyCode;
  boxes?: number;
  surfacePerBoxM2?: number;
  pricePerBox?: number;
  requestedAreaM2?: number;
  patternColors?: Record<string, string>;
};

type CartState = {
  items: CartItem[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  add: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  setBoxes: (id: string, boxes: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function buildCartVariantId(
  slug: string,
  patternColors?: Record<string, string>,
): string {
  if (!patternColors || Object.keys(patternColors).length === 0) {
    return `carreau:${slug}`;
  }
  const normalized = Object.keys(patternColors)
    .sort()
    .map((k) => `${k}=${patternColors[k].toLowerCase()}`)
    .join("|");
  return `carreau:${slug}:${normalized}`;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      drawerOpen: false,
      setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
      add: (item, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.id === item.id);
          if (existing) {
            if (
              existing.boxes !== undefined &&
              item.boxes !== undefined &&
              existing.surfacePerBoxM2
            ) {
              const nextBoxes = existing.boxes + item.boxes;
              return {
                items: state.items.map((i) =>
                  i.id === item.id
                    ? {
                        ...i,
                        boxes: nextBoxes,
                        quantity: round2(nextBoxes * existing.surfacePerBoxM2!),
                      }
                    : i,
                ),
              };
            }
            return {
              items: state.items.map((i) =>
                i.id === item.id
                  ? { ...i, quantity: round2(i.quantity + quantity) }
                  : i,
              ),
            };
          }
          return { items: [...state.items, { ...item, quantity }] };
        }),
      setQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id
              ? {
                  ...i,
                  quantity: Math.max(0.5, round2(quantity)),
                }
              : i,
          ),
        })),
      setBoxes: (id, boxes) =>
        set((state) => {
          const safeBoxes = Math.max(1, Math.round(boxes));
          return {
            items: state.items.map((i) => {
              if (i.id !== id) return i;
              const boxArea = i.surfacePerBoxM2 ?? 0.48;
              return {
                ...i,
                boxes: safeBoxes,
                quantity: round2(safeBoxes * boxArea),
              };
            }),
          };
        }),
      remove: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "fad-cart",
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export function getCartItemTotal(item: CartItem): number {
  if (item.boxes !== undefined && item.pricePerBox !== undefined) {
    const cents = item.boxes * Math.round(item.pricePerBox * 100);
    return cents / 100;
  }
  return Math.round(item.pricePerUnit * item.quantity * 100) / 100;
}

export function cartTotal(items: CartItem[]): number {
  const totalCents = items.reduce(
    (sum, item) => sum + Math.round(getCartItemTotal(item) * 100),
    0,
  );
  return totalCents / 100;
}
