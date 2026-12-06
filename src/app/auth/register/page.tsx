import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Create account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/dashboard" } = await searchParams;
  return (
    <div className="mx-auto grid min-h-[72vh] max-w-[1080px] items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[.8fr_1fr] lg:px-12">
      <div><p className="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/65">Start building together</p><h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Make room for<br />your next idea.</h1><p className="mt-4 max-w-sm text-sm leading-6 text-slate-500">Create an account to save resources, claim free releases, and publish your own work.</p></div>
      <div className="glass-panel rounded-2xl p-6 sm:p-8"><h2 className="text-lg font-semibold text-white">Create your account</h2><p className="mt-1 mb-6 text-xs text-slate-500">You can connect your Roblox account after signing in.</p><AuthForm mode="register" next={next} /></div>
    </div>
  );
}
