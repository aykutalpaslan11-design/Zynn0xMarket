"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ProductReviewForm({ productId }: { productId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  async function submit(form: FormData) {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/reviews", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ productId, rating: Number(form.get("rating")), body: String(form.get("body") || "") }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The review could not be saved.");
      setDone(true); router.refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Try again in a moment."); }
    finally { setBusy(false); }
  }
  if (done) return <p role="status" className="rounded-lg border border-emerald-300/15 bg-emerald-300/[0.05] p-3 text-xs text-emerald-100/80">Thanks. Your verified review has been added.</p>;
  return <form action={submit} className="grid gap-3 rounded-xl border border-white/[0.07] bg-black/10 p-4">
    <label className="grid gap-2 text-xs text-slate-300">Rating<select name="rating" defaultValue="5" className="form-control"><option value="5">5 — Excellent</option><option value="4">4 — Good</option><option value="3">3 — Okay</option><option value="2">2 — Needs work</option><option value="1">1 — Poor</option></select></label>
    <label className="grid gap-2 text-xs text-slate-300">Your review<textarea name="body" required minLength={10} maxLength={2000} rows={4} className="form-control resize-y" placeholder="Share what worked well for you." /></label>
    {error ? <p role="alert" className="text-xs text-rose-200/80">{error}</p> : null}
    <button disabled={busy} className="focus-ring justify-self-start rounded-lg bg-cyan-300 px-4 py-2.5 text-xs font-bold text-[#041116] hover:bg-cyan-200 disabled:opacity-60">{busy ? "Saving…" : "Post verified review"}</button>
  </form>;
}
