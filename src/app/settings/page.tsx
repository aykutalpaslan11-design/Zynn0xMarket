import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Bell, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";
import { ProfileSettingsForm } from "@/components/profile-settings-form";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";

export const metadata = { title: "Account settings" };

export default async function SettingsPage() {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=%2Fsettings");
  const { data: profile } = await supabase.from("profiles").select("username,display_name,biography,is_public,avatar_url").eq("id", user.id).maybeSingle();
  if (!profile) return <div className="mx-auto max-w-xl px-5 py-16 text-center text-sm text-slate-400">Your profile is still being prepared. Refresh this page in a moment.</div>;
  return <div className="mx-auto min-h-[70vh] max-w-[1080px] px-5 py-10 sm:px-8 lg:py-14"><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-200/65">Your account</p><h1 className="mt-2 text-3xl font-semibold text-white">Account settings</h1><p className="mt-3 text-sm text-slate-500">Manage your public profile and account connections.</p>
    <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_300px]"><section className="rounded-2xl border border-white/[0.07] bg-[#09131b]/65 p-5 sm:p-7"><div className="mb-6 flex items-center gap-2 text-sm font-semibold text-white"><UserRound size={15} className="text-cyan-100/70" /> Public profile</div><ProfileSettingsForm profile={profile} /></section>
      <aside className="grid content-start gap-3"><Link href="/settings/roblox" className="rounded-xl border border-white/[0.07] bg-[#09131b]/65 p-4 hover:border-cyan-300/20"><div className="flex items-center gap-2 text-cyan-100"><ShieldCheck size={15} /><span className="text-xs font-semibold">Roblox connection</span></div><p className="mt-2 text-[10px] leading-5 text-slate-500">Connect through Roblox’s official sign-in. Never enter your Roblox password here.</p><span className="mt-3 inline-flex items-center gap-1 text-[10px] font-semibold text-cyan-100">Manage connection <ArrowUpRight size={12} /></span></Link>
        <Link href="/notifications" className="rounded-xl border border-white/[0.07] bg-[#09131b]/65 p-4 hover:border-cyan-300/20"><div className="flex items-center gap-2 text-cyan-100"><Bell size={15} /><span className="text-xs font-semibold">Notifications</span></div><p className="mt-2 text-[10px] leading-5 text-slate-500">See product updates and review results.</p></Link>
        <div className="rounded-xl border border-white/[0.07] bg-[#09131b]/65 p-4"><div className="flex items-center gap-2 text-cyan-100"><LockKeyhole size={15} /><span className="text-xs font-semibold">Password</span></div><p className="mt-2 text-[10px] leading-5 text-slate-500">Use the password reset link to choose a new password.</p><Link href="/auth/reset-password" className="mt-3 inline-block text-[10px] font-semibold text-cyan-100 hover:underline">Send reset link</Link></div>
        <Link href={`/creators/${profile.username}`} className="rounded-xl border border-white/[0.07] px-4 py-3 text-[11px] font-semibold text-slate-400 hover:text-white">View public profile <ArrowUpRight size={13} className="ml-1 inline" /></Link>
      </aside>
    </div>
  </div>;
}
