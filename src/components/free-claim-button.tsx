"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, LoaderCircle } from "lucide-react";

export function FreeClaimButton({ productId, alreadyOwned }: { productId: string; alreadyOwned: boolean }) {
  const [owned, setOwned] = useState(alreadyOwned);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function claim() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/claims", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId }) });
      const result = await response.json();
      if (response.status === 401) {
        window.location.assign(`/auth/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      if (!response.ok) throw new Error(result.error || "The resource could not be added right now.");
      setOwned(true);
      setMessage("Added to your library.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (owned) return <Link href="/library" className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-300 px-4 py-3 text-xs font-bold text-[#041116]"><Check size={14} /> In your library</Link>;

  return (
    <>
      <button type="button" onClick={claim} disabled={busy} className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-300 px-4 py-3 text-xs font-bold text-[#041116] transition hover:bg-cyan-200 disabled:cursor-wait disabled:opacity-70">
        {busy ? <LoaderCircle size={14} className="animate-spin" /> : <Check size={14} />}Claim for free
      </button>
      {message ? <p role="status" className="text-[11px] leading-5 text-rose-200/80">{message}</p> : null}
    </>
  );
}
