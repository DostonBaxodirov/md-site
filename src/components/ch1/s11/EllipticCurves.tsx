"use client";

import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Segmented, Slider, Toggle } from "@/components/ui/Controls";
import { DemoCard } from "@/components/ui/Blocks";
import { IconPause, IconPlay, IconReset } from "@/components/ui/Icons";
import { mod, modInverse } from "@/lib/math";
import { fmt } from "@/lib/format";

/* ───────────────────── Haqiqiy sonlar ustida egri chiziq va nuqtalarni qo'shish ───────────────────── */

const W = 560;
const H = 400;
const X0 = -3;
const X1 = 4;
const Y0 = -6;
const Y1 = 6;
const sx = (x: number) => ((x - X0) / (X1 - X0)) * W;
const sy = (y: number) => H - ((y - Y0) / (Y1 - Y0)) * H;

type Pt = { x: number; y: number } | null;

export function EllipticCurveDemo() {
  const [a, setA] = useState(-2);
  const [b, setB] = useState(2);
  const [tP, setTP] = useState(0.1);
  const [tQ, setTQ] = useState(0.69);
  const [qLower, setQLower] = useState(false);
  const [double, setDouble] = useState(false);
  const [stage, setStage] = useState(3);
  const timers = useRef<number[]>([]);

  const f = (x: number) => x * x * x + a * x + b;
  const disc = 4 * a * a * a + 27 * b * b;

  const { runs, valid } = useMemo(() => {
    const fx = (x: number) => x * x * x + a * x + b;
    const step = 0.01;
    const runs: { x: number; y: number }[][] = [];
    const valid: number[] = [];
    let cur: { x: number; y: number }[] | null = null;
    let prevX = X0;
    let prevF = fx(X0);
    const root = (lo: number, hi: number) => {
      let flo = fx(lo);
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2;
        const fm = fx(mid);
        if (fm >= 0 === flo >= 0) {
          lo = mid;
          flo = fm;
        } else hi = mid;
      }
      return (lo + hi) / 2;
    };
    for (let x = X0; x <= X1 + 1e-9; x += step) {
      const v = fx(x);
      if (v >= 0) {
        valid.push(x);
        if (!cur) {
          cur = [];
          if (x > X0 && prevF < 0) cur.push({ x: root(prevX, x), y: 0 });
          runs.push(cur);
        }
        cur.push({ x, y: Math.sqrt(v) });
      } else if (cur) {
        cur.push({ x: root(prevX, x), y: 0 });
        cur = null;
      }
      prevX = x;
      prevF = v;
    }
    return { runs, valid };
  }, [a, b]);

  const pick = (t: number, lower: boolean): Pt => {
    if (!valid.length) return null;
    const x = valid[Math.round(t * (valid.length - 1))];
    const y = Math.sqrt(Math.max(0, f(x)));
    return { x, y: lower ? -y : y };
  };

  const P = pick(tP, false);
  const Q = double ? P : pick(tQ, qLower);

  let lambda: number | null = null;
  let R: Pt = null;
  let Rstar: Pt = null;
  let infinity = false;
  if (P && Q) {
    if (Math.abs(P.x - Q.x) < 1e-9) {
      if (Math.abs(P.y + Q.y) < 1e-9 || Math.abs(P.y) < 1e-9) infinity = true;
      else lambda = (3 * P.x * P.x + a) / (2 * P.y);
    } else lambda = (Q.y - P.y) / (Q.x - P.x);
    if (lambda !== null) {
      const x3 = lambda * lambda - P.x - Q.x;
      const y3 = lambda * (P.x - x3) - P.y;
      R = { x: x3, y: y3 };
      Rstar = { x: x3, y: -y3 };
    }
  }

  const path = (pts: { x: number; y: number }[], sign: 1 | -1) =>
    pts.map((p, i) => `${i ? "L" : "M"}${sx(p.x).toFixed(1)},${sy(sign * p.y).toFixed(1)}`).join("");

  function animate() {
    timers.current.forEach((t) => window.clearTimeout(t));
    setStage(0);
    timers.current = [1, 2, 3].map((s) => window.setTimeout(() => setStage(s), s * 900));
  }
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const lineY = (x: number) => (P && lambda !== null ? P.y + lambda * (x - P.x) : 0);

  return (
    <DemoCard
      title="Elliptik egri chiziq va nuqtalarni qo'shish"
      subtitle="a va b koeffitsiyentlarini o'zgartiring, P va Q nuqtalarini egri chiziq bo'ylab suring. P va Q orqali o'tgan to'g'ri chiziq egri chiziqni uchinchi nuqtada kesadi; uning Ox o'qiga nisbatan aksi P + Q bo'ladi."
    >
      <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        <div className="overflow-hidden rounded-xl border border-line bg-bg-2">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Elliptik egri chiziq grafigi">
            <defs>
              <clipPath id="ec-clip">
                <rect width={W} height={H} />
              </clipPath>
            </defs>
            {[-4, -2, 0, 2, 4].map((v) => (
              <line key={`gy${v}`} x1={0} x2={W} y1={sy(v)} y2={sy(v)} stroke="var(--color-grid)" />
            ))}
            {[-2, -1, 0, 1, 2, 3].map((v) => (
              <line key={`gx${v}`} y1={0} y2={H} x1={sx(v)} x2={sx(v)} stroke="var(--color-grid)" />
            ))}
            <line x1={0} x2={W} y1={sy(0)} y2={sy(0)} stroke="var(--color-axis)" strokeWidth={1.2} />
            <line y1={0} y2={H} x1={sx(0)} x2={sx(0)} stroke="var(--color-axis)" strokeWidth={1.2} />
            <g clipPath="url(#ec-clip)">
              {runs.map((r, i) => (
                <g key={i}>
                  <path d={path(r, 1)} fill="none" stroke="var(--color-s1)" strokeWidth={2.4} />
                  <path d={path(r, -1)} fill="none" stroke="var(--color-s1)" strokeWidth={2.4} />
                </g>
              ))}
              {P && lambda !== null && stage >= 1 && (
                <motion.line
                  key={`l-${stage === 1}`}
                  x1={sx(X0)}
                  y1={sy(lineY(X0))}
                  x2={sx(X1)}
                  y2={sy(lineY(X1))}
                  stroke="var(--color-s4)"
                  strokeWidth={1.6}
                  initial={stage === 1 ? { pathLength: 0 } : false}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7 }}
                />
              )}
              {R && Rstar && stage >= 3 && (
                <motion.line
                  x1={sx(R.x)}
                  y1={sy(Rstar.y)}
                  x2={sx(R.x)}
                  y2={sy(R.y)}
                  stroke="var(--color-ink-2)"
                  strokeWidth={1.5}
                  strokeDasharray="6 4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                />
              )}
            </g>
            {Rstar && stage >= 2 && (
              <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ originX: `${sx(Rstar.x)}px`, originY: `${sy(Rstar.y)}px` }}>
                <circle cx={sx(Rstar.x)} cy={sy(Rstar.y)} r={5.5} fill="var(--color-surface)" stroke="var(--color-s4)" strokeWidth={2.2} />
                <text x={sx(Rstar.x) + 9} y={sy(Rstar.y) + 4} className="fill-ink-2 text-[12px]">
                  −(P+Q)
                </text>
              </motion.g>
            )}
            {R && stage >= 3 && (
              <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ originX: `${sx(R.x)}px`, originY: `${sy(R.y)}px` }}>
                <circle cx={sx(R.x)} cy={sy(R.y)} r={7} fill="var(--color-s3)" stroke="var(--color-bg-2)" strokeWidth={2} />
                <text x={sx(R.x) + 10} y={sy(R.y) - 8} className="fill-ink text-[13px] font-semibold">
                  P + Q
                </text>
              </motion.g>
            )}
            {Q && !double && (
              <g>
                <circle cx={sx(Q.x)} cy={sy(Q.y)} r={6.5} fill="var(--color-s7)" stroke="var(--color-bg-2)" strokeWidth={2} />
                <text x={sx(Q.x) - 12} y={sy(Q.y) - 10} className="fill-ink text-[13px] font-semibold">
                  Q
                </text>
              </g>
            )}
            {P && (
              <g>
                <circle cx={sx(P.x)} cy={sy(P.y)} r={6.5} fill="var(--color-s2)" stroke="var(--color-bg-2)" strokeWidth={2} />
                <text x={sx(P.x) - 12} y={sy(P.y) - 10} className="fill-ink text-[13px] font-semibold">
                  {double ? "P = Q" : "P"}
                </text>
              </g>
            )}
          </svg>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-line bg-bg-2 px-4 py-3 text-center font-mono text-sm text-ink">
            y² = x³ {a < 0 ? "−" : "+"} {Math.abs(a)}x {b < 0 ? "−" : "+"} {Math.abs(b)}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Slider label="a" value={a} min={-6} max={3} step={0.5} onChange={setA} format={(v) => fmt(v, 1)} />
            <Slider label="b" value={b} min={-4} max={6} step={0.5} onChange={setB} format={(v) => fmt(v, 1)} />
          </div>
          {Math.abs(disc) < 1e-9 ? (
            <div className="rounded-lg border border-crit/40 bg-crit/10 px-3 py-2 text-xs text-[#ff8a8b]">
              4a³ + 27b² = 0 — egri chiziq maxsus (singulyar), kriptografiyada yaroqsiz.
            </div>
          ) : (
            <div className="rounded-lg border border-line px-3 py-2 text-xs text-ink-2">
              4a³ + 27b² = <span className="font-mono text-ink">{fmt(disc, 1)}</span> ≠ 0 ✓ {disc < 0 ? "(ikki qismli egri chiziq)" : ""}
            </div>
          )}
          <Slider label="P nuqtaning holati" value={tP} min={0} max={1} step={0.002} onChange={setTP} format={(v) => `${Math.round(v * 100)}%`} />
          {!double && (
            <>
              <Slider label="Q nuqtaning holati" value={tQ} min={0} max={1} step={0.002} onChange={setTQ} format={(v) => `${Math.round(v * 100)}%`} />
              <Segmented
                size="sm"
                value={qLower ? "l" : "u"}
                onChange={(v) => setQLower(v === "l")}
                options={[
                  { value: "u", label: "Q yuqori tarmoqda" },
                  { value: "l", label: "Q pastki tarmoqda" },
                ]}
              />
            </>
          )}
          <Toggle checked={double} onChange={setDouble} label="Ikkilantirish: P + P = 2P (urinma)" />
          <Button variant="primary" size="sm" onClick={animate}>
            <IconPlay size={14} /> Qo&apos;shishni bosqichma-bosqich ko&apos;rsatish
          </Button>
          <div className="rounded-xl border border-line bg-bg-2 p-3 font-mono text-xs leading-6 text-ink-2">
            {infinity ? (
              <span className="text-warn">P + Q = O (cheksizlikdagi nuqta — guruhning neytral elementi)</span>
            ) : (
              <>
                λ = {lambda !== null ? fmt(lambda, 3) : "—"} {double ? "(3x₁² + a)/(2y₁)" : "(y₂ − y₁)/(x₂ − x₁)"}
                <br />
                x₃ = λ² − x₁ − x₂ = {R ? fmt(R.x, 3) : "—"}
                <br />
                y₃ = λ(x₁ − x₃) − y₁ = {R ? fmt(R.y, 3) : "—"}
              </>
            )}
          </div>
        </div>
      </div>
    </DemoCard>
  );
}

