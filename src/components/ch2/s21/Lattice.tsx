"use client";

import { useMemo, useState, type PointerEvent } from "react";
import { DemoCard } from "@/components/ui/Blocks";
import { Slider } from "@/components/ui/Controls";
import { useMeasure } from "@/components/charts/useMeasure";
import { fmt } from "@/lib/format";

type V = [number, number];
type Basis = [V, V];

/** Yaxshi (deyarli ortogonal) bazis: det = 3·2 − 1·(−1) = 7. */
const GOOD: Basis = [
  [3, 1],
  [-1, 2],
];

/** Unimodulyar qadamlar: navbatma-navbat b₂ ← b₂ + b₁ va b₁ ← b₁ + b₂. det o'zgarmaydi. */
function scrambled(steps: number): Basis {
  let [b1, b2]: Basis = [GOOD[0], GOOD[1]];
  for (let i = 0; i < steps; i++) {
    if (i % 2 === 0) b2 = [b2[0] + b1[0], b2[1] + b1[1]];
    else b1 = [b1[0] + b2[0], b1[1] + b2[1]];
  }
  return [b1, b2];
}

const norm = (v: V) => Math.hypot(v[0], v[1]);
const det = ([a, b]: Basis) => a[0] * b[1] - a[1] * b[0];

/** Babai yaxlitlash: c = round(B⁻¹ t), natija B·c. */
function babai([b1, b2]: Basis, t: V): V {
  const D = b1[0] * b2[1] - b1[1] * b2[0];
  const c1 = Math.round((t[0] * b2[1] - t[1] * b2[0]) / D);
  const c2 = Math.round((b1[0] * t[1] - b1[1] * t[0]) / D);
  return [c1 * b1[0] + c2 * b2[0], c1 * b1[1] + c2 * b2[1]];
}

function latticePoints(range = 14): V[] {
  const pts: V[] = [];
  for (let a = -range; a <= range; a++)
    for (let b = -range; b <= range; b++) pts.push([a * GOOD[0][0] + b * GOOD[1][0], a * GOOD[0][1] + b * GOOD[1][1]]);
  return pts;
}

const POINTS = latticePoints();
const SHORTEST = POINTS.filter((p) => p[0] || p[1]).reduce((best, p) => (norm(p) < norm(best) ? p : best), [99, 99] as V);

function closest(t: V): V {
  return POINTS.reduce((best, p) => (Math.hypot(p[0] - t[0], p[1] - t[1]) < Math.hypot(best[0] - t[0], best[1] - t[1]) ? p : best));
}

/** Dunyo koordinatalarini ekran koordinatalariga o'tkazuvchi chizma asosi. */
function usePlane(height: number, span = 12) {
  const [ref, width] = useMeasure<HTMLDivElement>();
  const s = width / (2 * span);
  const X = (x: number) => width / 2 + x * s;
  const Y = (y: number) => height / 2 - y * s;
  const inv = (px: number, py: number): V => [(px - width / 2) / s, (height / 2 - py) / s];
  const yspan = height / 2 / s;
  return { ref, width, X, Y, inv, s, span, yspan };
}

function Arrow({ from = [0, 0], to, color, label, X, Y }: { from?: V; to: V; color: string; label?: string; X: (x: number) => number; Y: (y: number) => number }) {
  const x1 = X(from[0]);
  const y1 = Y(from[1]);
  const x2 = X(to[0]);
  const y2 = Y(to[1]);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const h = 9;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={2.6} strokeLinecap="round" />
      <path
        d={`M${x2},${y2} L${x2 - h * Math.cos(ang - 0.4)},${y2 - h * Math.sin(ang - 0.4)} L${x2 - h * Math.cos(ang + 0.4)},${y2 - h * Math.sin(ang + 0.4)}Z`}
        fill={color}
      />
      {label && (
        <text x={x2 + 6} y={y2 - 6} className="text-[12px] font-semibold" fill={color}>
          {label}
        </text>
      )}
    </g>
  );
}

/* ───────────────────────── 1. Bitta panjara — ko'p bazis ───────────────────────── */

