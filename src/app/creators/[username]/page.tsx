import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Box, CalendarDays } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return { title: `@${username}` };
}

export default async function CreatorProfilePage({ params }: { params: Promise<{ username: string }> }) {
  if (!isSupabaseConfigured()) notFound();
  const { username } = await params;
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("id,username,display_name,avatar_url,biography,roblox_verified,created_at,is_public").eq("username", username.toLowerCase()).maybeSingle();
  if (!profile || !profile.is_public) notFound();
  const { data } = await supabase.from("product_catalog").select("*").eq("creator_id", profile.id).eq("status", "published").order("published_at", { ascending: false }).limit(24);
  const products = (data || []).map((product) => ({ ...product, average_rating: product.rating_average, review_count: product.review_count, thumbnail_url: product.thumbnail_path ? supabase.storage.from("product-media").getPublicUrl(product.thumbnail_path).data.publicUrl : null }));
  return <div className="mx-auto min-h-[70vh] max-w-[1280px] px-5 py-10 sm:px-8 lg:py-14"><Link href="/marketplace" className="text-[11px] text-slate-500 hover:text-white">← Marketplace</Link><section className="mt-6 rounded-2xl border border-white/[0.07] bg-[#09131b]/65 p-5 sm:p-8"><div className="flex flex-wrap items-center gap-5">{profile.avatar_url ? <img src={profile.avatar_url} alt={`${profile.display_name} profile`} className="size-20 rounded-2xl border border-white/10 object-cover" /> : <div className="grid size-20 place-items-center rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] text-3xl font-semibold text-cyan-100/70">{profile.display_name.slice(0, 1).toUpperCase()}</div>}<div><div className="flex items-center gap-2"><h1 className="text-2xl font-semibold text-white">{profile.display_name}</h1>{profile.roblox_verified ? <BadgeCheck aria-label="Roblox account verified" size={17} className="text-cyan-200" /> : null}</div><p className="mt-1 text-xs text-slate-500">@{profile.username}{profile.roblox_verified ? " · Roblox identity verified" : ""}</p><p className="mt-2 inline-flex items-center gap-1.5 text-[10px] text-slate-600"><CalendarDays size={12} /> Member since {new Date(profile.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long" })}</p></div></div>{profile.biography ? <p className="mt-6 max-w-3xl whitespace-pre-wrap text-sm leading-7 text-slate-400">{profile.biography}</p> : <p className="mt-6 text-xs text-slate-600">This creator hasn’t added a bio yet.</p>}</section>
    <div className="mb-5 mt-10 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-200/60">Creator catalog</p><h2 className="mt-2 text-2xl font-semibold text-white">Published resources</h2></div><span className="text-xs text-slate-500">{products.length} listings</span></div>
    {products.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <div className="rounded-xl border border-dashed border-white/10 p-8 text-center"><Box className="mx-auto size-6 text-slate-600" /><p className="mt-3 text-xs text-slate-500">No published resources yet.</p></div>}
  </div>;
}
