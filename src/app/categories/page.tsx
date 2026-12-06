import Link from "next/link";
import { ArrowUpRight, Boxes } from "lucide-react";
import { SectionTitle } from "@/components/section-title";
import { CATEGORY_SUGGESTIONS } from "@/lib/categories";

export const metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <div className="mx-auto min-h-[70vh] max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <SectionTitle eyebrow="Find your building block" title="Browse categories" description="Choose a discipline to find focused resources for your Roblox project." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {CATEGORY_SUGGESTIONS.map((category, index) => (
          <Link href={`/categories/${category.slug}`} key={category.slug} className="focus-ring group rounded-2xl border border-white/[0.07] bg-[#09131b]/70 p-6 transition hover:border-cyan-200/25 hover:bg-cyan-300/[0.035]">
            <div className="flex items-start justify-between"><span className="grid size-11 place-items-center rounded-xl border border-cyan-200/[0.12] bg-cyan-300/[0.05] text-cyan-100/70"><Boxes size={20} strokeWidth={1.45} /></span><span className="text-[10px] font-mono text-slate-700">0{index + 1}</span></div>
            <h2 className="mt-6 text-lg font-semibold text-white">{category.name}</h2>
            <p className="mt-2 text-xs leading-5 text-slate-500">{category.description}</p>
            <span className="mt-7 inline-flex items-center gap-2 text-[11px] font-semibold text-cyan-100/70 group-hover:text-cyan-50">Explore <ArrowUpRight size={13} /></span>
          </Link>
        ))}
      </div>
    </div>
  );
}
