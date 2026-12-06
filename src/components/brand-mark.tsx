import Link from "next/link";

export function BrandMark() {
  return (
    <Link href="/" aria-label="Zynn0x Market home" className="focus-ring inline-flex items-center gap-3 rounded-sm">
      <span className="relative grid size-9 place-items-center rounded-xl border border-cyan-300/30 bg-cyan-300/[0.07] shadow-[0_0_26px_rgba(0,229,255,.12)]">
        <svg aria-hidden="true" viewBox="0 0 28 28" className="size-6 fill-none stroke-[#00e5ff]" strokeWidth="1.7">
          <path d="M5 8.5 14 4l9 4.5-9 4.7L5 8.5Z" />
          <path d="M5 14 14 18.5 23 14M5 19.5 14 24l9-4.5" />
          <path d="M14 8.2v8.4" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className="block text-[13px] font-bold tracking-[0.13em] text-white">ZYNN0X</span>
        <span className="block text-[9px] font-semibold tracking-[0.28em] text-cyan-100/55">MARKET</span>
      </span>
    </Link>
  );
}
