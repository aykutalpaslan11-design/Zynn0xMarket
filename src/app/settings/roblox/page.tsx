import Link from "next/link";
import { redirect } from "next/navigation";
import { BadgeCheck, ExternalLink, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";

export const metadata = { title: "Roblox connection" };

export default async function RobloxSettingsPage({ searchParams }: { searchParams: Promise<{ error?: string; connected?: string }> }) {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=%2Fsettings%2Froblox");
  const [{ data: account }, params] = await Promise.all([
    supabase.from("roblox_accounts").select("roblox_user_id,roblox_username,profile_url,verified_at").eq("user_id", user.id).maybeSingle(), searchParams,
  ]);
  const configured = Boolean(process.env.ROBLOX_OAUTH_CLIENT_ID && process.env.ROBLOX_OAUTH_CLIENT_SECRET && process.env.SUPABASE_SERVICE_ROLE_KEY);
  const errors: Record<string, string> = { setup: "Roblox sign-in is not configured for this installation yet.", state: "The connection timed out or the session changed. Start again from this page.", denied: "The Roblox connection was cancelled.", verify: "Roblox could not verify the sign-in response. Try again later." };
  return <div className="mx-auto min-h-[70vh] max-w-3xl px-5 py-10 sm:px-8 lg:py-14"><Link href="/settings" className="text-[11px] text-slate-500 hover:text-white">← Account settings</Link><p className="mt-6 text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-200/65">Secure account link</p><h1 className="mt-2 text-3xl font-semibold text-white">Connect Roblox</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">We use Roblox’s official sign-in to confirm your public account identity. Zynn0x Market never asks for your Roblox password or cookies.</p>
    {params.connected ? <p role="status" className="mt-5 rounded-lg border border-emerald-300/15 bg-emerald-300/[0.04] p-3 text-xs text-emerald-100/80">Roblox account connected successfully.</p> : null}
    {params.error ? <p role="alert" className="mt-5 rounded-lg border border-amber-300/15 bg-amber-300/[0.04] p-3 text-xs text-amber-100/80">{errors[params.error] || "The connection could not be completed."}</p> : null}
    <div className="mt-7 rounded-2xl border border-white/[0.07] bg-[#09131b]/65 p-5 sm:p-7">{account ? <div className="flex flex-wrap items-center justify-between gap-4"><div><div className="flex items-center gap-2"><BadgeCheck size={17} className="text-cyan-200" /><h2 className="text-base font-semibold text-white">{account.roblox_username}</h2></div><p className="mt-2 text-xs text-slate-500">Verified on {new Date(account.verified_at).toLocaleDateString()}</p></div><a href={account.profile_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-xs text-slate-300 hover:border-cyan-300/25">View Roblox profile <ExternalLink size={13} /></a></div> : <><div className="flex items-center gap-2 text-slate-200"><ShieldCheck size={17} className="text-cyan-200" /><h2 className="text-sm font-semibold">Verify your Roblox identity</h2></div><ol className="mt-4 grid gap-2 text-xs leading-6 text-slate-500"><li>1. Continue to Roblox and approve the profile access request.</li><li>2. We check the signed identity response and store your Roblox user ID.</li><li>3. Return here to see your verified profile badge.</li></ol>{configured ? <a href="/api/roblox/start" className="focus-ring mt-5 inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-4 py-3 text-xs font-bold text-[#041116] hover:bg-cyan-200">Continue to Roblox <ExternalLink size={14} /></a> : <p className="mt-5 rounded-lg border border-amber-300/10 bg-amber-300/[0.04] p-3 text-[11px] leading-5 text-amber-100/70">The app needs a Roblox OAuth application and server-side credentials before this button can be enabled. Setup steps are in the project README.</p>}</>}</div>
  </div>;
}
