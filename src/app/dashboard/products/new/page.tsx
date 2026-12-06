import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProductSubmissionForm } from "@/components/product-submission-form";
import { CATEGORY_SUGGESTIONS } from "@/lib/categories";
import { getCategories } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Category } from "@/lib/types";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=/dashboard/products/new");
  const active = await getCategories();
  const categories: Category[] = active.length ? active : CATEGORY_SUGGESTIONS.map((item, index) => ({ id: item.slug, ...item, sort_order: index }));

  return (
    <div className="mx-auto min-h-[70vh] max-w-[1080px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
      <Link href="/dashboard" className="focus-ring mb-6 inline-flex items-center gap-2 rounded-sm text-xs text-slate-500 hover:text-white"><ArrowLeft size={14} /> Creator studio</Link>
      <div className="mb-8"><p className="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/65">Creator studio</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">New product listing</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">Listings go to review before they appear publicly. Add complete, accurate details and a product file if one is ready.</p></div>
      <ProductSubmissionForm categories={categories} />
    </div>
  );
}
