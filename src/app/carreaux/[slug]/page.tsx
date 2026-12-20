import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductPageView } from "@/components/product/product-page-view";
import { fallbackProducts, getFallbackProductBySlug } from "@/lib/catalog";
import {
  fetchProductBySlug,
  fetchRelatedProducts,
} from "@/lib/catalog.server";

export function generateStaticParams() {
  return fallbackProducts.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const c = getFallbackProductBySlug(slug);
  if (!c) return { title: "Carreau introuvable — Floor and Design" };
  return { title: `${c.title} — Floor and Design`, description: c.story };
}

async function ProductLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, related] = await Promise.all([
    fetchProductBySlug(slug),
    fetchRelatedProducts(slug, 4),
  ]);

  if (!product) notFound();

  return <ProductPageView product={product} relatedProducts={related} />;
}

export default function CarreauPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1360px] px-4 py-16 text-sm text-[#6e6e6e] sm:px-8">
          Chargement de la fiche produit…
        </div>
      }
    >
      <ProductLoader params={params} />
    </Suspense>
  );
}
