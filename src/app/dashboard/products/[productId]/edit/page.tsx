import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ProductEditorForm } from "@/components/product-editor-form";
import { CATEGORY_SUGGESTIONS } from "@/lib/categories";
import { getCategories } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Category } from "@/lib/types";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";

export const metadata = { title: "Edit listing" };

export default async function EditProductPage({ params }: { params: Promise<{ productId: string }> }) {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;
  const { productId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/auth/login?next=${encodeURIComponent(`/dashboard/products/${productId}/edit`)}`);
  const { data: product } = await supabase.from("products").select("*").eq("id", productId).eq("creator_id", user.id).maybeSingle();
  if (!product || product.status === "archived") notFound();
  const [{ data: sale }, active] = await Promise.all([
    supabase.from("sales").select("original_price_robux,sale_price_robux,ends_at,active").eq("product_id", productId).maybeSingle(),
    getCategories(),
  ]);
  const categories: Category[] = active.length ? active : CATEGORY_SUGGESTIONS.map((item, index) => ({ id: item.slug, ...item, sort_order: index }));
  return <div className="mx-auto min-h-[70vh] max-w-[1080px] px-5 py-10 sm:px-8 lg:py-14"><Link href="/dashboard/products" className="text-[11px] text-slate-500 hover:text-white">← Manage listings</Link><p className="mt-6 text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-200/65">Creator studio</p><h1 className="mt-2 text-3xl font-semibold text-white">Edit {product.title}</h1><p className="mt-3 text-sm text-slate-500">Changes to a published listing go back through review. Product files remain attached.</p><div className="mt-7"><ProductEditorForm product={product} categories={categories} sale={sale} /></div></div>;
}