export function LatticeBasisDemo() {
  const [steps, setSteps] = useState(0);
  const H = 330;
  const { ref, width, X, Y } = usePlane(H);
  const B = scrambled(steps);
  const [b1, b2] = B;
  const d = Math.abs(det(B));
  const defect = (norm(b1) * norm(b2)) / d;
  const minkowski = Math.sqrt(2) * Math.sqrt(d);
  const poly = `${X(0)},${Y(0)} ${X(b1[0])},${Y(b1[1])} ${X(b1[0] + b2[0])},${Y(b1[1] + b2[1])} ${X(b2[0])},${Y(b2[1])}`;

  return (
    <DemoCard
      title="Bitta panjara — cheksiz ko'p bazis"
      subtitle="Nuqtalar to'plami o'zgarmaydi, faqat uni hosil qiluvchi vektorlar almashadi. Slayderni suring: har bir qadam unimodulyar U matritsaga ko'paytirish (b₂ ← b₂ + b₁ yoki b₁ ← b₁ + b₂)."
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Slider
          label="Aralashtirish qadamlari soni"
          value={steps}
          min={0}
          max={6}
          onChange={setSteps}
          format={(v) => (v === 0 ? "0 — yaxshi bazis" : `${v} ta unimodulyar qadam`)}
        />
      </div>
      <div ref={ref} className="mt-4 overflow-hidden rounded-xl border border-line bg-bg-2">
        <svg width={width} height={H} role="img" aria-label="Ikki o'lchovli panjara va uning bazisi" className="block">
          <line x1={0} x2={width} y1={Y(0)} y2={Y(0)} stroke="var(--color-grid)" />
          <line x1={X(0)} x2={X(0)} y1={0} y2={H} stroke="var(--color-grid)" />
          <polygon points={poly} fill="rgba(51,140,237,0.14)" stroke="rgba(51,140,237,0.5)" strokeDasharray="4 3" />
          {POINTS.map((p, i) => (
            <circle key={i} cx={X(p[0])} cy={Y(p[1])} r={3} fill="var(--color-ink-3)" />
          ))}
          <circle cx={X(SHORTEST[0])} cy={Y(SHORTEST[1])} r={7} fill="none" stroke="var(--color-s3)" strokeWidth={2} />
          <Arrow to={b1} color="#8fc3ff" label="b₁" X={X} Y={Y} />
          <Arrow to={b2} color="#ffb27a" label="b₂" X={X} Y={Y} />
          <circle cx={X(0)} cy={Y(0)} r={4} fill="var(--color-ink)" />
          <text x={X(SHORTEST[0]) + 10} y={Y(SHORTEST[1]) + 4} className="fill-[#3fd4b0] text-[11px]">
            λ₁
          </text>
        </svg>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Stat label="b₁, b₂" value={`(${b1.join(", ")}), (${b2.join(", ")})`} />
        <Stat label="|det B| — hajm" value={fmt(d)} tone="good" sub="har doim 7: invariant" />
        <Stat label="|b₁|·|b₂| / det" value={fmt(defect, 2)} tone={defect > 3 ? "bad" : undefined} sub="ortogonallikdan chetlanish" />
        <Stat label="λ₁ ≤ √n·det^(1/n)" value={`${fmt(norm(SHORTEST), 2)} ≤ ${fmt(minkowski, 2)}`} sub="Minkowski chegarasi" />
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink-2">
        {steps === 0
          ? "Yaxshi bazis: vektorlar qisqa va deyarli perpendikulyar, ko'k parallelogramm (fundamental soha) ixcham. Eng qisqa vektor λ₁ yashil halqa bilan belgilangan."
          : steps < 4
            ? "Bazis vektorlari uzaymoqda va bir-biriga yaqinlashmoqda, lekin nuqtalar o'sha-o'sha, parallelogramm yuzi esa 7 ligicha qoladi."
            : "Yomon bazis: vektorlar juda uzun va deyarli parallel. Undan eng qisqa vektorni yoki berilgan nuqtaga eng yaqin panjara nuqtasini topish ancha qiyin — bu panjarali kriptografiyaning g'oyasi."}
      </p>
    </DemoCard>
  );
}

function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "good" | "bad" }) {
  const c = tone === "good" ? "border-good/30 bg-good/[0.06]" : tone === "bad" ? "border-crit/30 bg-crit/[0.06]" : "border-line bg-bg-2";
  return (
    <div className={`min-w-0 rounded-lg border px-3 py-2 ${c}`}>
      <div className="text-xs text-ink-3">{label}</div>
      <div className="tabular truncate font-mono text-sm font-semibold text-ink">{value}</div>
      {sub && <div className="text-[0.7rem] text-ink-3">{sub}</div>}
    </div>
  );
}

/* ───────────────────────── 2. CVP: yaxshi va yomon bazis bilan dekodlash ───────────────────────── */

