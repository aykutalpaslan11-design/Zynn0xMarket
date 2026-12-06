import Link from "next/link";
import { ArrowUpRight, Database } from "lucide-react";

export function SupabaseSetupNotice() {
  return (
    <div className="mx-auto grid min-h-[65vh] max-w-3xl content-center px-5 py-12 sm:px-8">
      <section className="glass-panel rounded-2xl p-6 text-center sm:p-9">
        <span className="mx-auto grid size-12 place-items-center rounded-xl border border-cyan-300/20 bg-cyan-300/[0.06] text-cyan-100/80">
          <Database size={20} />
        </span>
        <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-200/65">Backend setup</p>
        <h1 className="mt-2 text-2xl font-semibold text-white">Connect Supabase to continue</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-400">
          Accounts, creator tools, and your library need a Supabase project. Add its URL and publishable key to the root .env.local file, then restart the app.
        </p>
        <p className="mx-auto mt-3 max-w-lg text-xs leading-6 text-slate-500">
          Apply the schema in supabase/migrations. Staff tools and Roblox linking also need server-only credentials. See the project README for setup steps.
        </p>
        <Link href="/marketplace" className="focus-ring mt-6 inline-flex items-center gap-2 rounded-lg border border-cyan-200/20 bg-cyan-300/[0.08] px-4 py-2.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-300/[0.14]">
          Browse the marketplace <ArrowUpRight size={14} />
        </Link>
      </section>
    </div>
  );
}
