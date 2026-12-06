"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminReviewForm({ kind, id, paid = false }: { kind: "product" | "purchase"; id: string; paid?: boolean }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const router = useRouter();
  async function submit(form: FormData) {
    const decision = String(form.get("decision"));
    const note = String(form.get("note") || "");
    const reference = String(form.get("reference") || "");
    setBusy(true); setError("");
    try {
      const endpoint = kind === "product" ? "/api/admin/review-product" : "/api/admin/review-purchase";
      const body = kind === "product" ? { productId: id, decision, note, evidenceReference: reference } : { purchaseId: id, decision, note, reference };
      const response = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The review could not be saved.");
      setDone(true); router.refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Try again in a moment."); }
    finally { setBusy(false); }
  }
  if (done) return <p role="status" className="mt-4 text-xs text-emerald-200/80">Review saved. The listing or request has been updated.</p>;
  return <form action={submit} className="mt-4 grid gap-3 border-t border-white/[0.06] pt-4">
    {kind === "purchase" || paid ? <label className="grid gap-2 text-[11px] text-slate-300">Evidence reference <span className="text-[10px] text-slate-600">A note, support ticket, or review record that supports your decision.</span><input name="reference" maxLength={500} required={kind === "purchase"} className="form-control" placeholder="Review reference" /></label> : null}
    <label className="grid gap-2 text-[11px] text-slate-300">Review note<textarea name="note" required minLength={kind === "purchase" ? 12 : 12} maxLength={1000} rows={3} className="form-control resize-y" placeholder="Explain the decision." /></label>
    {error ? <p role="alert" className="text-xs text-rose-200/80">{error}</p> : null}
    <div className="flex flex-wrap items-end gap-2"><label className="grid gap-2 text-[10px] text-slate-500">Decision<select name="decision" className="form-control"><option value={kind === "product" ? "publish" : "confirm"}>{kind === "product" ? "Approve listing" : "Confirm with evidence"}</option><option value="reject">Reject / request changes</option></select></label><button type="submit" disabled={busy} className="focus-ring rounded-lg bg-cyan-300 px-4 py-2.5 text-[11px] font-bold text-[#041116] hover:bg-cyan-200 disabled:opacity-60">{busy ? "Saving…" : "Save review"}</button></div>
  </form>;
}
