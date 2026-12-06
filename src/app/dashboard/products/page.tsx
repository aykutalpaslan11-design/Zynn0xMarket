import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";

export const metadata = { title: "Manage listings" };

export default async function ProductsDashboardPage() {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=%2Fdashboard%2Fproducts");
  const { data } = await supabase.from("products").select("id,title,slug,status,price_robux,is_free,updated_at,confirmed_sales_count").eq("creator_id", user.id).order("updated_at", { ascending: false });
  return <div className="mx-auto min-h-[70vh] max-w-[1120px] px-5 py-10 sm:px-8 lg:py-14"><div className="flex flex-wrap items-end justify-between gap-4"><div><Link href="/dashboard" className="text-[11px] text-slate-500 hover:text-white">← Creator studio</Link><h1 className="mt-3 text-3xl font-semibold text-white">Manage listings</h1></div><Link href="/dashboard/products/new" className="focus-ring inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-4 py-3 text-xs font-bold text-[#041116]"><Plus size={14} /> New listing</Link></div>
    <div className="mt-7 overflow-hidden rounded-xl border border-white/[0.07] bg-[#09131b]/55">{(data || []).length ? <div className="divide-y divide-white/[0.06]">{data!.map((product) => <div key={product.id} className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5"><div className="min-w-0"><Link href={`/products/${product.slug}`} className="text-sm font-semibold text-slate-100 hover:text-cyan-100">{product.title}</Link><p className="mt-1 text-[10px] text-slate-600">{product.is_free ? "Free" : `${product.price_robux.toLocaleString()} Robux`} · {product.confirmed_sales_count} confirmed sales · Updated {new Date(product.updated_at).toLocaleDateString()}</p></div><div className="flex items-center gap-2"><span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] capitalize text-slate-400">{product.status.replaceAll("_", " ")}</span>{["draft", "pending_review", "rejected", "published"].includes(product.status) ? <Link href={`/dashboard/products/${product.id}/edit`} className="focus-ring rounded-lg border border-white/10 px-3 py-2 text-[10px] font-semibold text-slate-300 hover:border-cyan-300/25">Edit</Link> : null}</div></div>)}</div> : <div className="p-8 text-center text-xs text-slate-500">No listings yet.</div>}</div>
  </div>;
}
