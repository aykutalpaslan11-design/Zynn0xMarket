"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";

export function WishlistButton({ productId, saved }: { productId: string; saved: boolean }) {
  const [active, setActive] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  async function toggle() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/wishlist", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ productId, saved: !active }) });
      const result = await response.json();
      if (response.status === 401) { window.location.assign(`/auth/login?next=${encodeURIComponent(window.location.pathname)}`); return; }
      if (!response.ok) throw new Error(result.error || "The wishlist could not be updated.");
      setActive(!active);
      router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Try again in a moment."); }
    finally { setBusy(false); }
  }
  return <div><button type="button" onClick={toggle} disabled={busy} aria-pressed={active} className="focus-ring inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-xs font-semibold text-slate-300 transition hover:border-cyan-300/25 hover:text-cyan-100 disabled:opacity-60"><Heart size={14} className={active ? "fill-rose-300 text-rose-300" : ""} />{active ? "Saved to wishlist" : "Save to wishlist"}</button>{message ? <p role="alert" className="mt-2 text-[10px] text-rose-200/80">{message}</p> : null}</div>;
}
