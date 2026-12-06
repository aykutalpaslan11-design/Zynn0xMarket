"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function SuggestionForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const router = useRouter();
  async function submit(form: FormData) {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/suggestions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ title: form.get("title"), description: form.get("description") }) });
      const result = await response.json();
      if (response.status === 401) { window.location.assign(`/auth/login?next=${encodeURIComponent("/suggestions")}`); return; }
      if (!response.ok) throw new Error(result.error || "The idea could not be saved.");
      setDone(true); router.refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Try again later."); }
    finally { setBusy(false); }
  }
  return <form action={submit} className="grid gap-3 rounded-xl border border-white/[0.07] bg-[#09131b]/65 p-4">
    <label className="grid gap-2 text-xs text-slate-300">Idea title<input name="title" required minLength={4} maxLength={120} className="form-control" placeholder="A helpful improvement" /></label>
    <label className="grid gap-2 text-xs text-slate-300">Details<textarea name="description" required minLength={20} maxLength={4000} rows={4} className="form-control resize-y" placeholder="Share what would help the creator community." /></label>
    {error ? <p role="alert" className="text-xs text-rose-200/80">{error}</p> : null}
    {done ? <p role="status" className="text-xs text-emerald-200/80">Your idea was shared.</p> : null}
    <button disabled={busy} className="focus-ring justify-self-start rounded-lg bg-cyan-300 px-4 py-2.5 text-xs font-bold text-[#041116] hover:bg-cyan-200 disabled:opacity-60">{busy ? "Sharing…" : "Share an idea"}</button>
  </form>;
}
