import Link from "next/link";
import { ArrowLeft, ArrowRight, SlidersHorizontal } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { ProductCard } from "@/components/product-card";
import { SearchForm } from "@/components/search-form";
import { SectionTitle } from "@/components/section-title";
import { getCategories, getPublicProducts } from "@/lib/catalog";
import type { SortOption } from "@/lib/types";

type SearchParams = { q?: string; category?: string; price?: string; sort?: string; page?: string };

export const metadata = { title: "Marketplace" };

export default async function MarketplacePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const categories = await getCategories();
  const sort = (["newest", "popular", "price_asc", "price_desc", "rating"].includes(params.sort || "") ? params.sort : "newest") as SortOption;
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const { products, total } = await getPublicProducts({ search: params.q, categorySlug: params.category, freeOnly: params.price === "free", paidOnly: params.price === "paid", sort, page, pageSize: 12 });
  const pages = Math.max(1, Math.ceil(total / 12));

  return (
    <div className="mx-auto min-h-[70vh] max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
      <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/65">Resource index</p><h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">Marketplace</h1><p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">Search community-made tools and resources for your next Roblox project.</p></div>
        <SearchForm value={params.q || ""} compact />
      </div>
      <div className="grid gap-8 lg:grid-cols-[210px_1fr]">
        <aside className="h-fit rounded-xl border border-white/[0.07] bg-[#09131b]/65 p-4">
          <h2 className="flex items-center gap-2 text-xs font-semibold text-slate-200"><SlidersHorizontal size={14} className="text-cyan-100/70" /> Refine results</h2>
          <form action="/marketplace" className="mt-5 grid gap-5">
            {params.q ? <input type="hidden" name="q" value={params.q} /> : null}
            <label className="grid gap-2 text-[11px] font-semibold text-slate-400">Category
              <select name="category" defaultValue={params.category || ""} className="h-10 rounded-lg border border-white/[0.08] bg-[#05090d] px-3 text-xs text-slate-200 outline-none focus:border-cyan-300/40">
                <option value="">All categories</option>
                {categories.map((category) => <option value={category.slug} key={category.id}>{category.name}</option>)}
              </select>
            </label>
            <label className="grid gap-2 text-[11px] font-semibold text-slate-400">Price
              <select name="price" defaultValue={params.price || "all"} className="h-10 rounded-lg border border-white/[0.08] bg-[#05090d] px-3 text-xs text-slate-200 outline-none focus:border-cyan-300/40">
                <option value="all">Any price</option><option value="free">Free</option><option value="paid">Paid</option>
              </select>
            </label>
            <label className="grid gap-2 text-[11px] font-semibold text-slate-400">Sort by
              <select name="sort" defaultValue={sort} className="h-10 rounded-lg border border-white/[0.08] bg-[#05090d] px-3 text-xs text-slate-200 outline-none focus:border-cyan-300/40">
                <option value="newest">Newest</option><option value="popular">Popularity</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="rating">Rating</option>
              </select>
            </label>
            <button type="submit" className="focus-ring rounded-lg bg-cyan-300 px-3 py-2.5 text-xs font-bold text-[#041116] hover:bg-cyan-200">Apply filters</button>
            <Link href="/marketplace" className="text-center text-[11px] text-slate-500 hover:text-white">Clear filters</Link>
          </form>
        </aside>
        <section>
          <div className="mb-5 flex items-center justify-between border-b border-white/[0.06] pb-4">
            <p className="text-xs text-slate-500">{total} {total === 1 ? "resource" : "resources"}{params.q ? <> for <span className="text-slate-300">“{params.q}”</span></> : null}</p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-slate-600">{sort.replace("_", " ")}</p>
          </div>
          {products.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <EmptyState title={params.q ? "No matching resources yet." : "No listings in this view yet."} description={params.q ? "Try a different search or clear the filters to browse all published resources." : "New products appear here once they pass creator review. Try another category, or be the first to publish."} actionHref="/dashboard" actionLabel="Publish a resource" />}
          {pages > 1 ? <nav aria-label="Marketplace pages" className="mt-8 flex items-center justify-center gap-3">
            {page > 1 ? <Link href={`/marketplace?${new URLSearchParams({ ...params, page: String(page - 1) })}`} className="focus-ring inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"><ArrowLeft size={13} />Previous</Link> : null}
            <span className="text-xs text-slate-500">Page {page} of {pages}</span>
            {page < pages ? <Link href={`/marketplace?${new URLSearchParams({ ...params, page: String(page + 1) })}`} className="focus-ring inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300">Next<ArrowRight size={13} /></Link> : null}
          </nav> : null}
        </section>
      </div>
    </div>
  );
}
