"use client";

import { useMemo, useState } from "react";
import { DemoCard } from "@/components/ui/Blocks";
import { Button, Segmented, Slider } from "@/components/ui/Controls";
import { IconPlay, IconShuffle } from "@/components/ui/Icons";
import { LineChart } from "@/components/charts/LineChart";
import { useMeasure } from "@/components/charts/useMeasure";
import { bitRev7, compress, decompress, GAMMAS, invNtt, mulNtt, mulSchoolbook, ntt, powq, Q, uniformPoly } from "@/lib/mlkem-toy";
import { mulberry32 } from "@/lib/math";
import { fmt } from "@/lib/format";

/* ───────────────────────── 1. CBD (2.6) ───────────────────────── */

function binom(n: number, k: number) {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}

export function CbdDemo() {
  const [eta, setEta] = useState<2 | 3>(2);
  const [tick, setTick] = useState(0);
  const SAMPLES = 20000;

  const bits = useMemo(() => {
    const rnd = mulberry32(9001 + tick * 31 + eta);
    return Array.from({ length: 2 * eta }, (): number => (rnd() < 0.5 ? 1 : 0));
  }, [tick, eta]);
  const a = bits.slice(0, eta);
  const b = bits.slice(eta);
  const x = a.reduce((s, v) => s + v, 0) - b.reduce((s, v) => s + v, 0);

  const stats = useMemo(() => {
    const rnd = mulberry32(777 + eta);
    const counts = new Map<number, number>();
    let sum = 0;
    let sq = 0;
    for (let i = 0; i < SAMPLES; i++) {
      let v = 0;
      for (let j = 0; j < eta; j++) v += (rnd() < 0.5 ? 1 : 0) - (rnd() < 0.5 ? 1 : 0);
      counts.set(v, (counts.get(v) ?? 0) + 1);
      sum += v;
      sq += v * v;
    }
    const mean = sum / SAMPLES;
    return { counts, mean, variance: sq / SAMPLES - mean * mean };
  }, [eta]);

  const vals = Array.from({ length: 2 * eta + 1 }, (_, i) => i - eta);
  const exact = (k: number) => binom(2 * eta, eta + k) / Math.pow(2, 2 * eta);
  const maxP = exact(0);

  return (
    <DemoCard
      title="Markazlashgan binomial taqsimot: 2η tanga — bitta koeffitsiyent"
      subtitle="Har bir shovqin koeffitsiyenti 2η ta tasodifiy bitdan olinadi: birinchi η tasining yig'indisidan qolgan η tasining yig'indisi ayriladi. Hech qanday shart yoki jadval yo'q — amallar soni doim bir xil."
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <Segmented
          label="Parametr η"
          value={eta}
          onChange={setEta}
          options={[
            { value: 2, label: "η = 2 (ML-KEM-768/1024)" },
            { value: 3, label: "η = 3 (ML-KEM-512, s va e)" },
          ]}
        />
        <Button size="sm" variant="primary" onClick={() => setTick((t) => t + 1)}>
          <IconShuffle size={14} /> Yangi namuna
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <div className="rounded-xl border border-line bg-bg-2 p-4">
          <div className="text-xs text-ink-3">Bitta namuna</div>
          <div className="mt-3 grid gap-2 font-mono text-sm">
            <div className="flex items-center gap-2">
              <span className="w-10 text-ink-3">aᵢ:</span>
              {a.map((v, i) => (
                <span key={i} className={`flex h-7 w-7 items-center justify-center rounded ${v ? "bg-s3/30 text-ink" : "bg-surface-3 text-ink-3"}`}>
                  {v}
                </span>
              ))}
              <span className="ml-1 text-ink-2">Σ = {a.reduce((s, v) => s + v, 0)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-10 text-ink-3">bᵢ:</span>
              {b.map((v, i) => (
                <span key={i} className={`flex h-7 w-7 items-center justify-center rounded ${v ? "bg-s2/30 text-ink" : "bg-surface-3 text-ink-3"}`}>
                  {v}
                </span>
              ))}
              <span className="ml-1 text-ink-2">Σ = {b.reduce((s, v) => s + v, 0)}</span>
            </div>
          </div>
          <div className="mt-4 rounded-lg border border-s1/40 bg-s1/10 px-3 py-2 text-center font-mono text-ink">
            x = {a.reduce((s, v) => s + v, 0)} − {b.reduce((s, v) => s + v, 0)} = <strong className="text-lg">{x}</strong>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-line px-2 py-1.5">
              <div className="text-ink-3">O'rtacha (nazariy 0)</div>
              <div className="tabular font-mono text-ink">{fmt(stats.mean, 3)}</div>
            </div>
            <div className="rounded-lg border border-line px-2 py-1.5">
              <div className="text-ink-3">Dispersiya (nazariy {fmt(eta / 2, 1)})</div>
              <div className="tabular font-mono text-ink">{fmt(stats.variance, 3)}</div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-line bg-bg-2 p-4">
          <div className="mb-2 text-xs text-ink-3">
            {fmt(SAMPLES)} ta namuna: ustunlar — kuzatilgan chastota, nuqtalar — aniq ehtimollik C(2η, η+x)/4^η
          </div>
          <div className="flex h-44 items-end gap-2">
            {vals.map((v) => {
              const obs = (stats.counts.get(v) ?? 0) / SAMPLES;
              return (
                <div key={v} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <span className="tabular font-mono text-[0.65rem] text-ink-3">{fmt(exact(v) * 100, 1)}%</span>
                  <div className="relative w-full flex-1">
                    <div className={`absolute inset-x-0 bottom-0 rounded-t ${v === x ? "bg-s1" : "bg-s1/45"}`} style={{ height: `${(obs / maxP) * 100}%` }} />
                    <div className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-bg-2 bg-warn" style={{ bottom: `${(exact(v) / maxP) * 100}%` }} />
                  </div>
                  <span className={`font-mono text-xs ${v === x ? "font-semibold text-ink" : "text-ink-2"}`}>{v}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DemoCard>
  );
}

/* ───────────────────────── 2. Compress / Decompress (2.7) ───────────────────────── */

const centered = (v: number) => {
  const r = ((v % Q) + Q) % Q;
  return r > Q / 2 ? r - Q : r;
};

export function CompressDemo() {
  const [d, setD] = useState(4);
  const [x, setX] = useState(1000);
  const y = compress(x, d);
  const xr = decompress(y, d);
  const err = centered(xr - x);
  const bound = Math.round(Q / Math.pow(2, d + 1));
  const data = Array.from({ length: 834 }, (_, i) => {
    const v = Math.min(Q - 1, i * 4);
    return { x: v, y: centered(decompress(compress(v, d), d) - v) };
  });
  const yMax = Math.max(4, Math.ceil(bound * 1.25));

  return (
    <DemoCard
      title="Siqish: 12 bit → d bit va qaytarish"
      subtitle="Compress_d qiymatni 2ᵈ ta “savat”ga yaxlitlaydi, Decompress_d savat markazini qaytaradi. Yo'qotilgan aniqlik — qo'shimcha kichik shovqin, u ham Δ ga qo'shiladi."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Segmented
          label="Bitlar soni d"
          value={d}
          onChange={setD}
          options={[1, 4, 5, 10, 11].map((v) => ({ value: v, label: `d = ${v}` }))}
        />
        <Slider label="Koeffitsiyent x ∈ [0, q − 1]" value={x} min={0} max={Q - 1} onChange={setX} />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-line bg-bg-2 p-4 font-mono text-sm">
        <span className="rounded-lg border border-line-2 bg-surface px-3 py-1.5 text-ink">x = {x}</span>
        <span className="text-ink-3">→ Compress<sub>{d}</sub> →</span>
        <span className="rounded-lg border border-s1/50 bg-s1/15 px-3 py-1.5 text-ink">
          y = {y} <span className="text-ink-3">({d} bit)</span>
        </span>
        <span className="text-ink-3">→ Decompress<sub>{d}</sub> →</span>
        <span className="rounded-lg border border-line-2 bg-surface px-3 py-1.5 text-ink">x′ = {xr}</span>
        <span className={`rounded-lg border px-3 py-1.5 ${Math.abs(err) <= bound ? "border-good/40 bg-good/10 text-ink" : "border-crit/40 bg-crit/10 text-ink"}`}>
          xato {err >= 0 ? "+" : "−"}
          {Math.abs(err)} (|xato| ≤ {bound})
        </span>
      </div>
      <div className="mt-4">
        <LineChart
          ariaLabel="Siqish xatoligi x ga bog'liq"
          series={[{ id: "e", name: "x′ − x", color: "var(--color-s7)", data }]}
          xDomain={[0, Q]}
          yDomain={[-yMax, yMax]}
          xTicks={[0, 832, 1665, 2497, 3329]}
          yTicks={[-bound, 0, bound]}
          xLabel="x"
          yLabel="x′ − x (mod q)"
          tooltipX={(v) => `x = ${v}`}
          tooltipY={(v) => (v > 0 ? `+${v}` : String(v))}
          markers={[{ x, y: err, color: "var(--color-warn)" }]}
          height={220}
        />
      </div>
      <div className="mt-2 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
        <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
          <div className="text-xs text-ink-3">ML-KEM-768: siqishsiz c</div>
          <div className="tabular font-mono font-semibold text-ink">(3 + 1)·256·12 bit = 1536 B</div>
        </div>
        <div className="rounded-lg border border-s3/40 bg-s3/[0.06] px-3 py-2">
          <div className="text-xs text-ink-3">d_u = 10, d_v = 4 bilan</div>
          <div className="tabular font-mono font-semibold text-ink">3·320 + 128 = 1088 B</div>
        </div>
        <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
          <div className="text-xs text-ink-3">Tejash</div>
          <div className="tabular font-mono font-semibold text-ink">−29%</div>
        </div>
      </div>
    </DemoCard>
  );
}

/* ───────────────────────── 3. NTT (2.8) ───────────────────────── */

type NttTab = "root" | "butterfly" | "speed";

export function NttDemo() {
  const [tab, setTab] = useState<NttTab>("root");
  return (
    <DemoCard
      title="NTT: q = 3329 dagi tez ko'paytirish"
      subtitle="ζ = 17 ildizi, X²⁵⁶ + 1 ning 128 ta kvadratik ko'paytuvchiga ajralishi va haqiqiy FIPS 203 NTT tezligi."
    >
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: "root", label: "ζ = 17 va (2.8)" },
          { value: "butterfly", label: "Kapalak sxemasi" },
          { value: "speed", label: "Tezlikni o'lchash" },
        ]}
      />
      <div className="mt-4">{tab === "root" ? <RootPanel /> : tab === "butterfly" ? <ButterflyPanel /> : <SpeedPanel />}</div>
    </DemoCard>
  );
}

function RootPanel() {
  const [i, setI] = useState(128);
  const [ref, width] = useMeasure<HTMLDivElement>(300);
  const v = powq(17, i);
  const size = Math.min(260, width);
  const r = size / 2 - 16;
  const c = size / 2;
  return (
    <div className="grid gap-4 md:grid-cols-[auto_1fr]">
      <div ref={ref} className="flex flex-col items-center rounded-xl border border-line bg-bg-2 p-3 md:w-[280px]">
        <svg width={size} height={size} role="img" aria-label="ζ ning 256 ta darajasi aylana bo'ylab">
          <circle cx={c} cy={c} r={r} fill="none" stroke="var(--color-grid)" />
          {Array.from({ length: 256 }, (_, k) => {
            const a = (k / 256) * 2 * Math.PI - Math.PI / 2;
            const on = k <= (i % 256) && i < 256;
            return <circle key={k} cx={c + r * Math.cos(a)} cy={c + r * Math.sin(a)} r={k === i % 256 ? 5 : 1.8} fill={k === i % 256 ? "var(--color-warn)" : on ? "var(--color-s1)" : "var(--color-surface-3)"} />;
          })}
          <text x={c} y={c - 6} textAnchor="middle" className="fill-ink text-[15px] font-semibold">
            17^{i}
          </text>
          <text x={c} y={c + 14} textAnchor="middle" className="tabular fill-ink-2 text-[13px]">
            ≡ {v}
            {v === Q - 1 ? " ≡ −1" : ""}
          </text>
        </svg>
        <div className="mt-2 w-full">
          <Slider label="Daraja i" value={i} min={0} max={256} onChange={setI} />
        </div>
      </div>
      <div className="min-w-0 text-sm text-ink-2">
        <p className="leading-relaxed">
          <strong className="text-ink">q − 1 = 3328 = 2⁸ · 13.</strong> 256 bo'luvchi, 512 esa yo'q. Shuning uchun Z₃₃₂₉ da tartibi 256 bo'lgan
          ildiz bor (ζ = 17: <span className="font-mono">17¹²⁸ ≡ 3328 ≡ −1</span>, <span className="font-mono">17²⁵⁶ ≡ 1</span>), lekin 512-darajali
          ildiz yo'q. Natijada X²⁵⁶ + 1 chiziqli emas, <strong className="text-ink">kvadratik</strong> ko'paytuvchilarga ajraladi:
        </p>
        <div className="scrollbar-thin mt-3 max-h-56 overflow-auto rounded-xl border border-line">
          <table className="w-full text-left font-mono text-xs">
            <thead className="sticky top-0 bg-surface-2 text-ink-3">
              <tr>
                <th className="px-3 py-1.5 font-normal">i</th>
                <th className="px-3 py-1.5 font-normal">br₇(i)</th>
                <th className="px-3 py-1.5 font-normal">2·br₇(i)+1</th>
                <th className="px-3 py-1.5 font-normal">γᵢ = ζ^(…)</th>
                <th className="px-3 py-1.5 font-normal">ko'paytuvchi</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 128 }, (_, k) => (
                <tr key={k} className="border-t border-line">
                  <td className="px-3 py-1 text-ink-3">{k}</td>
                  <td className="px-3 py-1">{bitRev7(k)}</td>
                  <td className="px-3 py-1">{2 * bitRev7(k) + 1}</td>
                  <td className="px-3 py-1 text-ink">{GAMMAS[k]}</td>
                  <td className="px-3 py-1 text-ink">
                    X² − {GAMMAS[k]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-ink-3">br₇ — 7 bitli sonning bitlarini teskari tartibda o'qish (bit-reversal).</p>
      </div>
    </div>
  );
}

function ButterflyPanel() {
  const [layer, setLayer] = useState(0);
  const [ref, width] = useMeasure<HTMLDivElement>(600);
  const n = 16;
  const layers = [8, 4, 2];
  const H = 360;
  const padX = 40;
  const colW = (width - 2 * padX - 24) / layers.length;
  const rowH = (H - 30) / n;
  const X = (c: number) => padX + c * colW;
  const Y = (r: number) => 18 + r * rowH;
  return (
    <div ref={ref} className="rounded-xl border border-line bg-bg-2 p-3">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          size="sm"
          value={layer}
          onChange={setLayer}
          options={layers.map((len, k) => ({ value: k, label: `${k + 1}-qatlam (len = ${len})` }))}
        />
        <span className="text-xs text-ink-3">Sxematik: 16 element, 3 qatlam. ML-KEM da 256 element, 7 qatlam (len = 128 … 2).</span>
      </div>
      <svg width={width - 24} height={H} role="img" aria-label="NTT kapalak sxemasi">
        {layers.map((len, k) => {
          const pairs: [number, number][] = [];
          for (let start = 0; start < n; start += 2 * len) for (let j = start; j < start + len; j++) pairs.push([j, j + len]);
          const active = k === layer;
          return (
            <g key={k} opacity={active ? 1 : 0.25}>
              {pairs.map(([a, b]) => (
                <g key={`${a}-${b}`}>
                  <line x1={X(k)} y1={Y(a)} x2={X(k + 1)} y2={Y(a)} stroke="var(--color-s1)" strokeWidth={1.4} />
                  <line x1={X(k)} y1={Y(b)} x2={X(k + 1)} y2={Y(b)} stroke="var(--color-s1)" strokeWidth={1.4} />
                  <line x1={X(k)} y1={Y(a)} x2={X(k + 1)} y2={Y(b)} stroke="var(--color-s7)" strokeWidth={1.2} />
                  <line x1={X(k)} y1={Y(b)} x2={X(k + 1)} y2={Y(a)} stroke="var(--color-s2)" strokeWidth={1.2} />
                </g>
              ))}
            </g>
          );
        })}
        {Array.from({ length: layers.length + 1 }, (_, c) =>
          Array.from({ length: n }, (_, r) => <circle key={`${c}-${r}`} cx={X(c)} cy={Y(r)} r={3.5} fill={c === layers.length && r % 2 === 0 ? "var(--color-s3)" : "var(--color-ink-2)"} />),
        )}
        {Array.from({ length: n }, (_, r) => (
          <text key={r} x={X(0) - 10} y={Y(r)} dy="0.32em" textAnchor="end" className="fill-ink-3 font-mono text-[10px]">
            f{r}
          </text>
        ))}
        {Array.from({ length: n / 2 }, (_, r) => (
          <text key={r} x={X(layers.length) + 10} y={(Y(2 * r) + Y(2 * r + 1)) / 2} dy="0.32em" className="fill-[#3fd4b0] font-mono text-[10px]">
            ĥ{r}
          </text>
        ))}
      </svg>
      <p className="mt-2 text-sm leading-relaxed text-ink-2">
        Har bir "kapalak" ikki qiymatni oladi: <span className="font-mono">t = ζ·f[j+len]</span>, so'ng <span className="font-mono">f[j] + t</span>{" "}
        va <span className="font-mono">f[j] − t</span>. Har qatlamda n/2 kapalak — bitta ko'paytirish bilan. 7 qatlamdan keyin 256 koeffitsiyent 128
        ta juftlikka (ĥ) aylanadi: har bir juftlik — (2.8) dagi bitta <span className="font-mono">X² − γᵢ</span> bo'yicha qoldiq.
      </p>
    </div>
  );
}

function SpeedPanel() {
  const [res, setRes] = useState<{ school: number; nttMs: number; equal: boolean; reps: number } | null>(null);
  function measure() {
    const rnd = mulberry32(Math.floor(performance.now()));
    const a = uniformPoly(rnd);
    const b = uniformPoly(rnd);
    const reps = 60;
    let t = performance.now();
    let x: number[] = [];
    for (let i = 0; i < reps; i++) x = mulSchoolbook(a, b);
    const school = (performance.now() - t) / reps;
    t = performance.now();
    let y: number[] = [];
    for (let i = 0; i < reps; i++) y = invNtt(mulNtt(ntt(a), ntt(b)));
    const nttMs = (performance.now() - t) / reps;
    setRes({ school, nttMs, equal: x.every((v, i) => v === y[i]), reps });
  }
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-crit/30 bg-crit/[0.05] p-3">
          <div className="text-xs text-ink-3">Maktab usuli</div>
          <div className="tabular font-mono text-xl font-semibold text-ink">65 536</div>
          <div className="text-xs text-ink-3">modulli ko'paytirish (256²)</div>
        </div>
        <div className="rounded-xl border border-line bg-bg-2 p-3">
          <div className="text-xs text-ink-3">To'liq NTT yo'li</div>
          <div className="tabular font-mono text-xl font-semibold text-ink">≈ 3 584</div>
          <div className="text-xs text-ink-3">3 × 896 (NTT, NTT, NTT⁻¹) + 640 + 256</div>
        </div>
        <div className="rounded-xl border border-good/30 bg-good/[0.06] p-3">
          <div className="text-xs text-ink-3">NTT sohasida (ML-KEM da)</div>
          <div className="tabular font-mono text-xl font-semibold text-ink">640</div>
          <div className="text-xs text-ink-3">128 juftlik × 5 ko'paytirish — Â va ŝ allaqachon NTT ko'rinishida</div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="primary" onClick={measure}>
          <IconPlay size={14} /> Brauzerda o'lchash
        </Button>
        <span className="text-xs text-ink-3">Ikki tasodifiy ko'phad R_q da ikki usulda ko'paytiriladi va natijalar solishtiriladi.</span>
      </div>
      {res && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-line bg-bg-2 px-3 py-2 text-sm">
            <div className="text-xs text-ink-3">Maktab usuli</div>
            <div className="tabular font-mono font-semibold text-ink">{fmt(res.school, 3)} ms</div>
          </div>
          <div className="rounded-lg border border-line bg-bg-2 px-3 py-2 text-sm">
            <div className="text-xs text-ink-3">NTT → ∘ → NTT⁻¹</div>
            <div className="tabular font-mono font-semibold text-ink">
              {fmt(res.nttMs, 3)} ms · {fmt(res.school / res.nttMs, 1)}× tez
            </div>
          </div>
          <div className={`rounded-lg border px-3 py-2 text-sm ${res.equal ? "border-good/40 bg-good/[0.06]" : "border-crit/40 bg-crit/[0.06]"}`}>
            <div className="text-xs text-ink-3">Natijalar</div>
            <div className="font-semibold text-ink">{res.equal ? "✓ 256 koeffitsiyent ham bir xil" : "✗ farq bor"}</div>
          </div>
        </div>
      )}
      <p className="text-xs leading-relaxed text-ink-3">
        O'lchov JavaScript da, {res ? `${res.reps} marta takrorlab olingan o'rtacha` : "bir necha o'n marta takrorlab"}; C va AVX2 dagi real kutubxonalarda
        mutlaq vaqtlar ancha kichik, lekin nisbat o'xshash. Bo'lish o'rniga Montgomery va Barrett reduksiyalari ishlatilishi esa amallarni doimiy
        vaqtli qiladi.
      </p>
    </div>
  );
}
