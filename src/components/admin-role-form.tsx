"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminRoleForm() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(form: FormData) {
    setBusy(true); setMessage(""); setError("");
    try {
      const response = await fetch("/api/admin/roles", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ userId: form.get("userId"), role: form.get("role") }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The role could not be updated.");
      setMessage("Role updated."); router.refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Try again in a moment."); }
    finally { setBusy(false); }
  }
  return <form action={submit} className="grid gap-3 sm:grid-cols-[1fr_170px_auto]"><label className="grid gap-2 text-[10px] text-slate-500">Supabase user ID<input name="userId" required className="form-control" placeholder="UUID from the user profile" /></label><label className="grid gap-2 text-[10px] text-slate-500">Role<select name="role" className="form-control"><option value="admin">Admin</option><option value="moderator">Moderator</option><option value="support">Support</option><option value="user">Remove role</option></select></label><button disabled={busy} className="focus-ring self-end rounded-lg border border-cyan-300/20 px-4 py-3 text-[10px] font-semibold text-cyan-100 hover:bg-cyan-300/[0.05] disabled:opacity-60">{busy ? "Saving…" : "Update role"}</button>{message ? <p role="status" className="text-[10px] text-emerald-200/80 sm:col-span-3">{message}</p> : null}{error ? <p role="alert" className="text-[10px] text-rose-200/80 sm:col-span-3">{error}</p> : null}</form>;
}
