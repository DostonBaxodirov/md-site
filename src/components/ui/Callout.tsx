import type { ReactNode } from "react";
import { IconAlert, IconBook, IconChat, IconExample, IconIdea, IconPlus } from "./Icons";

const VARIANTS = {
  idea: { label: "Asosiy g'oya", Icon: IconIdea, ring: "border-s1/30", bg: "bg-s1/[0.07]", icon: "text-[#7db8ff]" },
  example: { label: "Misol", Icon: IconExample, ring: "border-s3/30", bg: "bg-s3/[0.07]", icon: "text-[#3fd4b0]" },
  warning: { label: "Muhim", Icon: IconAlert, ring: "border-warn/30", bg: "bg-warn/[0.06]", icon: "text-warn" },
  simple: { label: "Oddiy tilda", Icon: IconChat, ring: "border-s7/30", bg: "bg-s7/[0.07]", icon: "text-[#b9adff]" },
  extra: { label: "Qo'shimcha ma'lumot", Icon: IconPlus, ring: "border-line-2", bg: "bg-surface-2/60", icon: "text-ink-2" },
  thesis: { label: "Dissertatsiyadan", Icon: IconBook, ring: "border-s1/25", bg: "bg-surface", icon: "text-[#7db8ff]" },
} as const;

export type CalloutVariant = keyof typeof VARIANTS;

export function Callout({
  variant = "idea",
  title,
  children,
}: {
  variant?: CalloutVariant;
  title?: string;
  children: ReactNode;
}) {
  const v = VARIANTS[variant];
  return (
    <aside className={`my-6 rounded-2xl border ${v.ring} ${v.bg} px-5 py-4`}>
      <div className="mb-1.5 flex items-center gap-2">
        <v.Icon className={v.icon} size={18} />
        <span className="text-sm font-semibold text-ink">{title ?? v.label}</span>
      </div>
      <div className="text-[0.98rem] leading-relaxed text-ink-2 [&_p]:mb-2 [&_p:last-child]:mb-0 [&_strong]:text-ink">
        {children}
      </div>
    </aside>
  );
}

export function KeyPoints({ title = "Bo'lim bo'yicha asosiy xulosalar", items }: { title?: string; items: ReactNode[] }) {
  return (
    <section className="my-10 overflow-hidden rounded-2xl border border-s1/25 bg-gradient-to-br from-s1/[0.09] via-surface to-s7/[0.07]">
      <h2 className="border-b border-line px-6 py-4 text-lg font-semibold text-ink">{title}</h2>
      <ol className="divide-y divide-line">
        {items.map((it, i) => (
          <li key={i} className="flex gap-4 px-6 py-4 text-[0.98rem] leading-relaxed text-ink-2">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-s1/15 font-mono text-sm font-semibold text-[#8fc3ff]">
              {i + 1}
            </span>
            <span className="[&_strong]:text-ink">{it}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
