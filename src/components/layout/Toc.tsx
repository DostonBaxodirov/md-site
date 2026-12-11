"use client";

import { useEffect, useState } from "react";

export type TocItem = { id: string; title: string };

export function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px", threshold: 0 },
    );
    els.forEach((e) => obs.observe(e));
    return () => obs.disconnect();
  }, [items]);

  return (
    <nav aria-label="Ushbu sahifada" className="text-sm">
      <div className="mb-3 text-xs font-semibold tracking-[0.14em] text-ink-3 uppercase">Ushbu sahifada</div>
      <ul className="flex flex-col gap-0.5 border-l border-line">
        {items.map((it) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              className={`-ml-px block border-l py-1.5 pl-4 leading-snug transition-colors ${
                active === it.id ? "border-s1 text-ink" : "border-transparent text-ink-3 hover:text-ink-2"
              }`}
            >
              {it.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
