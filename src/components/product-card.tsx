import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Box, Star } from "lucide-react";
import { formatRobux } from "@/lib/format";
import type { ProductWithCreator } from "@/lib/types";

const artworkStyles = [
  "from-[#123c4a] via-[#0d2430] to-[#0b1118]",
  "from-[#17364d] via-[#10212b] to-[#0b1218]",
  "from-[#164a50] via-[#122a31] to-[#0a1218]",
  "from-[#273b54] via-[#14212b] to-[#0a1116]",
];

export function ProductCard({ product, index = 0 }: { product: ProductWithCreator; index?: number }) {
  const artwork = artworkStyles[index % artworkStyles.length];
  return (
    <article className="group overflow-hidden rounded-2xl border border-white/[0.075] bg-[#09131b]/80 transition duration-300 hover:-translate-y-1 hover:border-cyan-300/25 hover:shadow-[0_18px_55px_rgba(0,0,0,.32)]">
      <Link href={`/products/${product.slug}`} className="focus-ring block rounded-t-2xl">
        <div className={`relative aspect-[1.62] overflow-hidden bg-gradient-to-br ${artwork}`}>
          {product.thumbnail_url ? <div aria-label={`${product.title} preview`} role="img" className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-[1.025]" style={{ backgroundImage: `url("${product.thumbnail_url}")` }} /> : null}
          <div className="page-grid absolute inset-0 opacity-70" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_68%_36%,rgba(0,229,255,.16),transparent_30%)]" />
          <div className="absolute left-5 top-5 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.24em] text-cyan-100/70">
            <span className="size-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_#00e5ff]" />{product.category_name}
          </div>
          <Box aria-hidden="true" className="absolute bottom-5 right-6 size-11 text-cyan-100/30 transition duration-300 group-hover:scale-110 group-hover:text-cyan-100/55" strokeWidth={1.15} />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#09131b]/70 to-transparent" />
        </div>
      </Link>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/products/${product.slug}`} className="focus-ring rounded-sm text-base font-semibold leading-6 text-white transition group-hover:text-cyan-50">{product.title}</Link>
            <p className="mt-1.5 line-clamp-2 min-h-10 text-[12px] leading-5 text-slate-500">{product.short_description}</p>
          </div>
          <ArrowUpRight aria-hidden="true" size={15} className="mt-1 shrink-0 text-slate-700 transition group-hover:text-cyan-200" />
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
          <div className="flex min-w-0 items-center gap-2 text-[11px] text-slate-500">
            <span className="grid size-6 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-[9px] font-bold text-cyan-100/75">{product.creator_name.slice(0, 1).toUpperCase()}</span>
            <span className="truncate">{product.creator_name}</span>
            {product.creator_verified ? <BadgeCheck aria-label="Roblox account verified" size={13} className="shrink-0 text-cyan-300" /> : null}
          </div>
          <div className="flex shrink-0 items-center gap-3">
            {product.average_rating !== null && product.review_count > 0 ? <span className="inline-flex items-center gap-1 text-[11px] text-slate-400"><Star size={12} className="fill-amber-300 text-amber-300" />{product.average_rating.toFixed(1)}</span> : null}
            <span className="text-right text-[12px] font-semibold text-cyan-100">{product.is_free ? "Free" : <span className="inline-flex flex-col items-end"><span>{formatRobux(product.display_price_robux)}</span>{product.sale_original_price_robux ? <span className="text-[10px] font-normal text-slate-600 line-through">{formatRobux(product.sale_original_price_robux)}</span> : null}</span>}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
