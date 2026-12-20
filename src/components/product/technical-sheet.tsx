"use client";

import { useState } from "react";
import type { ProductDetail } from "@/lib/catalog";

const SPEC_TABS = [
  { id: "presentation", label: "Présentation" },
  { id: "characteristics", label: "Caractéristiques" },
  { id: "dimensions", label: "Dimensions et Poids" },
  { id: "installation", label: "Conseils à la Pose" },
  { id: "maintenance", label: "Conseils d'Entretien" },
] as const;

type TabId = (typeof SPEC_TABS)[number]["id"];

function TabPanelContent({
  tabId,
  product,
}: {
  tabId: TabId;
  product: ProductDetail;
}) {
  if (tabId === "presentation") {
    return <p>{product.specs.presentation}</p>;
  }
  if (tabId === "characteristics") {
    return (
      <dl className="grid gap-3 sm:grid-cols-2">
        {Object.entries(product.specs.characteristics).map(([k, v]) => (
          <div key={k} className="border-b border-black/10 pb-2">
            <dt className="text-xs uppercase tracking-wider text-[#6e6e6e]">
              {k}
            </dt>
            <dd className="mt-0.5 font-medium text-black">{v}</dd>
          </div>
        ))}
      </dl>
    );
  }
  if (tabId === "dimensions") {
    return (
      <dl className="grid gap-3 sm:grid-cols-2">
        {Object.entries(product.specs.dimensionsWeight).map(([k, v]) => (
          <div key={k} className="border-b border-black/10 pb-2">
            <dt className="text-xs uppercase tracking-wider text-[#6e6e6e]">
              {k}
            </dt>
            <dd className="mt-0.5 font-medium text-black">{v}</dd>
          </div>
        ))}
      </dl>
    );
  }
  if (tabId === "installation") {
    return (
      <ul className="list-disc space-y-2 pl-5">
        {product.specs.installationTips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="list-disc space-y-2 pl-5">
      {product.specs.maintenanceTips.map((tip) => (
        <li key={tip}>{tip}</li>
      ))}
    </ul>
  );
}

export function TechnicalSheet({ product }: { product: ProductDetail }) {
  const [activeTab, setActiveTab] = useState<TabId>("presentation");
  const [openMobileId, setOpenMobileId] = useState<TabId | null>("presentation");

  return (
    <section className="mt-16 border-t border-black/10 pt-12">
      <h2 className="text-center font-[family-name:var(--font-display)] text-2xl uppercase tracking-[0.12em] text-black">
        FICHE TECHNIQUE
      </h2>

      {/* Desktop horizontal tabs */}
      <div className="hidden sm:block">
        <div
          role="tablist"
          aria-label="Onglets fiche technique"
          className="mt-8 flex flex-wrap justify-center border-b border-black/15"
        >
          {SPEC_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 px-5 py-3 text-sm transition-colors ${
                  isActive
                    ? "border-black font-semibold text-black"
                    : "border-transparent text-[#6e6e6e] hover:text-black"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          className="mx-auto max-w-4xl py-6 text-sm leading-relaxed text-[#4a4a4a]"
        >
          <TabPanelContent tabId={activeTab} product={product} />
        </div>
      </div>

      {/* Mobile accordion */}
      <div className="mt-6 divide-y divide-black/15 border-y border-black/15 sm:hidden">
        {SPEC_TABS.map((tab) => {
          const isOpen = openMobileId === tab.id;
          return (
            <div key={tab.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenMobileId(isOpen ? null : tab.id)}
                className="flex w-full items-center justify-between py-3.5 text-left text-sm font-medium text-black"
              >
                <span>{tab.label}</span>
                <span className="text-base">{isOpen ? "−" : "+"}</span>
              </button>
              {isOpen && (
                <div className="pb-4 text-sm leading-relaxed text-[#4a4a4a]">
                  <TabPanelContent tabId={tab.id} product={product} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
