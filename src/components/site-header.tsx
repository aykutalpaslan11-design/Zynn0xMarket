import Link from "next/link";
import { ArrowUpRight, Menu, Search, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const links = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/free", label: "Free resources" },
  { href: "/categories", label: "Categories" },
  { href: "/suggestions", label: "Community" },
];

export async function SiteHeader() {
  let account: { username: string; display_name: string } | null = null;
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from("profiles").select("username, display_name").eq("id", user.id).maybeSingle();
        account = data;
      }
    } catch { /* Public navigation remains available during an auth outage. */ }
  }
  return (
    <header className="relative z-30 border-b border-white/[0.06] bg-[#05090d]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <BrandMark />
        <nav aria-label="Main navigation" className="hidden items-center gap-8 xl:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="focus-ring rounded-sm text-[13px] font-medium text-slate-400 transition hover:text-white">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 xl:flex">
          <Link href="/marketplace" aria-label="Search marketplace" className="focus-ring grid size-10 place-items-center rounded-xl border border-white/[0.08] text-slate-400 transition hover:border-cyan-300/30 hover:text-cyan-100">
            <Search size={17} />
          </Link>
          {account ? <><Link href="/dashboard" className="focus-ring rounded-lg px-3 py-2.5 text-[12px] font-semibold text-slate-300 transition hover:text-white">Creator studio</Link><Link href="/library" className="focus-ring rounded-lg px-3 py-2.5 text-[12px] font-semibold text-slate-300 transition hover:text-white">Library</Link><Link href="/settings" aria-label={`Settings for ${account.display_name}`} className="focus-ring inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-4 py-2.5 text-[12px] font-bold text-[#041116] transition hover:bg-cyan-200">{account.display_name}<ArrowUpRight size={14} /></Link><form action="/api/auth/signout" method="post"><button className="focus-ring rounded-lg px-2 py-2.5 text-[11px] text-slate-500 hover:text-white">Sign out</button></form></> : <><Link href="/auth/login" className="focus-ring rounded-lg px-4 py-2.5 text-[13px] font-semibold text-slate-300 transition hover:text-white">Log in</Link><Link href="/auth/register" className="focus-ring inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-4 py-2.5 text-[13px] font-bold text-[#041116] transition hover:bg-cyan-200"><Sparkles size={14} /> Join the market</Link></>}
        </div>
        <details className="group relative xl:hidden">
          <summary aria-label="Toggle main menu" className="focus-ring grid size-10 cursor-pointer list-none place-items-center rounded-xl border border-white/10 text-slate-300 [&::-webkit-details-marker]:hidden">
            <Menu size={19} />
          </summary>
          <div className="glass-panel absolute right-0 top-12 z-50 w-64 rounded-2xl p-3 shadow-2xl">
            <nav aria-label="Mobile navigation" className="grid">
              {links.map((link) => (
                <Link key={link.href} href={link.href} className="rounded-lg px-3 py-3 text-sm text-slate-300 hover:bg-white/[0.05] hover:text-white">{link.label}</Link>
              ))}
              {account ? <><Link href="/dashboard" className="rounded-lg px-3 py-3 text-sm text-slate-300 hover:bg-white/[0.05]">Creator studio</Link><Link href="/library" className="rounded-lg px-3 py-3 text-sm text-slate-300 hover:bg-white/[0.05]">Library</Link><Link href="/settings" className="rounded-lg px-3 py-3 text-sm text-slate-300 hover:bg-white/[0.05]">Account settings</Link><form action="/api/auth/signout" method="post"><button className="w-full rounded-lg px-3 py-3 text-left text-sm text-slate-400 hover:bg-white/[0.05]">Sign out</button></form></> : <><Link href="/auth/login" className="mt-1 rounded-lg px-3 py-3 text-sm text-slate-300 hover:bg-white/[0.05]">Log in</Link><Link href="/auth/register" className="mt-2 flex items-center justify-between rounded-lg bg-cyan-300 px-3 py-3 text-sm font-bold text-[#041116]">Create account <ArrowUpRight size={16} /></Link></>}
            </nav>
          </div>
        </details>
      </div>
    </header>
  );
}
