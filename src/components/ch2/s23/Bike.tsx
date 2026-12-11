"use client";

import { useMemo, useRef, useState } from "react";
import { DemoCard } from "@/components/ui/Blocks";
import { Button, Slider } from "@/components/ui/Controls";
import { IconPlay, IconShuffle } from "@/components/ui/Icons";
import { ChartCard } from "@/components/charts/ChartCard";
import { LineChart } from "@/components/charts/LineChart";
import { useMeasure } from "@/components/charts/useMeasure";
import { mulberry32 } from "@/lib/math";
import { fmt, sci } from "@/lib/format";

/* O'quv QC-MDPC kodi: r = 401, har bir blok h₀, h₁ vazni d = 17. Haqiqiy BIKE-L1: r = 12 323, d = 71, t = 134. */
const R = 401;
const D = 17;

function sample(n: number, w: number, rnd: () => number) {
  const s = new Set<number>();
  while (s.size < w) s.add(Math.floor(rnd() * n));
  return [...s];
}

type Step = { est: Uint8Array; sw: number; flips: number };

/** Sindrom s = H₀e₀ + H₁e₁ va bit-flipping dekoderi: har iteratsiyada eng ko'p qanoatlanmagan tekshiruvga ega bitlar almashtiriladi. */
function bitFlip(t: number, seed: number, record: boolean, maxIt = 12) {
  const rnd = mulberry32(seed);
  const h = [sample(R, D, rnd), sample(R, D, rnd)];
  const e = new Uint8Array(2 * R);
  for (const p of sample(2 * R, t, rnd)) e[p] = 1;
  const s = new Uint8Array(R);
  const col = (j: number, f: (row: number) => void) => {
    const b = j < R ? 0 : 1;
    const jj = j % R;
    for (const p of h[b]) f((jj + p) % R);
  };
  for (let j = 0; j < 2 * R; j++) if (e[j]) col(j, (row) => (s[row] ^= 1));
  const est = new Uint8Array(2 * R);
  const weight = () => s.reduce((a, b) => a + b, 0);
  const history: Step[] = record ? [{ est: est.slice(), sw: weight(), flips: 0 }] : [];
  for (let it = 0; it < maxIt; it++) {
    if (weight() === 0) break;
    const upc = new Int32Array(2 * R);
    let mx = 0;
    for (let j = 0; j < 2 * R; j++) {
      let c = 0;
      col(j, (row) => (c += s[row]));
      upc[j] = c;
      if (c > mx) mx = c;
    }
    const th = Math.max(Math.ceil((D + 1) / 2), mx);
    let flips = 0;
    for (let j = 0; j < 2 * R; j++)
      if (upc[j] >= th) {
        est[j] ^= 1;
        flips++;
        col(j, (row) => (s[row] ^= 1));
      }
    if (record) history.push({ est: est.slice(), sw: weight(), flips });
  }
  const success = est.every((v, i) => v === e[i]);
  return { e, history, success, initialSw: history[0]?.sw ?? 0 };
}

