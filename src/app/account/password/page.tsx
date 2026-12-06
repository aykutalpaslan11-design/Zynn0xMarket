"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export default function UpdatePasswordPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(form: FormData) {
    setBusy(true); setMessage(""); setError("");
    try {
      const password = String(form.get("password") || "");
      if (password.length < 10 || password.length > 128) throw new Error("Use a password between 10 and 128 characters.");
      const { error: updateError } = await createClient().auth.updateUser({ password });
      if (updateError) throw updateError;
      setMessage("Password updated. You can now sign in with it.");
    } catch (caught) { setError(caught instanceof Error ? caught.message : "The password could not be updated."); }
    finally { setBusy(false); }
  }
  return <div className="mx-auto grid min-h-[70vh] max-w-xl items-center px-5 py-12"><div className="glass-panel rounded-2xl p-6 sm:p-8"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-200/65">Account recovery</p><h1 className="mt-2 text-2xl font-semibold text-white">Choose a new password</h1><p className="mt-2 text-sm text-slate-500">Use at least 10 characters and keep it private.</p><form action={submit} className="mt-6 grid gap-4"><label className="grid gap-2 text-xs text-slate-300">New password<input name="password" type="password" minLength={10} maxLength={128} autoComplete="new-password" required className="form-control" /></label>{message ? <p role="status" className="text-xs text-emerald-200/80">{message}</p> : null}{error ? <p role="alert" className="text-xs text-rose-200/80">{error}</p> : null}<button disabled={busy} className="focus-ring rounded-lg bg-cyan-300 px-4 py-3 text-xs font-bold text-[#041116] disabled:opacity-60">{busy ? "Updating…" : "Update password"}</button></form><Link href="/settings" className="mt-5 inline-block text-xs text-slate-500 hover:text-white">Back to settings</Link></div></div>;
}
