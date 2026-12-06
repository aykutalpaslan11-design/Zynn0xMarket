import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#05090d]/70">
      <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-9 md:flex-row md:items-end md:justify-between">
          <div>
            <BrandMark />
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-500">A focused marketplace for the people building what comes next on Roblox.</p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-7 gap-y-3 text-xs font-medium text-slate-500">
            <Link className="hover:text-cyan-100" href="/marketplace">Marketplace</Link>
            <Link className="hover:text-cyan-100" href="/dashboard">Creator studio</Link>
            <Link className="hover:text-cyan-100" href="/suggestions">Suggestions</Link>
            <Link className="hover:text-cyan-100" href="/library">Your library</Link>
            <Link className="hover:text-cyan-100" href="/settings">Account settings</Link>
          </nav>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-white/[0.06] pt-5 text-[11px] text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Zynn0x Market</span>
          <span>Community-made tools for Roblox creators.</span>
        </div>
      </div>
    </footer>
  );
}
