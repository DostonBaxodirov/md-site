"use client";

import { useMemo, useState } from "react";
import { glossary } from "@/lib/glossary";

export function GlossaryList() {
  const [q, setQ] = useState("");
  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = [...glossary].sort((a, b) => (a.abbr.toUpperCase() < b.abbr.toUpperCase() ? -1 : 1));
    if (!s) return list;
    return list.filter((g) => g.abbr.toLowerCase().includes(s) || g.meaning.toLowerCase().includes(s));
  }, [q]);

  return (
    <div>
      <label htmlFor="glossary-q" className="sr-only">
        Qisqartmani qidirish
      </label>
      <input
        id="glossary-q"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Qidirish: masalan, KEM yoki panjara…"
        className="w-full rounded-xl border border-line-2 bg-bg-2 px-4 py-2.5 text-sm text-ink outline-none placeholder:text-ink-3 focus:border-s1"
      />
      <div className="mt-2 text-xs text-ink-3">
        {items.length} / {glossary.length} ta qisqartma
      </div>
      <dl className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        {items.map((g) => {
          const [en, uz] = g.meaning.split(" — ");
          return (
            <div key={g.abbr} className="grid gap-1 px-5 py-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
              <dt className="font-mono text-sm font-semibold text-[#8fc3ff]">{g.abbr}</dt>
              <dd className="text-sm leading-relaxed text-ink-2">
                {uz ? (
                  <>
                    <span className="text-ink">{en}</span> — {uz}
                  </>
                ) : (
                  g.meaning
                )}
              </dd>
            </div>
          );
        })}
        {items.length === 0 && <div className="px-5 py-6 text-sm text-ink-3">Hech narsa topilmadi.</div>}
      </dl>
    </div>
  );
}
