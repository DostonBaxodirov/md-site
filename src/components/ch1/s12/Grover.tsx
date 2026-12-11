"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Button, Segmented, Slider } from "@/components/ui/Controls";
import { DemoCard } from "@/components/ui/Blocks";
import { IconPause, IconPlay, IconReset } from "@/components/ui/Icons";
import { fmt } from "@/lib/format";

type Phase = "init" | "oracle" | "diffusion";

function uniform(N: number) {
  return Array.from({ length: N }, () => 1 / Math.sqrt(N));
}

type GState = { amps: number[]; phase: Phase; k: number };

function applyOracle(s: GState, m: number): GState {
  return { ...s, amps: s.amps.map((v, i) => (i === m ? -v : v)), phase: "oracle" };
}
function applyDiffusion(s: GState): GState {
  const mu = s.amps.reduce((t, v) => t + v, 0) / s.amps.length;
  return { amps: s.amps.map((v) => 2 * mu - v), phase: "diffusion", k: s.k + 1 };
}
function advance(s: GState, m: number): GState {
  return s.phase === "oracle" ? applyDiffusion(s) : applyOracle(s, m);
}

export function GroverDemo() {
  const [bits, setBits] = useState(4);
  const N = 2 ** bits;
  const [marked, setMarked] = useState(5);
  const [st, setSt] = useState<GState>(() => ({ amps: uniform(16), phase: "init", k: 0 }));
  const [auto, setAuto] = useState(false);
  const m = Math.min(marked, N - 1);
  const { amps, phase, k } = st;

  const theta = Math.asin(1 / Math.sqrt(N));
  const kOpt = Math.floor(Math.PI / (4 * theta));
  const mean = amps.reduce((t, v) => t + v, 0) / N;

  function reset(nb = bits) {
    setSt({ amps: uniform(2 ** nb), phase: "init", k: 0 });
    setAuto(false);
  }
  const oracle = () => setSt((s) => applyOracle(s, m));
  const diffusion = () => setSt((s) => applyDiffusion(s));
  const step = () => setSt((s) => advance(s, m));

  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => {
      setSt((s) => (s.k >= kOpt * 2 + 1 && s.phase !== "oracle" ? s : advance(s, m)));
    }, 700);
    return () => window.clearInterval(id);
  }, [auto, m, kOpt]);

  const pMarked = amps[m] ** 2;

  // amplituda diagrammasi
  const W = 640;
  const H = 230;
  const mid = H / 2;
  const scaleY = (H / 2 - 18) / 1;
  const bw = (W - 20) / N;

  // ehtimollik egri chizig'i
  const kMax = kOpt * 2 + 2;
  const CW = 300;
  const CH = 130;
  const cx = (i: number) => 26 + (i / kMax) * (CW - 36);
  const cy = (p: number) => CH - 20 - p * (CH - 34);
  const curve = Array.from({ length: kMax * 8 + 1 }, (_, i) => {
    const t = i / 8;
    return `${i ? "L" : "M"}${cx(t).toFixed(1)},${cy(Math.sin((2 * t + 1) * theta) ** 2).toFixed(1)}`;
  }).join("");

  return (
    <DemoCard
      title="Grover algoritmi: amplitudani kuchaytirish"
      subtitle="Har bir iteratsiya ikki qadamdan iborat: orakul qidirilgan elementning amplitudasini teskarisiga aylantiradi, diffuziya esa barcha amplitudalarni o'rtacha qiymat atrofida aks ettiradi. Natijada belgilangan element amplitudasi asta-sekin o'sadi."
    >
      <div className="mb-4 grid gap-4 sm:grid-cols-2">
        <Segmented
          label="Qidiruv fazosi N = 2ⁿ"
          value={bits}
          onChange={(v) => {
            setBits(v);
            reset(v);
          }}
          options={[3, 4, 5, 6].map((b) => ({ value: b, label: `N = ${2 ** b}` }))}
        />
        <Slider label="Qidirilayotgan element (orakul belgilaydi)" value={m} min={0} max={N - 1} onChange={(v) => { setMarked(v); reset(); }} />
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-bg-2 p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Grover amplitudalari">
          <line x1={10} x2={W - 10} y1={mid} y2={mid} stroke="var(--color-axis)" />
          {amps.map((v, i) => {
            const h = Math.abs(v) * scaleY;
            const y = v >= 0 ? mid - h : mid;
            const w = Math.max(3, Math.min(22, bw * 0.62));
            return (
              <motion.rect
                key={i}
                x={10 + i * bw + (bw - w) / 2}
                width={w}
                rx={2}
                fill={i === m ? "var(--color-s2)" : "var(--color-s1)"}
                animate={{ y, height: Math.max(1, h) }}
                transition={{ type: "spring", stiffness: 180, damping: 22 }}
              />
            );
          })}
          {phase === "oracle" && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <line x1={10} x2={W - 10} y1={mid - mean * scaleY} y2={mid - mean * scaleY} stroke="var(--color-ink-2)" strokeWidth={1.5} strokeDasharray="6 4" />
              <line x1={W - 300} x2={W - 278} y1={13} y2={13} stroke="var(--color-ink-2)" strokeWidth={1.5} strokeDasharray="6 4" />
              <text x={W - 272} y={17} className="fill-ink-2 text-[11px]">
                o&apos;rtacha = {fmt(mean, 3)}: diffuziya shu chiziq atrofida aks ettiradi
              </text>
            </motion.g>
          )}
          <text x={14} y={16} className="fill-ink-3 text-[11px]">
            amplituda
          </text>
        </svg>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={oracle} disabled={auto || phase === "oracle"}>
              1. Orakul
            </Button>
            <Button size="sm" onClick={diffusion} disabled={auto || phase !== "oracle"}>
              2. Diffuziya
            </Button>
            <Button size="sm" variant="primary" onClick={step} disabled={auto}>
              Keyingi qadam
            </Button>
            <Button size="sm" onClick={() => setAuto((v) => !v)}>
              {auto ? <IconPause size={14} /> : <IconPlay size={14} />} {auto ? "To'xtatish" : "Avtomatik"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => reset()}>
              <IconReset size={14} /> Qayta
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-line bg-bg-2 p-3">
              <div className="text-xs text-ink-3">Iteratsiya</div>
              <div className="tabular mt-0.5 text-xl font-semibold text-ink">
                {k} <span className="text-sm font-normal text-ink-3">/ {kOpt} optimal</span>
              </div>
            </div>
            <div className={`rounded-xl border p-3 ${pMarked > 0.8 ? "border-good/40 bg-good/[0.07]" : "border-line bg-bg-2"}`}>
              <div className="text-xs text-ink-3">Topish ehtimolligi</div>
              <div className="tabular mt-0.5 text-xl font-semibold text-ink">{fmt(pMarked * 100, 1)}%</div>
            </div>
            <div className="rounded-xl border border-line bg-bg-2 p-3">
              <div className="text-xs text-ink-3">Klassik qidiruv (o&apos;rtacha)</div>
              <div className="tabular mt-0.5 text-xl font-semibold text-ink">{N / 2} so&apos;rov</div>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-ink-3">
            Optimal iteratsiyalar soni ⌊π/(4θ)⌋ ≈ (π/4)√N = {fmt((Math.PI / 4) * Math.sqrt(N), 2)}, bunda θ = arcsin(1/√N). Optimaldan oshib ketsa
            ehtimollik yana kamayadi — Grover &quot;aylanish&quot; kabi ishlaydi.
          </p>
        </div>
        <svg viewBox={`0 0 ${CW} ${CH}`} className="w-full max-w-[300px] rounded-xl border border-line bg-bg-2" role="img" aria-label="Ehtimollikning iteratsiyalarga bog'liqligi">
          {[0, 0.5, 1].map((p) => (
            <g key={p}>
              <line x1={26} x2={CW - 10} y1={cy(p)} y2={cy(p)} stroke="var(--color-grid)" />
              <text x={22} y={cy(p)} dy="0.32em" textAnchor="end" className="fill-ink-3 text-[9px]">
                {p}
              </text>
            </g>
          ))}
          <path d={curve} fill="none" stroke="var(--color-s2)" strokeWidth={2} />
          <circle cx={cx(Math.min(k, kMax))} cy={cy(Math.sin((2 * Math.min(k, kMax) + 1) * theta) ** 2)} r={5} fill="var(--color-s2)" stroke="var(--color-bg-2)" strokeWidth={2} />
          <text x={CW / 2} y={CH - 5} textAnchor="middle" className="fill-ink-3 text-[9.5px]">
            iteratsiyalar k → sin²((2k+1)θ)
          </text>
        </svg>
      </div>
    </DemoCard>
  );
}
