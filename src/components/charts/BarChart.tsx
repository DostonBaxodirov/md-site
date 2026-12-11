"use client";

import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { linearScale, logScale, logTicks, niceTicks, useMeasure } from "./useMeasure";

export type BarCategory = {
  label: string;
  sub?: string;
  values: (number | null)[];
  /** Ustun uchidagi yozuvni almashtirish (masalan "< 1 mln"). */
  tipLabels?: (ReactNode | null)[];
  highlight?: boolean;
};

type Props = {
  categories: BarCategory[];
  series: { name: string; color: string }[];
  domain: [number, number];
  log?: boolean;
  ticks?: number[];
  format?: (v: number) => ReactNode;
  tickFormat?: (v: number) => ReactNode;
  axisLabel?: string;
  labelWidth?: number;
  ariaLabel: string;
  tooltipExtra?: (c: BarCategory) => ReactNode;
};

const BAR = 16;
const GAP = 2;

export function BarChart({
  categories,
  series,
  domain,
  log,
  ticks,
  format = (v) => String(v),
  tickFormat,
  axisLabel,
  labelWidth = 150,
  ariaLabel,
  tooltipExtra,
}: Props) {
  const [ref, width] = useMeasure<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const narrow = width < 520;
  const lw = narrow ? Math.min(labelWidth, 110) : labelWidth;
  const right = 78;
  const iw = Math.max(80, width - lw - right);
  const n = series.length;
  const thick = n === 1 ? 22 : BAR;
  const groupH = n * thick + (n - 1) * GAP;
  const rowH = groupH + 20;
  const top = 6;
  const ih = categories.length * rowH;
  const height = top + ih + 40;
  const x = (log ? logScale : linearScale)(domain[0], domain[1], 0, iw);
  const t = ticks ?? (log ? logTicks(domain[0], domain[1]) : niceTicks(domain[0], domain[1], Math.max(3, Math.floor(iw / 100))));
  const tf = tickFormat ?? format;
  const x0 = log ? 0 : x(Math.max(domain[0], 0));

  return (
    <div ref={ref} className="relative w-full">
      {n > 1 && (
        <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink-2">
          {series.map((s) => (
            <span key={s.name} className="inline-flex items-center gap-2">
              <span className="h-2.5 w-3.5 rounded-[3px]" style={{ background: s.color }} />
              {s.name}
            </span>
          ))}
        </div>
      )}
      <svg width={width} height={height} role="img" aria-label={ariaLabel} className="block overflow-visible">
        <g transform={`translate(${lw},${top})`}>
          {t.map((v) => (
            <g key={v}>
              <line x1={x(v)} x2={x(v)} y1={0} y2={ih} stroke="var(--color-grid)" />
              <text x={x(v)} y={ih + 18} textAnchor="middle" className="tabular fill-ink-3 text-[11px]">
                {tf(v)}
              </text>
            </g>
          ))}
          <line x1={x0} x2={x0} y1={0} y2={ih} stroke="var(--color-axis)" />
          {axisLabel && (
            <text x={iw / 2} y={ih + 36} textAnchor="middle" className="fill-ink-2 text-[12px]">
              {axisLabel}
            </text>
          )}
          {categories.map((c, ci) => {
            const gy = ci * rowH + (rowH - groupH) / 2;
            return (
              <g
                key={c.label + ci}
                onPointerEnter={() => setHover(ci)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(ci)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                className="outline-none"
              >
                <rect x={-lw} y={ci * rowH} width={lw + iw + right} height={rowH} fill={hover === ci ? "rgba(255,255,255,0.035)" : "transparent"} />
                <text x={-12} y={ci * rowH + rowH / 2 - (c.sub ? 6 : 0)} dy="0.32em" textAnchor="end" className={`text-[12px] ${c.highlight ? "fill-ink font-semibold" : "fill-ink-2"}`}>
                  {c.label}
                </text>
                {c.sub && (
                  <text x={-12} y={ci * rowH + rowH / 2 + 9} dy="0.32em" textAnchor="end" className="fill-ink-3 text-[10.5px]">
                    {c.sub}
                  </text>
                )}
                {c.values.map((v, si) => {
                  if (v === null || v === undefined) {
                    const missing = c.tipLabels?.[si];
                    return missing ? (
                      <text key={si} x={x0 + 4} y={gy + si * (thick + GAP) + thick / 2} dy="0.32em" className="fill-ink-3 text-[11px] italic">
                        {missing}
                      </text>
                    ) : null;
                  }
                  const w = Math.max(2, x(v) - x0);
                  const by = gy + si * (thick + GAP);
                  const r = Math.min(4, w / 2);
                  const d = `M${x0},${by}H${x0 + w - r}Q${x0 + w},${by} ${x0 + w},${by + r}V${by + thick - r}Q${x0 + w},${by + thick} ${x0 + w - r},${by + thick}H${x0}Z`;
                  const label = c.tipLabels?.[si] ?? format(v);
                  return (
                    <g key={si}>
                      <motion.path
                        d={d}
                        fill={series[si].color}
                        opacity={hover === null || hover === ci ? 1 : 0.55}
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: ci * 0.06, ease: [0.22, 1, 0.36, 1] }}
                        style={{ originX: 0, transformBox: "fill-box" }}
                      />
                      <text x={x0 + w + 6} y={by + thick / 2} dy="0.32em" className="tabular fill-ink text-[11.5px] font-medium">
                        {label}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </g>
      </svg>
      {hover !== null && tooltipExtra && (
        <div
          className="pointer-events-none absolute z-10 max-w-xs rounded-xl border border-line-2 bg-bg/95 px-3 py-2 text-xs text-ink-2 shadow-xl backdrop-blur"
          style={{ left: lw + 12, top: top + (hover + 1) * rowH + 2 }}
        >
          <div className="mb-1 font-semibold text-ink">{categories[hover].label}</div>
          {tooltipExtra(categories[hover])}
        </div>
      )}
    </div>
  );
}
