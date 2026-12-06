import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/dashboard" } = await searchParams;
  return (
    <div className="mx-auto grid min-h-[72vh] max-w-[1080px] items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[.8fr_1fr] lg:px-12">
      <div><p className="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/65">Welcome back</p><h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Pick up where<br />you left off.</h1><p className="mt-4 max-w-sm text-sm leading-6 text-slate-500">Your saved resources, creator tools, and community activity are waiting.</p><Link href="/marketplace" className="mt-7 inline-flex text-xs text-cyan-100/75 hover:text-white">Browse without logging in <span className="ml-2">↗</span></Link></div>
      <div className="glass-panel rounded-2xl p-6 sm:p-8"><h2 className="text-lg font-semibold text-white">Log in to Zynn0x</h2><p className="mt-1 mb-6 text-xs text-slate-500">Use the email and password for your marketplace account.</p><AuthForm mode="login" next={next} /></div>
    </div>
  );
}
