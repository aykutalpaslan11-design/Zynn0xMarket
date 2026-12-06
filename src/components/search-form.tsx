import { Search } from "lucide-react";

export function SearchForm({ value = "", compact = false }: { value?: string; compact?: boolean }) {
  return (
    <form action="/marketplace" role="search" className={`flex w-full items-center gap-3 rounded-xl border border-white/10 bg-[#071118]/90 p-1.5 focus-within:border-cyan-300/40 focus-within:shadow-[0_0_0_3px_rgba(0,229,255,.08)] ${compact ? "max-w-md" : "max-w-[620px]"}`}>
      <label htmlFor={compact ? "market-search-compact" : "market-search"} className="sr-only">Search marketplace products</label>
      <Search aria-hidden="true" size={18} className="ml-3 shrink-0 text-cyan-100/65" />
      <input id={compact ? "market-search-compact" : "market-search"} name="q" defaultValue={value} maxLength={80} placeholder="Search scripts, systems, tools…" className="h-11 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-600" />
      <button type="submit" className="focus-ring rounded-lg bg-cyan-300 px-4 py-3 text-xs font-bold text-[#041116] transition hover:bg-cyan-200">Search</button>
    </form>
  );
}
