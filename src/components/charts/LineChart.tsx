"use client";

import { motion } from "motion/react";
import { useMemo, useState, type ReactNode } from "react";
import { linearScale, logScale, logTicks, niceTicks, useMeasure } from "./useMeasure";

export type LinePoint = { x: number; y: number };
export type LineSeries = {
  id: string;
  name: string;
  color: string;
  data: LinePoint[];
  dashed?: boolean;
  area?: boolean;
};

export type RefLine = { value: number; label: string };
export type Band = { from: number; to: number; label: string };
export type Marker = { x: number; y: number; label?: string; color?: string };

type Props = {
  series: LineSeries[];
  xDomain: [number, number];
  yDomain: [number, number];
  xLog?: boolean;
  yLog?: boolean;
  xTicks?: number[];
  yTicks?: number[];
  xFormat?: (v: number) => string;
  yFormat?: (v: number) => string;
  tooltipX?: (v: number) => ReactNode;
  tooltipY?: (v: number) => string;
  xLabel?: string;
  yLabel?: string;
  refX?: RefLine[];
  refY?: RefLine[];
  bands?: Band[];
  markers?: Marker[];
  height?: number;
  ariaLabel: string;
};

const M = { top: 18, right: 22, bottom: 46, left: 62 };

export function LineChart({
  series,
  xDomain,
  yDomain,
  xLog,
  yLog,
  xTicks,
  yTicks,
  xFormat = (v) => String(v),
  yFormat = (v) => String(v),
  tooltipX,
  tooltipY,
  xLabel,
  yLabel,
  refX = [],
  refY = [],
  bands = [],
  markers = [],
  height = 300,
  ariaLabel,
}: Props) {
  const [ref, width] = useMeasure<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const iw = Math.max(120, width - M.left - M.right);
  const ih = height - M.top - M.bottom;
  const x = (xLog ? logScale : linearScale)(xDomain[0], xDomain[1], 0, iw);
  const y = (yLog ? logScale : linearScale)(yDomain[0], yDomain[1], ih, 0);
  const xt = xTicks ?? (xLog ? logTicks(xDomain[0], xDomain[1]) : niceTicks(xDomain[0], xDomain[1], Math.max(3, Math.floor(iw / 90))));
  const yt = yTicks ?? (yLog ? logTicks(yDomain[0], yDomain[1]) : niceTicks(yDomain[0], yDomain[1], 5));

  const clampY = (v: number) => Math.min(ih + 2, Math.max(-2, v));

  const paths = useMemo(
    () =>
      series.map((s) => {
        const pts = s.data.filter((p) => Number.isFinite(p.y) && (!yLog || p.y > 0));
        const d = pts.map((p, i) => `${i ? "L" : "M"}${x(p.x).toFixed(2)},${clampY(y(p.y)).toFixed(2)}`).join("");
        const area =
          s.area && pts.length
            ? `${d}L${x(pts[pts.length - 1].x).toFixed(2)},${ih}L${x(pts[0].x).toFixed(2)},${ih}Z`
            : null;
        return { s, d, area };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, width, height, xDomain[0], xDomain[1], yDomain[0], yDomain[1], xLog, yLog],
  );

  const base = series[0]?.data ?? [];

  function onMove(clientX: number, rect: DOMRect) {
    const px = clientX - rect.left - M.left;
    if (!base.length) return;
    let best = 0;
    let bd = Infinity;
    for (let i = 0; i < base.length; i++) {
      const d = Math.abs(x(base[i].x) - px);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    setHover(best);
  }

  const hx = hover !== null ? base[hover]?.x : null;
  const tipLeft = hx !== null && hx !== undefined ? M.left + x(hx) : 0;
  const tipFlip = tipLeft > width * 0.6;

  return (
    <div ref={ref} className="relative w-full select-none">
      {series.length > 1 && (
        <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink-2">
          {series.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-2">
              <svg width="18" height="8" aria-hidden>
                <line x1="1" y1="4" x2="17" y2="4" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dashed ? "4 3" : undefined} strokeLinecap="round" />
              </svg>
              {s.name}
            </span>
          ))}
        </div>
      )}
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={ariaLabel}
        className="block overflow-visible"
        tabIndex={0}
        onKeyDown={(e) => {
          if (!base.length) return;
          if (e.key === "ArrowRight") setHover((h) => Math.min(base.length - 1, (h ?? -1) + 1));
          if (e.key === "ArrowLeft") setHover((h) => Math.max(0, (h ?? base.length) - 1));
        }}
        onBlur={() => setHover(null)}
      >
        <defs>
          <clipPath id={`clip-${ariaLabel.length}-${iw}`}>
            <rect x={0} y={-4} width={iw} height={ih + 8} />
          </clipPath>
        </defs>
        <g transform={`translate(${M.left},${M.top})`}>
          {/* polosalar */}
          {bands.map((b, i) => {
            const x0 = Math.max(0, x(b.from));
            const x1 = Math.min(iw, x(b.to));
            return (
              <g key={i}>
                <rect x={x0} y={0} width={Math.max(0, x1 - x0)} height={ih} fill="rgba(152,135,239,0.08)" />
                <text x={(x0 + x1) / 2} y={12} textAnchor="middle" className="fill-ink-2 text-[11px]">
                  {b.label}
                </text>
              </g>
            );
          })}
          {/* setka */}
          {yt.map((t) => (
            <g key={`y${t}`}>
              <line x1={0} x2={iw} y1={y(t)} y2={y(t)} stroke="var(--color-grid)" strokeWidth={1} />
              <text x={-10} y={y(t)} dy="0.32em" textAnchor="end" className="tabular fill-ink-3 text-[11px]">
                {yFormat(t)}
              </text>
            </g>
          ))}
          <line x1={0} x2={iw} y1={ih} y2={ih} stroke="var(--color-axis)" />
          {xt.map((t) => (
            <text key={`x${t}`} x={x(t)} y={ih + 18} textAnchor="middle" className="tabular fill-ink-3 text-[11px]">
              {xFormat(t)}
            </text>
          ))}
          {xLabel && (
            <text x={iw / 2} y={ih + 38} textAnchor="middle" className="fill-ink-2 text-[12px]">
              {xLabel}
            </text>
          )}
          {yLabel && (
            <text transform={`translate(${-48},${ih / 2}) rotate(-90)`} textAnchor="middle" className="fill-ink-2 text-[12px]">
              {yLabel}
            </text>
          )}

          <g clipPath={`url(#clip-${ariaLabel.length}-${iw})`}>
            {/* ma'lumot */}
            {paths.map(({ s, d, area }) => (
              <g key={s.id}>
                {area && <path d={area} fill={s.color} opacity={0.1} />}
                <motion.path
                  d={d}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeDasharray={s.dashed ? "5 4" : undefined}
                  initial={s.dashed ? false : { pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.1, ease: "easeOut" }}
                />
              </g>
            ))}
          </g>

          {/* mos yozuv chiziqlari */}
          {refY.map((r, i) => (
            <g key={`ry${i}`}>
              <line x1={0} x2={iw} y1={y(r.value)} y2={y(r.value)} stroke="var(--color-ink-2)" strokeWidth={1.5} strokeDasharray="6 4" />
              <text x={iw - 4} y={y(r.value) - 6} textAnchor="end" className="fill-ink-2 text-[11px]">
                {r.label}
              </text>
            </g>
          ))}
          {refX.map((r, i) => (
            <g key={`rx${i}`}>
              <line x1={x(r.value)} x2={x(r.value)} y1={0} y2={ih} stroke="var(--color-ink-2)" strokeWidth={1.5} strokeDasharray="6 4" />
              <text x={x(r.value) + 5} y={14 + (i % 2) * 14} className="fill-ink-2 text-[11px]">
                {r.label}
              </text>
            </g>
          ))}

          {markers.map((m, i) => (
            <g key={`m${i}`}>
              <circle cx={x(m.x)} cy={clampY(y(m.y))} r={5.5} fill={m.color ?? "var(--color-s1)"} stroke="var(--color-surface)" strokeWidth={2} />
              {m.label && (
                <text x={x(m.x) + 9} y={clampY(y(m.y)) - 9} className="fill-ink text-[11.5px] font-medium">
                  {m.label}
                </text>
              )}
            </g>
          ))}

          {/* crosshair */}
          {hx !== null && hx !== undefined && (
            <g pointerEvents="none">
              <line x1={x(hx)} x2={x(hx)} y1={0} y2={ih} stroke="var(--color-ink-3)" strokeWidth={1} />
              {series.map((s) => {
                const p = s.data[hover!];
                if (!p || !Number.isFinite(p.y) || (yLog && p.y <= 0)) return null;
                return <circle key={s.id} cx={x(p.x)} cy={clampY(y(p.y))} r={4.5} fill={s.color} stroke="var(--color-surface)" strokeWidth={2} />;
              })}
            </g>
          )}

          <rect
            x={0}
            y={0}
            width={iw}
            height={ih}
            fill="transparent"
            onPointerMove={(e) => onMove(e.clientX, (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect())}
            onPointerLeave={() => setHover(null)}
          />
        </g>
      </svg>

      {hx !== null && hx !== undefined && hover !== null && (
        <div
          className="pointer-events-none absolute z-10 min-w-[10rem] rounded-xl border border-line-2 bg-bg/95 px-3 py-2 text-xs shadow-xl backdrop-blur"
          style={{
            top: (series.length > 1 ? 28 : 0) + M.top + 4,
            left: tipFlip ? undefined : tipLeft + 12,
            right: tipFlip ? width - tipLeft + 12 : undefined,
          }}
        >
          <div className="mb-1.5 text-ink-3">{tooltipX ? tooltipX(hx) : xFormat(hx)}</div>
          {series.map((s) => {
            const p = s.data[hover];
            if (!p) return null;
            return (
              <div key={s.id} className="flex items-center gap-2 py-0.5">
                <svg width="12" height="6" aria-hidden>
                  <line x1="1" y1="3" x2="11" y2="3" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" />
                </svg>
                <span className="tabular font-semibold text-ink">{(tooltipY ?? yFormat)(p.y)}</span>
                <span className="text-ink-3">{s.name}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
