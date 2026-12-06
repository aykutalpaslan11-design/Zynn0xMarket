import Link from "next/link";
import { redirect } from "next/navigation";
import { Download, PackageOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";

export const metadata = { title: "Your library" };

export default async function LibraryPage() {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=%2Flibrary");
  const { data: entries } = await supabase.from("library_entries").select("id, product_id, source, granted_at").eq("user_id", user.id).order("granted_at", { ascending: false });
  const ids = (entries || []).map((item) => item.product_id);
  const [{ data: products }, { data: files }] = ids.length ? await Promise.all([
    supabase.from("products").select("id,title,slug,version,thumbnail_path").in("id", ids),
    supabase.from("product_files").select("id,product_id,file_name,version_id").in("product_id", ids).order("created_at", { ascending: false }),
  ]) : [{ data: [] }, { data: [] }];
  return <div className="mx-auto min-h-[70vh] max-w-[1120px] px-5 py-10 sm:px-8 lg:py-14"><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-200/65">Your account</p><h1 className="mt-2 text-3xl font-semibold text-white">Your library</h1><p className="mt-3 text-sm text-slate-500">Free claims and confirmed purchases appear here. Pending requests do not unlock files.</p>
    {(entries || []).length ? <div className="mt-7 grid gap-4 sm:grid-cols-2">{entries!.map((entry) => { const product = products?.find((item) => item.id === entry.product_id); const productFiles = files?.filter((item) => item.product_id === entry.product_id) || []; return <article key={entry.id} className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#09131b]/65">{product?.thumbnail_path ? <div role="img" aria-label={`${product.title} cover`} className="aspect-[2.4] bg-cover bg-center" style={{ backgroundImage: `url("${supabase.storage.from("product-media").getPublicUrl(product.thumbnail_path).data.publicUrl}")` }} /> : <div className="page-grid aspect-[2.4] bg-gradient-to-br from-[#123c4a] to-[#081119]" />}<div className="p-4"><div className="flex items-start justify-between gap-3"><div><Link href={`/products/${product?.slug || ""}`} className="text-sm font-semibold text-white hover:text-cyan-100">{product?.title || "Resource"}</Link><p className="mt-1 text-[10px] capitalize text-slate-600">{entry.source.replaceAll("_", " ")} · added {new Date(entry.granted_at).toLocaleDateString()}</p></div><PackageOpen size={16} className="text-cyan-100/65" /></div><p className="mt-3 text-[10px] text-slate-500">Current version {product?.version || "—"}</p>{productFiles.length ? <div className="mt-4 grid gap-2">{productFiles.map((file) => <a key={file.id} href={`/api/download/${file.id}`} className="focus-ring inline-flex items-center justify-between gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-[10px] font-medium text-slate-200 hover:border-cyan-300/25"><span className="truncate">{file.file_name}</span><Download size={13} className="shrink-0 text-cyan-100/75" /></a>)}</div> : <p className="mt-3 rounded-lg bg-black/10 p-3 text-[10px] text-slate-600">No downloadable files are attached yet.</p>}</div></article>; })}</div> : <div className="mt-8 rounded-xl border border-dashed border-white/10 p-8 text-center"><PackageOpen className="mx-auto size-7 text-slate-600" /><p className="mt-3 text-sm text-slate-300">Your library is empty</p><p className="mt-2 text-xs text-slate-500">Browse free resources or request review for a paid purchase.</p><Link href="/marketplace" className="mt-4 inline-block text-xs font-semibold text-cyan-100 hover:underline">Explore the marketplace</Link></div>}
  </div>;
}
