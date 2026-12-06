"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp } from "lucide-react";

export function SuggestionVoteButton({ suggestionId, initialVoted, count }: { suggestionId: string; initialVoted: boolean; count: number }) {
  const [voted, setVoted] = useState(initialVoted);
  const [votes, setVotes] = useState(count);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function toggle() {
    setBusy(true);
    try {
      const response = await fetch("/api/suggestions/vote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ suggestionId, voted: !voted }) });
      if (response.status === 401) { window.location.assign(`/auth/login?next=${encodeURIComponent("/suggestions")}`); return; }
      if (!response.ok) return;
      setVoted(!voted); setVotes(Math.max(0, votes + (voted ? -1 : 1))); router.refresh();
    } finally { setBusy(false); }
  }
  return <button type="button" onClick={toggle} disabled={busy} aria-pressed={voted} className={`focus-ring inline-flex min-w-16 items-center justify-center gap-1 rounded-lg border px-3 py-2 text-xs ${voted ? "border-cyan-300/30 bg-cyan-300/[0.06] text-cyan-100" : "border-white/10 text-slate-400 hover:text-white"}`}><ArrowUp size={13} />{votes}</button>;
}
