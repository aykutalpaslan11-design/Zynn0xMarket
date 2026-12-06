import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Check, Download, ExternalLink, ShieldCheck, Star } from "lucide-react";
import { FreeClaimButton } from "@/components/free-claim-button";
import { PurchaseRequestButton } from "@/components/purchase-request-button";
import { ProductCard } from "@/components/product-card";
import { ProductReviewForm } from "@/components/product-review-form";
import { ProductViewTracker } from "@/components/product-view-tracker";
import { WishlistButton } from "@/components/wishlist-button";
import { SectionTitle } from "@/components/section-title";
import { getPublicProduct, getPublicProducts } from "@/lib/catalog";
import { formatRobux } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getPublicProduct(slug);
  return { title: product?.title || "Product" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getPublicProduct(slug);
  if (!product) notFound();
  const related = await getPublicProducts({ categorySlug: product.category_slug, sort: "popular", pageSize: 3 });
  let owned = false;
  let fileCount = 0;
  let canReview = false;
  let saved = false;
  let reviews: { id: string; rating: number; body: string; user_id: string; created_at: string; display_name: string }[] = [];
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const [libraryResult, filesResult, purchaseResult, wishlistResult] = await Promise.all([
          supabase.from("library_entries").select("id").eq("user_id", user.id).eq("product_id", product.id).maybeSingle(),
          supabase.from("product_files").select("id", { count: "exact", head: true }).eq("product_id", product.id),
          supabase.from("purchases").select("id").eq("buyer_id", user.id).eq("product_id", product.id).eq("status", "confirmed").maybeSingle(),
          supabase.from("wishlist_items").select("id").eq("user_id", user.id).eq("product_id", product.id).maybeSingle(),
        ]);
        owned = Boolean(libraryResult.data);
        fileCount = filesResult.count || 0;
        canReview = Boolean(purchaseResult.data);
        saved = Boolean(wishlistResult.data);
      }
    } catch {
      // Product detail remains available if account data is temporarily unavailable.
    }
  }
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data: reviewRows } = await supabase.from("reviews").select("id, rating, body, user_id, created_at").eq("product_id", product.id).order("created_at", { ascending: false }).limit(24);
      const profileIds = [...new Set((reviewRows || []).map((review) => review.user_id))];
      const { data: profiles } = profileIds.length ? await supabase.from("profiles").select("id, display_name").in("id", profileIds) : { data: [] };
      reviews = (reviewRows || []).map((review) => ({ ...review, display_name: profiles?.find((profile) => profile.id === review.user_id)?.display_name || "Creator" }));
    } catch { /* Reviews are optional while the product remains available. */ }
  }
  const price = product.is_free ? null : formatRobux(product.display_price_robux);
  const passUrl = product.game_pass_id ? `https://www.roblox.com/game-pass/${encodeURIComponent(product.game_pass_id)}` : null;

  return (
    <div className="mx-auto min-h-[70vh] max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
      <ProductViewTracker productId={product.id} />
      <Link href="/marketplace" className="focus-ring mb-7 inline-flex items-center gap-2 rounded-sm text-xs text-slate-500 hover:text-white"><ArrowLeft size={14} /> Back to marketplace</Link>
      <div className="grid gap-10 lg:grid-cols-[1fr_340px] xl:gap-16">
        <div>
          <div className="relative aspect-[1.95] overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_68%_36%,rgba(0,229,255,.19),transparent_30%),linear-gradient(135deg,#123c4a,#0d202a_55%,#090f15)]">
            <div className="page-grid absolute inset-0 opacity-60" />
            {product.thumbnail_url ? <div role="img" aria-label={`${product.title} preview`} className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${product.thumbnail_url}")` }} /> : <div className="absolute inset-0 grid place-items-center"><div className="grid size-36 place-items-center rounded-[30px] border border-cyan-100/20 bg-[#07131a]/70 shadow-[0_0_70px_rgba(0,229,255,.14)] rotate-6"><span className="font-mono text-4xl text-cyan-100/60">{product.category_slug.slice(0, 2).toUpperCase()}</span></div></div>}
            <div className="absolute bottom-5 left-5 rounded-full border border-white/10 bg-[#05090d]/65 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-100/75 backdrop-blur">{product.category_name}</div>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500"><Link href={`/categories/${product.category_slug}`} className="hover:text-cyan-100">{product.category_name}</Link><span>/</span><span>Version {product.version}</span></div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">{product.title}</h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-400">{product.description}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3 border-b border-white/[0.07] pb-7">
            <span className="grid size-10 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-sm font-bold text-cyan-100/75">{product.creator_name.slice(0, 1).toUpperCase()}</span>
            <div><Link href={`/creators/${product.creator_username}`} className="focus-ring rounded-sm text-sm font-semibold text-slate-100 hover:text-cyan-100">{product.creator_name}</Link><div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-500">@{product.creator_username}{product.creator_verified ? <BadgeCheck aria-label="Roblox account verified" size={12} className="text-cyan-300" /> : null}</div></div>
            {product.average_rating !== null && product.review_count > 0 ? <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-slate-400"><Star size={13} className="fill-amber-300 text-amber-300" />{product.average_rating.toFixed(1)} <span className="text-slate-600">({product.review_count} verified reviews)</span></span> : <span className="ml-auto text-[11px] text-slate-600">No reviews yet</span>}
          </div>

          <div className="grid gap-8 py-8 md:grid-cols-2">
            <section><h2 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-300">What’s included</h2>{product.features.length ? <ul className="mt-4 grid gap-3">{product.features.map((feature) => <li key={feature} className="flex items-start gap-2 text-xs leading-5 text-slate-400"><Check size={14} className="mt-0.5 shrink-0 text-emerald-300" />{feature}</li>)}</ul> : <p className="mt-3 text-xs text-slate-600">The creator has not added a feature list yet.</p>}</section>
            <section><h2 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-300">Compatibility</h2><p className="mt-4 text-xs leading-6 text-slate-400">{product.compatibility || "Compatibility details have not been supplied."}</p><h3 className="mt-6 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-300">Requirements</h3><p className="mt-2 text-xs leading-6 text-slate-500">{product.requirements || "No additional requirements listed."}</p></section>
          </div>
          <div className="grid gap-8 border-t border-white/[0.07] py-8 md:grid-cols-2">
            <section><h2 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-300">Installation</h2><p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-slate-500">{product.installation || "Installation instructions have not been supplied yet."}</p></section>
            <section><h2 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-300">Product details</h2><dl className="mt-3 grid gap-3 text-xs"><div className="flex justify-between gap-4"><dt className="text-slate-600">Version</dt><dd className="text-slate-300">{product.version}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-600">Released</dt><dd className="text-slate-300">{product.published_at ? new Date(product.published_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "—"}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-600">Files available</dt><dd className="text-slate-300">{fileCount}</dd></div></dl></section>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-white/[0.09] bg-[#09131b]/80 p-5 lg:sticky lg:top-8">
          <div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Current price</p><p className="mt-2 text-2xl font-semibold tracking-tight text-white">{price || "Free"}</p></div><span className="grid size-10 place-items-center rounded-xl border border-cyan-300/15 bg-cyan-300/[0.05] text-cyan-100/80"><ShieldCheck size={18} /></span></div>
          <p className="mt-4 text-[11px] leading-5 text-slate-500">{product.is_free ? "Claim this resource to add it to your library." : "Payment and ownership are not marked complete until verified."}</p>
          {product.sale_original_price_robux ? <p className="mt-2 text-[11px] text-slate-500"><span className="line-through">{formatRobux(product.sale_original_price_robux)}</span><span className="ml-2 text-emerald-200/80">Limited sale</span></p> : null}
          <div className="mt-5 grid gap-2.5">
            {product.is_free ? <FreeClaimButton productId={product.id} alreadyOwned={owned} /> : passUrl ? <>
              <a href={passUrl} target="_blank" rel="noreferrer" className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-300 px-4 py-3 text-xs font-bold text-[#041116] transition hover:bg-cyan-200">Open Game Pass on Roblox <ExternalLink size={14} /></a>
              <PurchaseRequestButton productId={product.id} disabled={!product.creator_verified} />
              {!product.creator_verified ? <p className="rounded-lg border border-amber-300/10 bg-amber-300/[0.04] p-3 text-[10px] leading-5 text-amber-100/65">The creator has not linked a verified Roblox identity, so purchase requests are unavailable.</p> : null}
            </> : <button disabled className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-xs font-semibold text-slate-600">Purchase setup incomplete</button>}
            {owned ? <Link href="/library" className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-xs font-semibold text-slate-200 hover:border-cyan-300/20"><Download size={14} /> Open in your library</Link> : null}
            <WishlistButton productId={product.id} saved={saved} />
          </div>
          {!product.is_free ? <p className="mt-4 text-[10px] leading-5 text-slate-600">Roblox confirms in-experience pass ownership, but does not provide a user-specific purchase history endpoint to external marketplaces. Requests remain pending until supported evidence is reviewed.</p> : null}
          {canReview ? <div className="mt-5 border-t border-white/[0.06] pt-4"><p className="text-[10px] leading-5 text-slate-500">You own this product. Verified purchase reviews are available in your library.</p></div> : null}
        </aside>
      </div>

      <section className="mt-14 border-t border-white/[0.07] pt-9">
        <div className="mb-6 flex items-end justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-200/60">Community feedback</p><h2 className="mt-2 text-2xl font-semibold text-white">Reviews</h2></div><span className="text-xs text-slate-500">{product.review_count} verified {product.review_count === 1 ? "review" : "reviews"}</span></div>
        {canReview ? <div className="mb-6 max-w-2xl"><ProductReviewForm productId={product.id} /></div> : null}
        {reviews.length ? <div className="grid gap-3 md:grid-cols-2">{reviews.map((review) => <article key={review.id} className="rounded-xl border border-white/[0.07] bg-[#09131b]/65 p-4"><div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold text-slate-200">{review.display_name}</p><span className="inline-flex items-center gap-1 text-[11px] text-amber-200"><Star size={12} className="fill-amber-300 text-amber-300" />{review.rating}/5</span></div><p className="mt-2 text-xs leading-6 text-slate-400">{review.body}</p><time className="mt-3 block text-[10px] text-slate-600" dateTime={review.created_at}>{new Date(review.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</time></article>)}</div> : <p className="text-xs text-slate-500">No reviews yet. Buyers can share feedback after a purchase is confirmed.</p>}
      </section>

      {related.products.filter((item) => item.id !== product.id).length ? <section className="mt-16 border-t border-white/[0.06] pt-10"><SectionTitle eyebrow="Keep exploring" title="More in this category" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{related.products.filter((item) => item.id !== product.id).map((item, index) => <ProductCard key={item.id} product={item} index={index} />)}</div></section> : null}
    </div>
  );
}