/* ───────────────────── Chekli maydon GF(127) ustida skalyar ko'paytirish ───────────────────── */

const FP = 127;
const FA = 2;
const FB = 3;
type FPt = [number, number] | null;

function fAdd(P: FPt, Q: FPt): FPt {
  if (!P) return Q;
  if (!Q) return P;
  if (P[0] === Q[0] && mod(P[1] + Q[1], FP) === 0) return null;
  let l: number;
  if (P[0] === Q[0] && P[1] === Q[1]) l = mod((3 * P[0] * P[0] + FA) * (modInverse(2 * P[1], FP) ?? 0), FP);
  else l = mod((Q[1] - P[1]) * (modInverse(Q[0] - P[0], FP) ?? 0), FP);
  const x3 = mod(l * l - P[0] - Q[0], FP);
  return [x3, mod(l * (P[0] - x3) - P[1], FP)];
}

const FIELD_POINTS: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (let x = 0; x < FP; x++) {
    const r = mod(x * x * x + FA * x + FB, FP);
    for (let y = 0; y < FP; y++) if ((y * y) % FP === r) out.push([x, y]);
  }
  return out;
})();
const G: [number, number] = [2, 53];
const MULTIPLES: FPt[] = (() => {
  const out: FPt[] = [null];
  let R: FPt = null;
  for (let k = 1; k <= FIELD_POINTS.length + 1; k++) {
    R = fAdd(R, G);
    out.push(R);
  }
  return out;
})();
const ORDER = MULTIPLES.findIndex((p, i) => i > 0 && p === null);

