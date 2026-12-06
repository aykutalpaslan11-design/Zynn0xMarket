"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export default function ResetPasswordPage() {
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function submit(formData: FormData) {
    setNotice("");
    setError("");
    try {
      const email = String(formData.get("email") || "").trim();
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/api/auth/callback?next=/account/password` });
      if (resetError) throw resetError;
      setNotice("If that email belongs to an account, a password reset link is on its way.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The reset link could not be sent.");
    }
  }

  return <div className="mx-auto grid min-h-[70vh] max-w-xl items-center px-5 py-12"><div className="glass-panel rounded-2xl p-6 sm:p-8"><h1 className="text-2xl font-semibold text-white">Reset your password</h1><p className="mt-2 text-sm text-slate-500">We’ll send a reset link if the address belongs to an account.</p><form action={submit} className="mt-6 grid gap-4"><label className="grid gap-2 text-xs text-slate-300">Email<input name="email" type="email" required autoComplete="email" className="h-11 rounded-lg border border-white/10 bg-[#05090d] px-3 text-sm text-white outline-none focus:border-cyan-300/40" /></label>{notice ? <p role="status" className="text-xs text-cyan-100/80">{notice}</p> : null}{error ? <p role="alert" className="text-xs text-rose-200/80">{error}</p> : null}<button className="focus-ring rounded-lg bg-cyan-300 px-4 py-3 text-xs font-bold text-[#041116] hover:bg-cyan-200">Send reset link</button></form><Link href="/auth/login" className="mt-5 inline-block text-xs text-slate-500 hover:text-white">Back to log in</Link></div></div>;
}
