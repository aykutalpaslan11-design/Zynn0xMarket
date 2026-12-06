import { EmptyState } from "@/components/empty-state";
import { ProductCard } from "@/components/product-card";
import { SectionTitle } from "@/components/section-title";
import { getPublicProducts } from "@/lib/catalog";

export const metadata = { title: "Free resources" };

export default async function FreeResourcesPage() {
  const { products, total } = await getPublicProducts({ freeOnly: true, sort: "newest", pageSize: 48 });
  return (
    <div className="mx-auto min-h-[70vh] max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <SectionTitle eyebrow="Open resources" title="Free to get started" description="Claim free resources to keep them in your personal library and receive future updates." />
      <p className="mb-5 text-xs text-slate-500">{total} free {total === 1 ? "resource" : "resources"}</p>
      {products.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <EmptyState title="No free resources published yet." description="Free releases will be listed here once a creator publishes them." actionHref="/marketplace" actionLabel="Browse the marketplace" />}
    </div>
  );
}