export function FiniteFieldCurveDemo() {
  const [k, setK] = useState(13);
  const [playing, setPlaying] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const S = 380;
  const pad = 22;
  const cs = (v: number) => pad + (v / (FP - 1)) * (S - 2 * pad);
  const cy = (v: number) => S - pad - (v / (FP - 1)) * (S - 2 * pad);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setK((v) => (v >= ORDER - 1 ? 1 : v + 1));
    }, 420);
    return () => window.clearInterval(id);
  }, [playing]);

  const trail = MULTIPLES.slice(Math.max(1, k - 6), k + 1).filter((p): p is [number, number] => !!p);
  const Qp = MULTIPLES[k];

  return (
    <DemoCard
      title="Chekli maydonda elliptik egri chiziq: Q = k · G"
      subtitle={`y² ≡ x³ + 2x + 3 (mod 127). Egri chiziqning ${FIELD_POINTS.length} ta nuqtasi va cheksizlikdagi O nuqta ${ORDER} tartibli siklik guruh hosil qiladi. G = (2, 53) generatorni k marta qo'shganda nuqta tartibsiz "sakraydi" — shuning uchun Q dan k ni topish (ECDLP) qiyin.`}
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="overflow-hidden rounded-xl border border-line bg-bg-2">
          <svg viewBox={`0 0 ${S} ${S}`} className="w-full" role="img" aria-label="GF(127) ustidagi egri chiziq nuqtalari">
            <line x1={pad} x2={S - pad} y1={S - pad} y2={S - pad} stroke="var(--color-axis)" />
            <line x1={pad} x2={pad} y1={pad} y2={S - pad} stroke="var(--color-axis)" />
            <text x={S - pad} y={S - 6} textAnchor="end" className="fill-ink-3 text-[10px]">
              x → 126
            </text>
            <text x={4} y={pad - 6} className="fill-ink-3 text-[10px]">
              y
            </text>
            <line x1={pad} x2={S - pad} y1={cy(63.5)} y2={cy(63.5)} stroke="var(--color-grid)" strokeDasharray="2 4" />
            {FIELD_POINTS.map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={cs(x)} cy={cy(y)} r={2.6} fill="#5a6a92" />
            ))}
            {trail.map((p, i) => {
              const next = trail[i + 1];
              if (!next) return null;
              return (
                <line
                  key={`t${k}-${i}`}
                  x1={cs(p[0])}
                  y1={cy(p[1])}
                  x2={cs(next[0])}
                  y2={cy(next[1])}
                  stroke="var(--color-s4)"
                  strokeWidth={1.4}
                  opacity={0.25 + (i / trail.length) * 0.75}
                />
              );
            })}
            <circle cx={cs(G[0])} cy={cy(G[1])} r={6} fill="var(--color-s2)" stroke="var(--color-bg-2)" strokeWidth={2} />
            <text x={cs(G[0]) + 8} y={cy(G[1]) - 7} className="fill-ink text-[11px] font-semibold">
              G
            </text>
            {Qp && (
              <motion.g key={k} initial={{ scale: 0.3 }} animate={{ scale: 1 }} style={{ originX: `${cs(Qp[0])}px`, originY: `${cy(Qp[1])}px` }}>
                <circle cx={cs(Qp[0])} cy={cy(Qp[1])} r={7} fill="var(--color-s3)" stroke="var(--color-bg-2)" strokeWidth={2} />
                <text x={cs(Qp[0]) + 9} y={cy(Qp[1]) + 14} className="fill-ink text-[11px] font-semibold">
                  {k}G
                </text>
              </motion.g>
            )}
          </svg>
        </div>
        <div className="flex flex-col gap-4">
          <Slider label="Skalyar k (maxfiy kalit)" value={k} min={1} max={ORDER - 1} onChange={(v) => { setK(v); setGuess(null); }} />
          <div className="flex gap-2">
            <Button size="sm" variant="primary" onClick={() => setPlaying((p) => !p)}>
              {playing ? <IconPause size={14} /> : <IconPlay size={14} />} {playing ? "To'xtatish" : "G, 2G, 3G, … ni ko'rsatish"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => { setK(1); setPlaying(false); }}>
              <IconReset size={14} />
            </Button>
          </div>
          <div className="rounded-xl border border-line bg-bg-2 p-4 font-mono text-sm leading-7 text-ink-2">
            G = (2, 53) <span className="text-ink-3">— ochiq</span>
            <br />k = <span className="font-semibold text-[#ff8a8b]">{k}</span> <span className="text-ink-3">— maxfiy</span>
            <br />Q = k·G = <span className="font-semibold text-ink">{Qp ? `(${Qp[0]}, ${Qp[1]})` : "O"}</span>{" "}
            <span className="text-ink-3">— ochiq kalit</span>
          </div>
          <div className="rounded-xl border border-crit/25 bg-crit/[0.05] p-4 text-sm text-ink-2">
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                const idx = MULTIPLES.findIndex((p, i) => i > 0 && p && Qp && p[0] === Qp[0] && p[1] === Qp[1]);
                setGuess(idx);
              }}
            >
              Hujumchi: Q dan k ni to&apos;liq tanlash bilan topish
            </Button>
            {guess !== null && (
              <p className="mt-2">
                G, 2G, 3G, … ketma-ket hisoblanib, <span className="font-mono text-ink">{guess}</span>-qadamda Q topildi. P-256 egri chizig&apos;ida
                guruh tartibi ≈ 2²⁵⁶; eng yaxshi klassik usul (Pollard ro) ham ≈ 2¹²⁸ qadam talab qiladi.
              </p>
            )}
          </div>
          <p className="text-xs leading-relaxed text-ink-3">
            To&apos;g&apos;ri amal Q = k·G &quot;ikkilantirish va qo&apos;shish&quot; usulida atigi O(log k) qadamda bajariladi: 256 bitli k uchun ~256
            ikkilantirish va ~128 qo&apos;shish yetarli.
          </p>
        </div>
      </div>
    </DemoCard>
  );
}