export function CvpDemo() {
  const [t, setT] = useState<V>([4.6, 3.3]);
  const [steps, setSteps] = useState(5);
  const H = 330;
  const { ref, width, X, Y, inv } = usePlane(H);
  const bad = scrambled(steps);
  const exact = useMemo(() => closest(t), [t]);
  const good = babai(GOOD, t);
  const viaBad = babai(bad, t);
  const dist = (p: V) => Math.hypot(p[0] - t[0], p[1] - t[1]);
  const goodOk = good[0] === exact[0] && good[1] === exact[1];
  const badOk = viaBad[0] === exact[0] && viaBad[1] === exact[1];

  function onPointer(e: PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const p = inv(e.clientX - r.left, e.clientY - r.top);
    setT([Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]);
  }

  return (
    <DemoCard
      title="Eng yaqin panjara nuqtasi (CVP): tuzoq — yaxshi bazis"
      subtitle="Chizmaning istalgan joyini bosib, nishon nuqta t ni qo'ying. Babai yaxlitlash usuli t ni bazis koordinatalarida yaxlitlaydi: yaxshi bazis bilan deyarli har doim to'g'ri, yomon bazis bilan esa uzoq nuqta chiqadi."
    >
      <Slider label="Ochiq (yomon) bazis aralashtirish qadamlari" value={steps} min={1} max={6} onChange={setSteps} />
      <div ref={ref} className="mt-4 overflow-hidden rounded-xl border border-line bg-bg-2">
        <svg width={width} height={H} role="img" aria-label="CVP: nishon nuqta va eng yaqin panjara nuqtasi" className="block cursor-crosshair" onPointerDown={onPointer}>
          <line x1={0} x2={width} y1={Y(0)} y2={Y(0)} stroke="var(--color-grid)" />
          <line x1={X(0)} x2={X(0)} y1={0} y2={H} stroke="var(--color-grid)" />
          {POINTS.map((p, i) => (
            <circle key={i} cx={X(p[0])} cy={Y(p[1])} r={3} fill="var(--color-ink-3)" />
          ))}
          <line x1={X(t[0])} y1={Y(t[1])} x2={X(viaBad[0])} y2={Y(viaBad[1])} stroke="var(--color-crit)" strokeWidth={1.6} strokeDasharray="5 4" />
          <line x1={X(t[0])} y1={Y(t[1])} x2={X(good[0])} y2={Y(good[1])} stroke="var(--color-s1)" strokeWidth={1.8} />
          <circle cx={X(exact[0])} cy={Y(exact[1])} r={9} fill="none" stroke="var(--color-s3)" strokeWidth={2} />
          <circle cx={X(good[0])} cy={Y(good[1])} r={5} fill="var(--color-s1)" />
          <circle cx={X(viaBad[0])} cy={Y(viaBad[1])} r={5} fill="var(--color-crit)" />
          <g transform={`translate(${X(t[0])},${Y(t[1])})`}>
            <circle r={6} fill="none" stroke="var(--color-warn)" strokeWidth={2} />
            <path d="M-10,0H-4M4,0H10M0,-10V-4M0,4V10" stroke="var(--color-warn)" strokeWidth={2} />
          </g>
        </svg>
      </div>
      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <div className="rounded-lg border border-s3/40 bg-s3/[0.06] px-3 py-2">
          <div className="text-xs text-ink-3">Haqiqiy eng yaqin nuqta</div>
          <div className="tabular font-mono font-semibold text-ink">
            ({exact.join(", ")}) · masofa {fmt(dist(exact), 2)}
          </div>
        </div>
        <div className={`rounded-lg border px-3 py-2 ${goodOk ? "border-good/40 bg-good/[0.06]" : "border-warn/40 bg-warn/[0.06]"}`}>
          <div className="text-xs text-ink-3">Yaxshi bazis bilan (maxfiy kalit)</div>
          <div className="tabular font-mono font-semibold text-ink">
            ({good.join(", ")}) · {fmt(dist(good), 2)} {goodOk ? "✓" : "≈"}
          </div>
        </div>
        <div className={`rounded-lg border px-3 py-2 ${badOk ? "border-good/40 bg-good/[0.06]" : "border-crit/40 bg-crit/[0.06]"}`}>
          <div className="text-xs text-ink-3">Yomon bazis bilan (ochiq kalit)</div>
          <div className="tabular font-mono font-semibold text-ink">
            ({viaBad.join(", ")}) · {fmt(dist(viaBad), 2)} {badOk ? "✓" : "✗"}
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-ink-3">
        t panjaraga qanchalik yaqin bo'lsa (BDD holati), yaxshi bazis bilan dekodlash shunchalik ishonchli. LWE da deshifrlash aynan shunday
        ishlaydi: shifrmatn "panjara nuqtasi + kichik shovqin", maxfiy kalit esa shovqinni olib tashlashga imkon beradi.
      </p>
    </DemoCard>
  );
}
