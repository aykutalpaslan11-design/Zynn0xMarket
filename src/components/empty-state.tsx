import Link from "next/link";
import { ArrowUpRight, Boxes } from "lucide-react";

export function EmptyState({ title = "The first releases are loading in.", description = "There aren’t any published resources here yet. Check back soon or be the first creator to share something useful.", actionHref = "/dashboard", actionLabel = "Become a creator" }: { title?: string; description?: string; actionHref?: string; actionLabel?: string }) {
  return (
    <div className="glass-panel relative overflow-hidden rounded-2xl px-6 py-12 text-center sm:px-10">
      <div className="absolute inset-x-0 top-0 h-px scanline opacity-60" />
      <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.06] text-cyan-100/70"><Boxes size={24} strokeWidth={1.5} /></span>
      <h3 className="mt-5 text-lg font-semibold text-white">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{description}</p>
      <Link href={actionHref} className="focus-ring mt-6 inline-flex items-center gap-2 rounded-lg border border-cyan-200/20 bg-cyan-300/[0.08] px-4 py-2.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-300/[0.14]">
        {actionLabel}<ArrowUpRight size={14} />
      </Link>
    </div>
  );
}
