import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, ArrowRight, Box, Eye, Plus, ShoppingBag, Users, Download } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";

export const metadata = { title: "Creator studio" };

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=%2Fdashboard");
  const [{ data: profile }, { data: products }, { count: libraryCount }, { count: unreadCount }] = await Promise.all([
    supabase.from("profiles").select("display_name, role").eq("id", user.id).maybeSingle(),
    supabase.from("products").select("id, title, slug, status, confirmed_sales_count, updated_at, price_robux, is_free").eq("creator_id", user.id).order("updated_at", { ascending: false }).limit(50),
    supabase.from("library_entries").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", user.id).is("read_at", null),
  ]);
  const ownedProducts = products || [];
  const ids = ownedProducts.map((product) => product.id);
  const [{ data: stats }, { count: confirmedSales }] = ids.length ? await Promise.all([
    supabase.from("product_stats").select("product_id, views_count, downloads_count").in("product_id", ids),
    supabase.from("purchases").select("id", { count: "exact", head: true }).in("product_id", ids).eq("status", "confirmed"),
  ]) : [{ data: [] }, { count: 0 }];
  const totalViews = (stats || []).reduce((sum, item) => sum + Number(item.views_count), 0);
  const totalDownloads = (stats || []).reduce((sum, item) => sum + Number(item.downloads_count), 0);
  const publishedCount = ownedProducts.filter((product) => product.status === "published").length;
  const role = profile?.role || "user";
  const metrics = [
    [Box, "Published listings", String(publishedCount)], [ShoppingBag, "Confirmed purchases", String(confirmedSales || 0)], [Eye, "Product views", totalViews.toLocaleString()], [Download, "Downloads", totalDownloads.toLocaleString()],
  ] as const;
  return <div className="mx-auto min-h-[70vh] max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
    <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/65">Creator studio</p><h1 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">Welcome, {profile?.display_name || "creator"}</h1><p className="mt-3 text-sm text-slate-500">Manage your listings and see activity recorded by the marketplace.</p></div><Link href="/dashboard/products/new" className="focus-ring inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-4 py-3 text-xs font-bold text-[#041116] hover:bg-cyan-200"><Plus size={15} /> New listing</Link></div>
    <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(([Icon, label, value]) => <div key={label} className="rounded-xl border border-white/[0.07] bg-[#09131b]/65 p-4"><div className="flex items-center justify-between"><span className="text-[11px] text-slate-500">{label}</span><Icon size={15} className="text-cyan-200/60" /></div><p className="mt-4 text-2xl font-semibold text-white">{value}</p></div>)}</div>
    <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_290px]">
      <section className="rounded-2xl border border-white/[0.07] bg-[#09131b]/55 p-5"><div className="flex items-center justify-between gap-3"><div><h2 className="text-sm font-semibold text-white">Your listings</h2><p className="mt-1 text-[11px] text-slate-500">Each listing shows its current review and publication status.</p></div><Link href="/dashboard/products" className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-100 hover:underline">Manage all <ArrowRight size={13} /></Link></div>
        {ownedProducts.length ? <div className="mt-4 divide-y divide-white/[0.06]">{ownedProducts.slice(0, 8).map((product) => <div key={product.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><Link href={`/products/${product.slug}`} className="text-sm font-medium text-slate-200 hover:text-cyan-100">{product.title}</Link><p className="mt-1 text-[10px] text-slate-600">Updated {new Date(product.updated_at).toLocaleDateString()} · {product.is_free ? "Free" : `${product.price_robux.toLocaleString()} Robux`}</p></div><span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] capitalize text-slate-400">{product.status.replaceAll("_", " ")}</span></div>)}</div> : <div className="mt-5 rounded-xl border border-dashed border-white/10 p-6 text-center"><p className="text-sm text-slate-300">No listings yet</p><p className="mt-2 text-xs text-slate-500">Create your first resource listing to get started.</p></div>}
      </section>
      <aside className="grid content-start gap-3"><Link href="/library" className="rounded-xl border border-white/[0.07] bg-[#09131b]/55 p-4 hover:border-cyan-300/20"><div className="flex items-center gap-2 text-cyan-100"><Users size={15} /><span className="text-xs font-semibold">Your library</span></div><p className="mt-3 text-2xl font-semibold text-white">{libraryCount || 0}</p><p className="mt-1 text-[10px] text-slate-500">Resources you can access</p></Link><Link href="/notifications" className="rounded-xl border border-white/[0.07] bg-[#09131b]/55 p-4 hover:border-cyan-300/20"><div className="flex items-center gap-2 text-cyan-100"><Activity size={15} /><span className="text-xs font-semibold">Notifications</span></div><p className="mt-2 text-xs text-slate-500">{unreadCount || 0} unread updates</p></Link>{["owner", "admin", "moderator", "support"].includes(role) ? <Link href="/admin" className="rounded-xl border border-cyan-300/15 bg-cyan-300/[0.035] p-4 text-xs font-semibold text-cyan-100">Open marketplace review tools <ArrowRight size={13} className="ml-1 inline" /></Link> : null}</aside>
    </div>
  </div>;
}
