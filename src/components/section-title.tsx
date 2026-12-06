import type { ReactNode } from "react";

export function SectionTitle({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/70">{eyebrow}</p> : null}
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-[30px]">{title}</h2>
        {description ? <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
