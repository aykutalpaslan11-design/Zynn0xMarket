"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Category, Product } from "@/lib/types";
import { productSubmissionSchema } from "@/lib/validation";

type SaleRow = { original_price_robux: number; sale_price_robux: number; ends_at: string; active: boolean } | null;

export function ProductEditorForm({ product, categories, sale }: { product: Product; categories: Category[]; sale: SaleRow }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();
  async function submit(form: FormData) {
    setBusy(true); setError(""); setMessage("");
    try {
      const features = String(form.get("features") || "").split("\n").map((item) => item.trim()).filter(Boolean);
      const parsed = productSubmissionSchema.safeParse({
        title: form.get("title"), shortDescription: form.get("shortDescription"), description: form.get("description"), categorySlug: form.get("categorySlug"), features,
        requirements: String(form.get("requirements") || "").trim() || null, installation: String(form.get("installation") || "").trim() || null, compatibility: String(form.get("compatibility") || "").trim() || null,
        version: String(form.get("version") || "1.0.0"), priceRobux: form.get("isFree") === "on" ? 0 : Number(form.get("priceRobux")), isFree: form.get("isFree") === "on", gamePassId: form.get("isFree") === "on" ? null : String(form.get("gamePassId") || "").trim() || null,
      });
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Check the listing details.");
      const response = await fetch(`/api/products/${product.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(parsed.data) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The listing could not be updated.");
      setMessage("Listing updated and sent for review."); router.refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Try again in a moment."); }
    finally { setBusy(false); }
  }
  async function archive() {
    if (!window.confirm("Archive this listing? It will disappear from the public marketplace.")) return;
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The listing could not be archived.");
      router.push("/dashboard/products"); router.refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Try again in a moment."); }
    finally { setBusy(false); }
  }
  const basePrice = product.is_free ? 0 : product.price_robux;
  const defaultCategory = categories.find((item) => item.id === product.category_id)?.slug || "";
  return <div className="grid gap-7"><form action={submit} className="grid gap-5 rounded-2xl border border-white/[0.07] bg-[#09131b]/65 p-5 sm:p-7">
    <div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-xs text-slate-300">Title<input name="title" defaultValue={product.title} required minLength={3} maxLength={80} className="form-control" /></label><label className="grid gap-2 text-xs text-slate-300">Category<select name="categorySlug" defaultValue={defaultCategory} className="form-control">{categories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}</select></label><label className="grid gap-2 text-xs text-slate-300 sm:col-span-2">Short description<input name="shortDescription" defaultValue={product.short_description} required maxLength={180} className="form-control" /></label><label className="grid gap-2 text-xs text-slate-300 sm:col-span-2">Full description<textarea name="description" defaultValue={product.description} required minLength={20} maxLength={6000} rows={6} className="form-control resize-y" /></label><label className="grid gap-2 text-xs text-slate-300 sm:col-span-2">Features, one per line<textarea name="features" defaultValue={product.features.join("\n")} maxLength={1500} rows={4} className="form-control resize-y" /></label><label className="grid gap-2 text-xs text-slate-300">Version<input name="version" defaultValue={product.version} maxLength={32} className="form-control" /></label><label className="grid gap-2 text-xs text-slate-300">Compatibility<input name="compatibility" defaultValue={product.compatibility || ""} maxLength={600} className="form-control" /></label><label className="grid gap-2 text-xs text-slate-300 sm:col-span-2">Requirements<textarea name="requirements" defaultValue={product.requirements || ""} maxLength={1200} rows={2} className="form-control resize-y" /></label><label className="grid gap-2 text-xs text-slate-300 sm:col-span-2">Installation instructions<textarea name="installation" defaultValue={product.installation || ""} maxLength={3000} rows={3} className="form-control resize-y" /></label></div>
    <div className="grid gap-4 border-t border-white/[0.06] pt-5 sm:grid-cols-2"><label className="flex items-start gap-3 text-xs text-slate-300"><input type="checkbox" name="isFree" defaultChecked={product.is_free} className="mt-0.5 accent-cyan-300" /><span>Free resource</span></label>{!product.is_free ? <><label className="grid gap-2 text-xs text-slate-300">Price in Robux<input name="priceRobux" type="number" min={1} max={1000000} step={1} defaultValue={basePrice} required className="form-control" /></label><label className="grid gap-2 text-xs text-slate-300 sm:col-span-2">Roblox Game Pass ID<input name="gamePassId" defaultValue={product.game_pass_id || ""} inputMode="numeric" pattern="[0-9]{1,24}" className="form-control" /></label></> : null}<p className="text-[10px] leading-5 text-slate-600 sm:col-span-2">Saving edits sends a published listing back through review. Files and thumbnails remain attached.</p></div>
    {error ? <p role="alert" className="text-xs text-rose-200/80">{error}</p> : null}{message ? <p role="status" className="text-xs text-emerald-200/80">{message}</p> : null}<button disabled={busy} className="focus-ring justify-self-start rounded-lg bg-cyan-300 px-5 py-3 text-xs font-bold text-[#041116] hover:bg-cyan-200 disabled:opacity-60">{busy ? "Saving…" : "Save and send for review"}</button>
  </form>
  <section className="rounded-2xl border border-white/[0.07] bg-[#09131b]/55 p-5"><h2 className="text-sm font-semibold text-white">Sale price</h2><p className="mt-1 text-[10px] text-slate-500">A sale is shown only during its scheduled dates. The base listing price stays unchanged.</p><form action={async (form) => { setBusy(true); setError(""); try { const response = await fetch(`/api/products/${product.id}/sale`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ salePrice: Number(form.get("salePrice")), durationDays: Number(form.get("durationDays")) }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error || "The sale could not be saved."); setMessage("Sale scheduled."); router.refresh(); } catch (caught) { setError(caught instanceof Error ? caught.message : "Try again later."); } finally { setBusy(false); } }} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]"><label className="grid gap-2 text-[10px] text-slate-500">Sale price (Robux)<input name="salePrice" type="number" min={1} max={1000000} required defaultValue={sale?.sale_price_robux || ""} className="form-control" /></label><label className="grid gap-2 text-[10px] text-slate-500">Duration<select name="durationDays" defaultValue="7" className="form-control"><option value="1">1 day</option><option value="3">3 days</option><option value="7">7 days</option><option value="14">14 days</option><option value="30">30 days</option></select></label><button disabled={busy || product.is_free} className="focus-ring self-end rounded-lg border border-cyan-300/20 px-4 py-3 text-[10px] font-semibold text-cyan-100 disabled:opacity-50">Schedule sale</button></form>{sale?.active ? <p className="mt-3 text-[10px] text-emerald-200/80">Sale ends {new Date(sale.ends_at).toLocaleString()}.</p> : null}<p className="mt-2 text-[10px] leading-5 text-slate-600">The discount must be below the current price. Discounts are display-only; Robux payment remains on Roblox.</p></section>
  <section className="rounded-2xl border border-rose-300/10 bg-rose-300/[0.025] p-5"><h2 className="text-sm font-semibold text-slate-200">Archive listing</h2><p className="mt-1 text-xs text-slate-500">Archived listings are removed from marketplace search. Existing owners keep their library access.</p><button type="button" onClick={() => void archive()} disabled={busy} className="focus-ring mt-4 rounded-lg border border-rose-300/20 px-4 py-2.5 text-[10px] font-semibold text-rose-100/80 hover:bg-rose-300/[0.05] disabled:opacity-50">Archive this listing</button></section></div>;
}
