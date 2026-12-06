"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, LoaderCircle, UploadCloud } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";
import { productSubmissionSchema } from "@/lib/validation";
import type { Category } from "@/lib/types";

function safeFileName(value: string) {
  return value.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(-120) || "upload";
}

export function ProductSubmissionForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [isFree, setIsFree] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    setError("");
    try {
      const form = new FormData(event.currentTarget);
      const features = String(form.get("features") || "").split("\n").map((item) => item.trim()).filter(Boolean);
      const parsed = productSubmissionSchema.safeParse({
        title: form.get("title"),
        shortDescription: form.get("shortDescription"),
        description: form.get("description"),
        categorySlug: form.get("categorySlug"),
        features,
        requirements: String(form.get("requirements") || "").trim() || null,
        installation: String(form.get("installation") || "").trim() || null,
        compatibility: String(form.get("compatibility") || "").trim() || null,
        version: String(form.get("version") || "1.0.0").trim(),
        priceRobux: isFree ? 0 : Number(form.get("priceRobux")),
        isFree,
        gamePassId: isFree ? null : String(form.get("gamePassId") || "").trim() || null,
      });
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Check the product information and try again.");

      const thumbnail = form.get("thumbnail");
      const files = form.getAll("files").filter((item): item is File => item instanceof File && item.size > 0);
      if (thumbnail instanceof File && thumbnail.size > 0) {
        if (!["image/png", "image/jpeg", "image/webp"].includes(thumbnail.type) || thumbnail.size > 5 * 1024 * 1024) throw new Error("Choose a PNG, JPG, or WebP product image under 5 MB.");
      }
      if (files.some((file) => file.size > 100 * 1024 * 1024)) throw new Error("Each product file must be under 100 MB.");

      const response = await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const result = await response.json();
      if (response.status === 401) {
        window.location.assign(`/auth/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      if (!response.ok) throw new Error(result.error || "The product could not be saved.");

      if (thumbnail instanceof File && thumbnail.size > 0 || files.length > 0) {
        setStatus("Listing saved. Uploading your files…");
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Your listing was saved, but your sign-in expired before file uploads started.");

        if (thumbnail instanceof File && thumbnail.size > 0) {
          const extension = thumbnail.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
          const key = `${user.id}/${result.product.id}/thumbnail.${extension}`;
          const { error: uploadError } = await supabase.storage.from("product-media").upload(key, thumbnail, { contentType: thumbnail.type, upsert: false });
          if (uploadError) throw new Error(`The listing was saved, but the thumbnail upload failed: ${uploadError.message}`);
          const updateResponse = await fetch(`/api/products/${result.product.id}/thumbnail`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ storageKey: key }) });
          if (!updateResponse.ok) throw new Error("The listing was saved, but the thumbnail could not be linked.");
        }

        for (const file of files) {
          const key = `${user.id}/${result.product.id}/${parsed.data.version}/${crypto.randomUUID()}-${safeFileName(file.name)}`;
          const { error: uploadError } = await supabase.storage.from("product-downloads").upload(key, file, { contentType: file.type || "application/octet-stream", upsert: false });
          if (uploadError) throw new Error(`The listing was saved, but ${file.name} could not be uploaded: ${uploadError.message}`);
          const fileResponse = await fetch(`/api/products/${result.product.id}/files`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ storageKey: key, fileName: file.name, fileSize: file.size, contentType: file.type || "application/octet-stream", version: parsed.data.version }) });
          if (!fileResponse.ok) throw new Error(`The listing was saved, but ${file.name} could not be attached.`);
        }
      }

      setStatus("Submitted for review. It will appear in the marketplace after approval.");
      router.push("/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
      setStatus("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-6">
      <section className="grid gap-4 rounded-xl border border-white/[0.065] bg-black/10 p-4 sm:grid-cols-2 sm:p-5">
        <div className="sm:col-span-2"><h2 className="text-sm font-semibold text-slate-100">Listing details</h2><p className="mt-1 text-[11px] text-slate-500">Give creators enough information to know what they’re getting.</p></div>
        <label className="grid gap-2 text-xs font-medium text-slate-300">Product title<input name="title" required minLength={3} maxLength={80} className="form-control" placeholder="e.g. Modular interaction framework" /></label>
        <label className="grid gap-2 text-xs font-medium text-slate-300">Category<select name="categorySlug" required defaultValue="" className="form-control"><option value="" disabled>Choose a category</option>{categories.map((category) => <option value={category.slug} key={category.id}>{category.name}</option>)}</select></label>
        <label className="grid gap-2 text-xs font-medium text-slate-300 sm:col-span-2">Short description<input name="shortDescription" required maxLength={180} className="form-control" placeholder="A clear one-line summary" /></label>
        <label className="grid gap-2 text-xs font-medium text-slate-300 sm:col-span-2">Full description<textarea name="description" required minLength={20} maxLength={6000} rows={6} className="form-control resize-y" placeholder="Describe the resource and the problem it solves." /></label>
        <label className="grid gap-2 text-xs font-medium text-slate-300 sm:col-span-2">Features <span className="text-[10px] font-normal text-slate-600">One feature per line, up to 12.</span><textarea name="features" rows={4} maxLength={1500} className="form-control resize-y" placeholder="Modular setup\nClear server/client separation\nDocumented extension points" /></label>
      </section>

      <section className="grid gap-4 rounded-xl border border-white/[0.065] bg-black/10 p-4 sm:grid-cols-2 sm:p-5">
        <div className="sm:col-span-2"><h2 className="text-sm font-semibold text-slate-100">Price and compatibility</h2><p className="mt-1 text-[11px] text-slate-500">Prices are shown in Robux. Product ownership remains pending until verified.</p></div>
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-white/10 bg-white/[0.025] p-3 sm:col-span-2"><input type="checkbox" checked={isFree} onChange={(event) => setIsFree(event.target.checked)} className="mt-0.5 accent-cyan-300" /><span><span className="block text-xs font-semibold text-slate-200">Free resource</span><span className="mt-1 block text-[10px] leading-5 text-slate-500">Users will need to sign in to add it to their library.</span></span></label>
        {!isFree ? <>
          <label className="grid gap-2 text-xs font-medium text-slate-300">Price in Robux<input name="priceRobux" type="number" required min={1} max={1000000} step={1} className="form-control" placeholder="100" /></label>
          <label className="grid gap-2 text-xs font-medium text-slate-300">Roblox Game Pass ID <span className="text-[10px] font-normal text-slate-600">Needed to request purchase review.</span><input name="gamePassId" inputMode="numeric" pattern="[0-9]{1,24}" className="form-control" placeholder="123456789" /></label>
        </> : null}
        <label className="grid gap-2 text-xs font-medium text-slate-300">Version<input name="version" required maxLength={32} defaultValue="1.0.0" className="form-control" /></label>
        <label className="grid gap-2 text-xs font-medium text-slate-300">Compatibility<input name="compatibility" maxLength={600} className="form-control" placeholder="Roblox Studio, R15, Luau…" /></label>
        <label className="grid gap-2 text-xs font-medium text-slate-300 sm:col-span-2">Requirements<textarea name="requirements" rows={2} maxLength={1200} className="form-control resize-y" placeholder="Any dependencies, permissions, or setup prerequisites" /></label>
        <label className="grid gap-2 text-xs font-medium text-slate-300 sm:col-span-2">Installation instructions<textarea name="installation" rows={4} maxLength={3000} className="form-control resize-y" placeholder="Step-by-step installation instructions" /></label>
      </section>

      <section className="grid gap-4 rounded-xl border border-white/[0.065] bg-black/10 p-4 sm:grid-cols-2 sm:p-5">
        <div className="sm:col-span-2"><h2 className="text-sm font-semibold text-slate-100">Files and preview</h2><p className="mt-1 text-[11px] text-slate-500">Files are kept private and can only be downloaded by owners or the creator.</p></div>
        <label className="grid gap-2 text-xs font-medium text-slate-300">Product thumbnail <span className="text-[10px] font-normal text-slate-600">PNG, JPG, or WebP under 5 MB.</span><input name="thumbnail" type="file" accept="image/png,image/jpeg,image/webp" className="form-control file:mr-3 file:border-0 file:bg-transparent file:text-[10px] file:font-semibold file:text-cyan-100" /></label>
        <label className="grid gap-2 text-xs font-medium text-slate-300">Product files <span className="text-[10px] font-normal text-slate-600">Up to 100 MB each. ZIP, PDF, TXT, Lua, RBXM, RBXMX, PNG.</span><input name="files" type="file" multiple accept=".zip,.pdf,.txt,.lua,.rbxm,.rbxmx,.png,.jpg,.jpeg,.webp" className="form-control file:mr-3 file:border-0 file:bg-transparent file:text-[10px] file:font-semibold file:text-cyan-100" /></label>
      </section>

      {error ? <p role="alert" className="rounded-lg border border-rose-300/15 bg-rose-300/[0.05] p-3 text-xs leading-5 text-rose-200/80">{error}</p> : null}
      {status ? <p role="status" className="rounded-lg border border-cyan-300/15 bg-cyan-300/[0.05] p-3 text-xs leading-5 text-cyan-100/80">{status}</p> : null}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" onClick={() => router.back()} className="focus-ring rounded-lg border border-white/10 px-4 py-3 text-xs font-semibold text-slate-400 hover:text-white">Cancel</button><button type="submit" disabled={busy} className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-300 px-5 py-3 text-xs font-bold text-[#041116] transition hover:bg-cyan-200 disabled:cursor-wait disabled:opacity-70">{busy ? <LoaderCircle size={15} className="animate-spin" /> : <UploadCloud size={15} />}Submit for review</button></div>
      <p className="text-center text-[10px] leading-5 text-slate-600">Listings are reviewed before appearing publicly. Product files stay private until an owner or the creator requests an authenticated download.</p>
    </form>
  );
}
