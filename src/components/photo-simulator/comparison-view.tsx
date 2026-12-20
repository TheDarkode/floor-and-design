"use client";

import { useSimulatorStore } from "@/features/simulator/store/simulatorStore";

export function ComparisonView() {
  const compareMode = useSimulatorStore((s) => s.compareMode);
  const compareSplit = useSimulatorStore((s) => s.compareSplit);
  const setCompareSplit = useSimulatorStore((s) => s.setCompareSplit);

  if (!compareMode) return null;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-4 rounded-xl border border-ink/10 bg-white/60 px-4 py-2.5 text-sm">
      <span className="font-medium text-ink">Comparaison Avant / Après</span>
      <div className="flex flex-1 items-center gap-3">
        <span className="text-xs text-ink/60">Avant (original)</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={compareSplit}
          onChange={(e) => setCompareSplit(Number(e.target.value))}
          aria-label="Curseur comparaison avant après"
          className="h-2 flex-1 accent-clay"
        />
        <span className="text-xs text-ink/60">Après (simulé)</span>
      </div>
      <div className="flex gap-1.5 text-xs">
        <button
          type="button"
          onClick={() => setCompareSplit(1)}
          className="rounded-full border border-ink/15 px-2.5 py-1 hover:border-clay hover:text-clay"
        >
          100% Avant
        </button>
        <button
          type="button"
          onClick={() => setCompareSplit(0.5)}
          className="rounded-full border border-ink/15 px-2.5 py-1 hover:border-clay hover:text-clay"
        >
          50/50
        </button>
        <button
          type="button"
          onClick={() => setCompareSplit(0)}
          className="rounded-full border border-ink/15 px-2.5 py-1 hover:border-clay hover:text-clay"
        >
          100% Après
        </button>
      </div>
    </div>
  );
}
