import { beforeEach, describe, expect, it } from "vitest";
import { useSimulatorStore } from "../store/simulatorStore";
import type { PhotoAsset, SimulatorProduct } from "../types/simulator.types";

const samplePhoto: PhotoAsset = {
  id: "p1",
  name: "salon.jpg",
  previewUrl: "data:image/jpeg;base64,AAA",
  originalUrl: "data:image/jpeg;base64,AAA",
  originalWidth: 2000,
  originalHeight: 1500,
  previewWidth: 1600,
  previewHeight: 1200,
};

const baya: SimulatorProduct = {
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
      defaultColor: "#1f6f6b",
      palette: ["#1f6f6b", "#c15f3c"],
    },
  ],
};

const nour: SimulatorProduct = {
  slug: "nour",
  title: "Nour",
  story: "",
  widthCm: 20,
  heightCm: 20,
  pricePerM2: 8700,
  motifs: [
    {
      id: "losange",
      name: "Losange",
      defaultColor: "#c15f3c",
      palette: ["#c15f3c", "#1e1b16"],
    },
  ],
};

describe("simulatorStore", () => {
  beforeEach(() => {
    useSimulatorStore.getState().clearAll();
  });

  it("draws surfaces, preserves configuration when switching tiles, and supports undo/redo", () => {
    const store = useSimulatorStore.getState();
    store.setPhoto(samplePhoto);
    store.setActiveProduct(baya);

    store.addDraftPoint({ x: 100, y: 800 });
    store.addDraftPoint({ x: 1900, y: 800 });
    store.addDraftPoint({ x: 1900, y: 1450 });
    store.addDraftPoint({ x: 100, y: 1450 });
    store.commitDraftSurface("floor", baya);

    let state = useSimulatorStore.getState();
    expect(state.surfaces).toHaveLength(1);
    const surfaceId = state.surfaces[0].id;
    expect(state.surfaces[0].carreauSlug).toBe("baya");

    // Customize grout & rotation
    state.updateSurfaceTileConfig(
      surfaceId,
      { groutWidthPx: 5, rotationDeg: 45 },
      true,
    );

    // Switch product without losing surface geometry or grout/rotation settings
    useSimulatorStore.getState().setActiveProduct(nour);
    state = useSimulatorStore.getState();
    expect(state.surfaces[0].carreauSlug).toBe("nour");
    expect(state.surfaces[0].points).toHaveLength(4);
    expect(state.surfaces[0].tileConfig.groutWidthPx).toBe(5);
    expect(state.surfaces[0].tileConfig.rotationDeg).toBe(45);

    // Undo switches back to baya
    state.undo();
    state = useSimulatorStore.getState();
    expect(state.surfaces[0].carreauSlug).toBe("baya");

    // Redo restores nour
    state.redo();
    state = useSimulatorStore.getState();
    expect(state.surfaces[0].carreauSlug).toBe("nour");
  });
});
