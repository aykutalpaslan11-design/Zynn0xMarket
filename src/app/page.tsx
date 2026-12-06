import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Boxes, Braces, Code2, Compass, Layers3, MoveUpRight, Sparkles } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { ProductCard } from "@/components/product-card";
import { SearchForm } from "@/components/search-form";
import { SectionTitle } from "@/components/section-title";
import { CATEGORY_SUGGESTIONS } from "@/lib/categories";
import { getPublicProducts } from "@/lib/catalog";
import { getSupabaseEnv } from "@/lib/supabase/env";

export default async function HomePage() {
  const [newest, popular, free] = await Promise.all([
    getPublicProducts({ sort: "newest", pageSize: 4 }),
    getPublicProducts({ sort: "popular", pageSize: 4 }),
    getPublicProducts({ freeOnly: true, sort: "newest", pageSize: 3 }),
  ]);
  const configured = Boolean(getSupabaseEnv());

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <div className="page-grid pointer-events-none absolute inset-x-0 top-0 h-[760px] opacity-70" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-36 top-8 size-[560px] rounded-full border border-cyan-300/[0.055] sm:right-0 sm:top-0">
          <div className="absolute inset-10 rounded-full border border-cyan-300/[0.07]" />
          <div className="absolute inset-24 rounded-full border border-cyan-300/[0.08]" />
          <div className="absolute left-1/2 top-1/2 size-[280px] -translate-x-1/2 -translate-y-1/2 rounded-[38%] border border-cyan-200/20 bg-[radial-gradient(circle_at_36%_28%,rgba(0,229,255,.25),rgba(8,33,43,.18)_38%,rgba(5,9,13,.08)_72%)] shadow-[0_0_110px_rgba(0,198,228,.18),inset_0_0_60px_rgba(0,229,255,.08)] rotate-45 float-slow" />
          <div className="absolute left-[57%] top-[29%] size-2 rounded-full bg-cyan-200 shadow-[0_0_22px_5px_rgba(0,229,255,.7)] pulse-soft" />
          <div className="absolute bottom-[23%] left-[20%] size-1.5 rounded-full bg-cyan-200/70 shadow-[0_0_16px_4px_rgba(0,229,255,.5)]" />
        </div>
        <div className="relative mx-auto grid min-h-[680px] max-w-[1440px] items-center gap-12 px-5 pb-20 pt-16 sm:px-8 lg:min-h-[730px] lg:grid-cols-[1.05fr_.95fr] lg:px-12 lg:pb-24 lg:pt-12">
          <div className="relative z-10 max-w-[690px]">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-300/[0.055] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-100/80">
              <span className="size-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_#00e5ff]" />A creator-first Roblox resource marketplace
            </div>
            <h1 className="max-w-[680px] text-[clamp(3.2rem,7vw,6.35rem)] font-semibold leading-[0.98] tracking-[-0.065em] text-white">
              Build worlds<br /><span className="text-gradient">that do more.</span>
            </h1>
            <p className="mt-7 max-w-[510px] text-base leading-7 text-slate-400 sm:text-[17px] sm:leading-8">
              Find the scripts, systems, tools, and assets that help your next Roblox experience move from idea to release.
            </p>
            <div className="mt-8"><SearchForm /></div>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-500">
              <Link href="/marketplace" className="focus-ring inline-flex items-center gap-2 rounded-sm font-semibold text-slate-300 transition hover:text-cyan-100">Explore the marketplace <ArrowRight size={14} /></Link>
              <span className="hidden h-3 w-px bg-white/10 sm:block" />
              <Link href="/dashboard" className="focus-ring inline-flex items-center gap-1.5 rounded-sm hover:text-white">Publish as a creator <ArrowUpRight size={13} /></Link>
            </div>
            <div className="mt-11 flex flex-wrap gap-2">
              {["Creator-made", "Robux pricing", "Secure libraries"].map((item) => <span key={item} className="rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 text-[10px] font-medium tracking-wide text-slate-400">{item}</span>)}
            </div>
          </div>
          <div className="relative mx-auto hidden w-full max-w-[520px] items-center justify-center lg:flex">
            <div className="absolute left-4 top-[18%] h-px w-[84%] rotate-[31deg] bg-gradient-to-r from-transparent via-cyan-300/20 to-transparent" />
            <div className="absolute left-[13%] top-[29%] h-px w-[82%] -rotate-[23deg] bg-gradient-to-r from-transparent via-cyan-300/15 to-transparent" />
            <div className="absolute left-[16%] top-[68%] h-px w-[81%] rotate-[11deg] bg-gradient-to-r from-transparent via-cyan-300/20 to-transparent" />
            <div className="relative grid size-[360px] place-items-center rounded-[42%] border border-cyan-200/[0.15] bg-[radial-gradient(circle_at_50%_48%,rgba(0,229,255,.11),rgba(4,17,24,.35)_52%,transparent_73%)] hero-glow rotate-[-12deg]">
              <div className="absolute inset-8 rounded-[43%] border border-cyan-200/[0.12]" />
              <div className="absolute inset-[68px] rounded-[38%] border border-dashed border-cyan-100/[0.16]" />
              <div className="grid size-44 place-items-center rounded-[28px] border border-cyan-100/20 bg-[#06131a]/75 shadow-[0_0_55px_rgba(0,229,255,.14)] rotate-[12deg]">
                <svg aria-hidden="true" viewBox="0 0 120 120" className="size-[112px] fill-none stroke-cyan-100" strokeWidth="1.25">
                  <path d="M60 12 96 32v44L60 98 24 76V34l36-22Z" opacity=".55" />
                  <path d="M41 43h38M41 53h38M41 63h22M41 73h30" strokeLinecap="round" opacity=".72" />
                  <path d="m52 31 8-5 8 5-8 5-8-5Z" />
                </svg>
              </div>
              <div className="absolute -right-3 top-14 grid size-11 place-items-center rounded-xl border border-cyan-200/20 bg-[#07141b]/90 text-cyan-100 shadow-[0_0_30px_rgba(0,229,255,.14)] rotate-[12deg]"><Braces size={18} /></div>
              <div className="absolute -bottom-3 left-[11%] grid size-10 place-items-center rounded-xl border border-white/10 bg-[#07141b]/90 text-slate-300 shadow-xl rotate-[12deg]"><Layers3 size={16} /></div>
              <div className="absolute -left-7 top-[42%] grid size-9 place-items-center rounded-lg border border-cyan-200/15 bg-[#07141b]/90 text-cyan-100/70 shadow-xl rotate-[12deg]"><Code2 size={15} /></div>
            </div>
            <div className="glass-panel absolute -right-2 top-[16%] rounded-xl px-4 py-3.5 shadow-2xl float-slow">
              <div className="mb-2 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-slate-500"><span className="size-1.5 rounded-full bg-emerald-300" />Studio ready</div>
              <div className="font-mono text-[11px] text-cyan-50/80">local modules<span className="ml-2 text-cyan-300">01 — 08</span></div>
            </div>
            <div className="glass-panel absolute -bottom-5 left-0 rounded-xl px-4 py-3 shadow-2xl">
              <div className="flex items-center gap-3">
                <span className="grid size-8 place-items-center rounded-lg bg-cyan-300/[0.1] text-cyan-100"><Sparkles size={14} /></span>
                <span><span className="block text-[10px] font-semibold text-slate-100">Built for your workflow</span><span className="mt-0.5 block text-[9px] text-slate-500">Find your next building block</span></span>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-300/15 to-transparent" />
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
        <SectionTitle eyebrow="Explore by discipline" title="A better starting point." description="Jump into the kind of resource your project needs next." action={<Link href="/categories" className="focus-ring inline-flex items-center gap-2 rounded-sm text-xs font-semibold text-slate-400 hover:text-white">All categories <ArrowUpRight size={14} /></Link>} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORY_SUGGESTIONS.map((category, index) => {
            const icons = [Braces, Layers3, Compass, Boxes, Code2];
            const Icon = icons[index % icons.length];
            return (
              <Link key={category.slug} href={`/categories/${category.slug}`} className="focus-ring group rounded-xl border border-white/[0.065] bg-white/[0.02] p-4 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.035]">
                <span className="grid size-9 place-items-center rounded-lg border border-white/[0.07] bg-white/[0.035] text-cyan-100/70 transition group-hover:border-cyan-300/20 group-hover:text-cyan-100"><Icon size={17} strokeWidth={1.6} /></span>
                <span className="mt-4 flex items-center justify-between text-sm font-semibold text-slate-200">{category.name}<ArrowUpRight size={13} className="text-slate-700 transition group-hover:text-cyan-200" /></span>
                <span className="mt-1.5 block text-[11px] leading-5 text-slate-500">{category.description}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-12 lg:pb-24">
        <SectionTitle eyebrow="Fresh from the community" title="Latest releases" description="New resources appear here after creator review." action={<Link href="/marketplace?sort=newest" className="focus-ring inline-flex items-center gap-2 rounded-sm text-xs font-semibold text-cyan-100/75 hover:text-cyan-50">Browse all <ArrowUpRight size={14} /></Link>} />
        {newest.products.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{newest.products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <EmptyState title={configured ? "The first releases are loading in." : "Connect is almost ready."} description={configured ? "There aren’t any published resources yet. Check back soon or be the first creator to share something useful." : "This marketplace is ready for its first listings. Sign in to publish, or browse the categories while the catalog is being set up."} />}
      </section>

      {popular.products.length ? <section className="border-y border-white/[0.055] bg-[#081119]/45 py-16 lg:py-20"><div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12"><SectionTitle eyebrow="Trusted by creators" title="Popular this week" description="Ranked by confirmed product purchases. Only real activity appears here." action={<Link href="/marketplace?sort=popular" className="focus-ring inline-flex items-center gap-2 rounded-sm text-xs font-semibold text-cyan-100/75 hover:text-cyan-50">See popular resources <ArrowUpRight size={14} /></Link>} /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{popular.products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div></div></section> : null}

      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="relative overflow-hidden rounded-3xl border border-cyan-200/[0.13] bg-[linear-gradient(112deg,rgba(0,229,255,.08),rgba(9,19,27,.88)_48%,rgba(9,19,27,.96))] p-7 sm:p-10 lg:p-14">
          <div className="absolute -right-16 -top-32 size-[340px] rounded-full border border-cyan-200/[0.08]" />
          <div className="absolute -right-4 -top-20 size-[250px] rounded-full border border-cyan-200/[0.08]" />
          <div className="relative max-w-[690px]">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/70">Build with the community</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Your next useful tool could be yours.</h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-slate-400">Share the systems, assets, and workflows you have already made. Keep your listings organized, versioned, and easy for other creators to discover.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/dashboard" className="focus-ring inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-4 py-3 text-xs font-bold text-[#041116] transition hover:bg-cyan-200">Open creator studio <MoveUpRight size={14} /></Link>
              <Link href="/suggestions" className="focus-ring inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-xs font-semibold text-slate-300 transition hover:border-white/20 hover:text-white">Share an idea <ArrowDownRight size={14} /></Link>
            </div>
          </div>
          {free.products.length ? <div className="mt-12 border-t border-white/[0.08] pt-8"><SectionTitle eyebrow="Open resources" title="Free to get started" action={<Link href="/free" className="focus-ring text-xs text-slate-400 hover:text-white">Explore free <ArrowUpRight size={14} className="ml-1 inline" /></Link>} /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{free.products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div></div> : null}
        </div>
      </section>
    </>
  );
}