export function BitFlippingDemo() {
  const [t, setT] = useState(13);
  const [seed, setSeed] = useState(3);
  const run = useMemo(() => bitFlip(t, seed * 7919 + t, true), [t, seed]);
  const [step, setStep] = useState(99);
  const cur = run.history[Math.min(step, run.history.length - 1)];
  const curIdx = run.history.indexOf(cur);
  const [ref, width] = useMeasure<HTMLDivElement>(600);
  const cols = 40;
  const rows = Math.ceil((2 * R) / cols);
  const cell = Math.max(5, Math.min(12, Math.floor((width - 24) / cols)));
  const missing = Array.from(run.e).filter((v, i) => v && !cur.est[i]).length;
  const wrong = Array.from(cur.est).filter((v, i) => v && !run.e[i]).length;

  return (
    <DemoCard
      title="BIKE dekoderi: bitlarni ag'darib xatoni topish"
      subtitle={`O'quv QC-MDPC kodi: r = ${R}, h₀ va h₁ vazni ${D}. Har iteratsiyada har bir bit uchun nechta tekshiruv tenglamasi buzilgani (upc) sanaladi va eng “shubhali” bitlar ag'dariladi. Sindrom nolga tushsa — dekodlash tugadi.`}
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Slider
          label="Xato vazni t"
          value={t}
          min={4}
          max={24}
          onChange={(v) => {
            setT(v);
            setStep(99);
          }}
          format={(v) => `t = ${v}`}
        />
        <Button
          size="sm"
          onClick={() => {
            setSeed((s) => s + 1);
            setStep(99);
          }}
        >
          <IconShuffle size={14} /> Yangi kalit va xato
        </Button>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {run.history.map((hs, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setStep(i)}
            className={`rounded-lg border px-2.5 py-1 font-mono text-xs ${i === curIdx ? "border-s1 bg-s1/20 text-ink" : "border-line bg-bg-2 text-ink-2 hover:border-line-2"}`}
          >
            {i === 0 ? "boshlang'ich" : `${i}-iter.`} · |s| = {hs.sw}
          </button>
        ))}
      </div>
      <div ref={ref} className="mt-4 rounded-xl border border-line bg-bg-2 p-3">
        <svg width={cols * cell} height={rows * cell} role="img" aria-label="Xato vektori va dekoder holati">
          {Array.from({ length: 2 * R }, (_, j) => {
            const x = (j % cols) * cell;
            const y = Math.floor(j / cols) * cell;
            const isE = run.e[j] === 1;
            const isEst = cur.est[j] === 1;
            const fill = isE && isEst ? "var(--color-good)" : isE ? "var(--color-s2)" : isEst ? "var(--color-crit)" : j < R ? "#1a2238" : "#1f1a38";
            return <rect key={j} x={x + 0.5} y={y + 0.5} width={cell - 1.5} height={cell - 1.5} rx={1.5} fill={fill} />;
          })}
        </svg>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2">
          <Legend c="var(--color-s2)" t="hali topilmagan xato" />
          <Legend c="var(--color-good)" t="topilgan xato" />
          <Legend c="var(--color-crit)" t="noto'g'ri ag'darilgan bit" />
          <Legend c="#1a2238" t="e₀ bloki" />
          <Legend c="#1f1a38" t="e₁ bloki" />
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Tile label="Sindrom vazni |s|" value={`${cur.sw} (boshida ${run.initialSw})`} />
        <Tile label="Topilmagan xatolar" value={`${missing} / ${t}`} tone={missing ? "bad" : "good"} />
        <Tile label="Ortiqcha ag'darishlar" value={String(wrong)} tone={wrong ? "bad" : "good"} />
        <Tile label="Natija" value={run.success ? "✓ dekodlandi" : "✗ muvaffaqiyatsiz"} tone={run.success ? "good" : "bad"} />
      </div>
      <p className="mt-3 text-sm text-ink-2">
        t ni oshirib ko'ring: ma'lum chegaradan keyin dekoder tez-tez adashadi. Bu — <strong>deshifrlash xatoligi</strong>. Haqiqiy BIKE da
        murakkabroq Black-Gray-Flip (BGF) dekoderi ishlatiladi, lekin muammo o'sha: xatolik ehtimolligi formula bilan emas, tajriba bilan baholanadi.
      </p>
    </DemoCard>
  );
}

function Legend({ c, t }: { c: string; t: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: c }} />
      {t}
    </span>
  );
}

function Tile({ label, value, tone }: { label: string; value: string; tone?: "good" | "bad" }) {
  const c = tone === "good" ? "border-good/30 bg-good/[0.06]" : tone === "bad" ? "border-crit/40 bg-crit/[0.06]" : "border-line bg-bg-2";
  return (
    <div className={`rounded-lg border px-3 py-2 ${c}`}>
      <div className="text-xs text-ink-3">{label}</div>
      <div className="tabular font-mono font-semibold text-ink">{value}</div>
    </div>
  );
}

/* ───────────────────────── DFR ni tajribada o'lchash ───────────────────────── */

const TS = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
const MEASURED_FROM = 8;
const TRIALS = 300;

