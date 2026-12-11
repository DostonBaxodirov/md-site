"use client";

import { useState, type ReactNode } from "react";
import { IconTable } from "@/components/ui/Icons";

export function ChartCard({
  title,
  subtitle,
  children,
  table,
  note,
  controls,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  table?: { head: string[]; rows: (string | number)[][] };
  note?: ReactNode;
  controls?: ReactNode;
}) {
  const [showTable, setShowTable] = useState(false);
  return (
    <figure className="my-8 overflow-hidden rounded-2xl border border-line-2 bg-surface">
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-4">
        <div className="min-w-0">
          <figcaption className="text-[1.02rem] font-semibold text-ink">{title}</figcaption>
          {subtitle && <p className="mt-1 text-sm leading-relaxed text-ink-2">{subtitle}</p>}
        </div>
        {table && (
          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            aria-pressed={showTable}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-xs text-ink-2 hover:border-line-2 hover:text-ink"
          >
            <IconTable size={14} />
            {showTable ? "Grafik" : "Jadval"}
          </button>
        )}
      </div>
      {controls && <div className="grid gap-4 px-5 pt-4 sm:grid-cols-2">{controls}</div>}
      <div className="px-5 pt-4 pb-4">
        {showTable && table ? (
          <div className="scrollbar-thin max-h-80 overflow-auto rounded-xl border border-line">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-surface-2">
                <tr>
                  {table.head.map((h) => (
                    <th key={h} className="px-3 py-2 text-xs font-semibold text-ink-2">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((r, i) => (
                  <tr key={i} className="border-t border-line">
                    {r.map((c, j) => (
                      <td key={j} className="tabular px-3 py-1.5 text-ink-2">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          children
        )}
      </div>
      {note && <div className="border-t border-line px-5 py-3 text-xs leading-relaxed text-ink-3">{note}</div>}
    </figure>
  );
}
