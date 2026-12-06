"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function NotificationList({ items }: { items: { id: string; title: string; message: string; created_at: string; read_at: string | null }[] }) {
  const [error, setError] = useState("");
  const router = useRouter();
  async function markRead(id: string) {
    setError("");
    const response = await fetch("/api/notifications/read", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ notificationId: id }) });
    if (!response.ok) { setError("This notification could not be marked as read."); return; }
    router.refresh();
  }
  return <div className="grid gap-3">{items.map((item) => <article key={item.id} className={`rounded-xl border p-4 ${item.read_at ? "border-white/[0.06] bg-[#09131b]/40" : "border-cyan-300/15 bg-cyan-300/[0.035]"}`}><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-sm font-semibold text-slate-100">{item.title}</h2><p className="mt-2 text-xs leading-6 text-slate-400">{item.message}</p><time className="mt-3 block text-[10px] text-slate-600" dateTime={item.created_at}>{new Date(item.created_at).toLocaleString()}</time></div>{!item.read_at ? <button onClick={() => void markRead(item.id)} className="text-[10px] font-semibold text-cyan-100 hover:underline">Mark read</button> : <span className="text-[10px] text-slate-600">Read</span>}</div></article>)}{error ? <p role="alert" className="text-xs text-rose-200/80">{error}</p> : null}</div>;
}
