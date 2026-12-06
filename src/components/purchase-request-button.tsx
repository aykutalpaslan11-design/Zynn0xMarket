"use client";

import { useState } from "react";
import { ArrowUpRight, LoaderCircle } from "lucide-react";

export function PurchaseRequestButton({ productId, disabled = false }: { productId: string; disabled?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function requestReview() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/purchases", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId }) });
      const result = await response.json();
      if (response.status === 401) {
        window.location.assign(`/auth/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      if (!response.ok) throw new Error(result.error || "A verification request could not be started.");
      setMessage(result.message || "Request recorded as pending. No library access was granted.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-2">
      <button type="button" onClick={requestReview} disabled={busy || disabled} className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-cyan-200/20 bg-cyan-300/[0.08] px-4 py-3 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-300/[0.13] disabled:cursor-not-allowed disabled:opacity-40">
        {busy ? <LoaderCircle size={14} className="animate-spin" /> : <ArrowUpRight size={14} />}Request purchase review
      </button>
      {message ? <p role="status" className="rounded-lg border border-amber-300/10 bg-amber-300/[0.04] p-3 text-[10px] leading-5 text-amber-100/70">{message}</p> : null}
    </div>
  );
}