export function DfrExperimentChart() {
  const [res, setRes] = useState<Record<number, number>>({});
  const [busy, setBusy] = useState(false);
  const runId = useRef(0);

  function start() {
    const id = ++runId.current;
    setRes({});
    setBusy(true);
    const todo = TS.filter((t) => t >= MEASURED_FROM);
    const base = Math.floor(performance.now());
    const next = (k: number) => {
      if (id !== runId.current) return;
      if (k >= todo.length) {
        setBusy(false);
        return;
      }
      const t = todo[k];
      let fails = 0;
      for (let i = 0; i < TRIALS; i++) if (!bitFlip(t, base + t * 100003 + i, false).success) fails++;
      setRes((r) => ({ ...r, [t]: fails / TRIALS }));
      window.setTimeout(() => next(k + 1), 15);
    };
    window.setTimeout(() => next(0), 30);
  }

  // log₁₀ DFR ni 0 < DFR < 1 nuqtalar bo'yicha chiziqli moslashtirish
  const pts = Object.entries(res)
    .map(([t, v]) => ({ t: Number(t), v }))
    .filter((p) => p.v > 0 && p.v < 1);
  let fit: ((t: number) => number) | null = null;
  if (pts.length >= 2) {
    const xs = pts.map((p) => p.t);
    const ys = pts.map((p) => Math.log10(p.v));
    const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
    const my = ys.reduce((a, b) => a + b, 0) / ys.length;
    const sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
    const slope = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / sxx;
    fit = (t: number) => Math.pow(10, my + slope * (t - mx));
  }

  const measured = TS.map((t) => ({ x: t, y: res[t] ?? NaN }));
  const extra = TS.map((t) => ({ x: t, y: fit && t <= (pts[pts.length - 1]?.t ?? 0) ? Math.min(1, fit(t)) : NaN }));
  const done = Object.keys(res).length;

  return (
    <ChartCard
      title="DFR ni tajribada o'lchash va ekstrapolyatsiya"
      subtitle={`Har bir t uchun ${TRIALS} ta tasodifiy kalit va xato dekodlanadi. ${TRIALS} ta tajribada kuzatish mumkin bo'lgan eng kichik chastota ≈ ${fmt(1 / TRIALS, 4)} — undan pastini faqat chiziqni davom ettirib taxmin qilish mumkin.`}
      controls={
        <div className="flex items-end">
          <Button size="sm" variant="primary" onClick={start} disabled={busy}>
            <IconPlay size={14} /> {busy ? `Hisoblanmoqda… ${done}/${TS.filter((t) => t >= MEASURED_FROM).length}` : "Tajribani boshlash"}
          </Button>
        </div>
      }
      table={{ head: ["t", "Kuzatilgan DFR", "Ekstrapolyatsiya"], rows: TS.map((t) => [t, res[t] === undefined ? "—" : fmt(res[t], 4), fit ? sci(fit(t), 1) : "—"]) }}
      note="O'quv kodi va oddiy bit-flipping dekoderi. BIKE uchun talab qilinadigan DFR ≤ 2⁻¹²⁸ ≈ 3·10⁻³⁹ — buni hech qanday tajriba bilan to'g'ridan-to'g'ri tekshirib bo'lmaydi; aynan shu sabab NIST BIKE ni tanlamadi [25, 47]."
    >
      {done === 0 && !busy ? (
        <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-line-2 text-sm text-ink-3">
          “Tajribani boshlash” tugmasini bosing (bir necha soniya).
        </div>
      ) : (
        <LineChart
          ariaLabel="Deshifrlash xatoligi chastotasi xato vazniga bog'liq"
          series={[
            { id: "m", name: "kuzatilgan", color: "var(--color-s2)", data: measured },
            { id: "x", name: "ekstrapolyatsiya", color: "var(--color-ink-3)", data: extra, dashed: true },
          ]}
          xDomain={[4, 22]}
          yDomain={[1e-9, 1]}
          yLog
          yFormat={(v) => (v >= 0.01 ? fmt(v, 2) : `10${String(Math.round(Math.log10(v))).replace("-", "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d])}`)}
          tooltipY={(v) => (Number.isFinite(v) ? (v === 0 ? "0 (kuzatilmadi)" : sci(v, 2)) : "—")}
          tooltipX={(v) => `t = ${v}`}
          xLabel="xato vazni t"
          yLabel="DFR (log)"
          refY={[{ value: 1 / TRIALS, label: "o'lchash chegarasi" }]}
          markers={pts.map((p) => ({ x: p.t, y: p.v, color: "var(--color-s2)" }))}
          height={280}
        />
      )}
    </ChartCard>
  );
}
