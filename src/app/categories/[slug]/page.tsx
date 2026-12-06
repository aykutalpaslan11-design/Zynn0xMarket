import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { ProductCard } from "@/components/product-card";
import { SectionTitle } from "@/components/section-title";
import { CATEGORY_SUGGESTIONS } from "@/lib/categories";
import { getPublicProducts } from "@/lib/catalog";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = CATEGORY_SUGGESTIONS.find((item) => item.slug === slug);
  if (!category) notFound();
  const { products } = await getPublicProducts({ categorySlug: slug, sort: "newest", pageSize: 48 });

  return (
    <div className="mx-auto min-h-[70vh] max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <SectionTitle eyebrow="Category" title={category.name} description={category.description} />
      {products.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <EmptyState title={`No ${category.name.toLowerCase()} listings yet.`} description="Creators can publish a resource in this category from the creator studio." />}
    </div>
  );
}
