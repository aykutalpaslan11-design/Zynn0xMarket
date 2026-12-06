"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";
import { getSupabaseEnv } from "@/lib/supabase/env";

export function AuthForm({ mode, next = "/dashboard" }: { mode: "login" | "register"; next?: string }) {
  const router = useRouter();
  const configured = Boolean(getSupabaseEnv());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const isRegister = mode === "register";

  async function submit(formData: FormData) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const supabase = createClient();
      const email = String(formData.get("email") || "").trim();
      const password = String(formData.get("password") || "");
      if (isRegister) {
        const username = String(formData.get("username") || "").trim().toLowerCase();
        const displayName = String(formData.get("displayName") || "").trim();
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { username, display_name: displayName }, emailRedirectTo: `${window.location.origin}/api/auth/callback?next=${encodeURIComponent(next)}` },
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setMessage("Check your email for the confirmation link. Your account will be ready after you confirm it.");
          return;
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
      }
      router.replace(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn’t complete that request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form action={submit} className="grid gap-4">
      {!configured ? <p role="status" className="rounded-lg border border-amber-300/15 bg-amber-300/[0.05] p-3 text-xs leading-5 text-amber-100/80">Account services are not configured. Add your Supabase URL and publishable key to `.env.local`; setup steps are in `README.md`.</p> : null}
      {isRegister ? <>
        <label className="grid gap-2 text-xs font-medium text-slate-300">Display name<input name="displayName" autoComplete="name" required maxLength={40} className="h-11 rounded-lg border border-white/10 bg-[#05090d] px-3 text-sm text-white outline-none focus:border-cyan-300/40" /></label>
        <label className="grid gap-2 text-xs font-medium text-slate-300">Username<input name="username" autoComplete="username" required minLength={3} maxLength={24} pattern="[A-Za-z0-9_-]+" className="h-11 rounded-lg border border-white/10 bg-[#05090d] px-3 text-sm text-white outline-none focus:border-cyan-300/40" /><span className="text-[10px] text-slate-600">3–24 letters, numbers, underscores, or hyphens.</span></label>
      </> : null}
      <label className="grid gap-2 text-xs font-medium text-slate-300">Email<input name="email" type="email" autoComplete="email" required maxLength={254} className="h-11 rounded-lg border border-white/10 bg-[#05090d] px-3 text-sm text-white outline-none focus:border-cyan-300/40" /></label>
      <label className="grid gap-2 text-xs font-medium text-slate-300">Password<input name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} required minLength={isRegister ? 10 : 1} maxLength={128} className="h-11 rounded-lg border border-white/10 bg-[#05090d] px-3 text-sm text-white outline-none focus:border-cyan-300/40" />{isRegister ? <span className="text-[10px] text-slate-600">Use at least 10 characters.</span> : null}</label>
      {error ? <p role="alert" className="rounded-lg border border-rose-300/15 bg-rose-300/[0.05] p-3 text-xs leading-5 text-rose-200/80">{error}</p> : null}
      {message ? <p role="status" className="rounded-lg border border-cyan-300/15 bg-cyan-300/[0.05] p-3 text-xs leading-5 text-cyan-100/80">{message}</p> : null}
      <button type="submit" disabled={busy || !configured} className="focus-ring mt-1 inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-cyan-300 px-4 text-sm font-bold text-[#041116] transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60">
        {busy ? <LoaderCircle size={16} className="animate-spin" /> : null}{!configured ? "Setup required" : isRegister ? "Create account" : "Log in"}{!busy && configured ? <ArrowRight size={15} /> : null}
      </button>
      <p className="text-center text-[11px] text-slate-500">{isRegister ? <>Already have an account? <Link href="/auth/login" className="text-cyan-100 hover:underline">Log in</Link></> : <>New here? <Link href="/auth/register" className="text-cyan-100 hover:underline">Create an account</Link></>}</p>
      {!isRegister ? <Link href="/auth/reset-password" className="text-center text-[10px] text-slate-600 hover:text-slate-300">Forgot your password?</Link> : null}
    </form>
  );
}
