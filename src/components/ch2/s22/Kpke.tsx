"use client";

import { useMemo, useState } from "react";
import { DemoCard } from "@/components/ui/Blocks";
import { Button, Segmented, Slider } from "@/components/ui/Controls";
import { IconPlay, IconReset, IconShuffle } from "@/components/ui/Icons";
import { useMeasure } from "@/components/charts/useMeasure";
import { centeredQ, kpkeDecrypt, kpkeEncrypt, kpkeKeyGen, ML_KEM_PARAMS, Q, type KpkeParams } from "@/lib/mlkem-toy";
import { mulberry32 } from "@/lib/math";
import { fmt } from "@/lib/format";

const QUARTER = Math.round(Q / 4); // 832

function textToBits(text: string): number[] {
  const bytes = new TextEncoder().encode(text).slice(0, 32);
  const bits: number[] = [];
  for (let i = 0; i < 32; i++) for (let b = 0; b < 8; b++) bits.push(((bytes[i] ?? 0) >> b) & 1);
  return bits;
}

function bitsToText(bits: number[]): string {
  const bytes = new Uint8Array(32);
  for (let i = 0; i < 256; i++) bytes[i >> 3] |= bits[i] << (i & 7);
  const end = bytes.indexOf(0);
  return new TextDecoder("utf-8", { fatal: false }).decode(end >= 0 ? bytes.slice(0, end) : bytes);
}

function runOnce(p: KpkeParams, m: number[], seed: number) {
  const rnd = mulberry32(seed);
  const kp = kpkeKeyGen(p, rnd);
  const c = kpkeEncrypt(p, kp, m, rnd);
  const d = kpkeDecrypt(p, kp.sh, c);
  const delta = d.w.map((w, i) => centeredQ(w - (m[i] ? 1665 : 0)));
  return { w: d.w, out: d.m, delta };
}

type Preset = 512 | 768 | 1024;

export function KpkeNoiseDemo() {
  const [preset, setPreset] = useState<Preset>(768);
  const [p, setP] = useState<KpkeParams>(ML_KEM_PARAMS[768]);
  const [text, setText] = useState("Postkvant KEM: salom!");
  const [seed, setSeed] = useState(2024);
  const [batch, setBatch] = useState<{ runs: number; errBits: number; badRuns: number; maxD: number; hist: number[] } | null>(null);

  const m = useMemo(() => textToBits(text), [text]);
  const res = useMemo(() => runOnce(p, m, seed), [p, m, seed]);
  const errors = res.out.reduce((acc, b, i) => acc + (b !== m[i] ? 1 : 0), 0);
  const maxD = Math.max(...res.delta.map(Math.abs));
  const isStandard = JSON.stringify(p) === JSON.stringify(ML_KEM_PARAMS[preset]);

  function choosePreset(v: Preset) {
    setPreset(v);
    setP(ML_KEM_PARAMS[v]);
    setBatch(null);
  }
  function setParam<K extends keyof KpkeParams>(key: K, v: number) {
    setP((old) => ({ ...old, [key]: v }));
    setBatch(null);
  }
  function runBatch() {
    const runs = 100;
    let errBits = 0;
    let badRuns = 0;
    let mx = 0;
    const hist = new Array(BINS).fill(0);
    for (let r = 0; r < runs; r++) {
      const s = seed * 1000 + r + 1;
      const rnd = mulberry32(s ^ 0x5bd1e995);
      const msg = Array.from({ length: 256 }, () => (rnd() < 0.5 ? 1 : 0));
      const one = runOnce(p, msg, s);
      let e = 0;
      one.out.forEach((b, i) => {
        if (b !== msg[i]) e++;
      });
      errBits += e;
      if (e) badRuns++;
      for (const d of one.delta) {
        mx = Math.max(mx, Math.abs(d));
        hist[binOf(d)]++;
      }
    }
    setBatch({ runs, errBits, badRuns, maxD: mx, hist });
  }

  const hist = useMemo(() => {
    const h = new Array(BINS).fill(0);
    for (const d of res.delta) h[binOf(d)]++;
    return h;
  }, [res]);

  return (
    <DemoCard
      title="K-PKE ichkarisida: shovqin Δ va deshifrlash xatoligi"
      badge="Haqiqiy parametrlar"
      subtitle="n = 256, q = 3329, NTT, CBD va siqish FIPS 203 dagidek. Matn 256 bitga aylantiriladi, (2.10) bo'yicha shifrlanadi va (2.11) bo'yicha tiklanadi. Parametrlarni o'zgartirib, shovqin q/4 chegarasidan qachon oshishini kuzating."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid content-start gap-3">
          <Segmented
            label="Parametrlar to'plami"
            value={preset}
            onChange={choosePreset}
            options={[
              { value: 512, label: "ML-KEM-512" },
              { value: 768, label: "ML-KEM-768" },
              { value: 1024, label: "ML-KEM-1024" },
            ]}
          />
          <label className="block text-sm text-ink-2">
            Xabar (32 baytgacha)
            <input
              value={text}
              maxLength={32}
              onChange={(e) => setText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-line-2 bg-bg-2 px-3 py-2 font-mono text-sm text-ink outline-none focus:border-s1"
            />
          </label>
        </div>
        <div className="grid content-start gap-3">
          <Slider label="η₁ (s, e, y shovqini)" value={p.eta1} min={1} max={16} onChange={(v) => setParam("eta1", v)} />
          <Slider label="d_u (u siqilishi, bit)" value={p.du} min={4} max={12} onChange={(v) => setParam("du", v)} />
          <Slider label="d_v (v siqilishi, bit)" value={p.dv} min={1} max={6} onChange={(v) => setParam("dv", v)} />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={() => setSeed((s) => s + 1)}>
          <IconShuffle size={14} /> Yangi kalitlar va shifrlash
        </Button>
        <Button size="sm" onClick={runBatch}>
          <IconPlay size={14} /> 100 marta takrorlash
        </Button>
        {!isStandard && (
          <Button size="sm" variant="ghost" onClick={() => choosePreset(preset)}>
            <IconReset size={14} /> Standart qiymatlar
          </Button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Tile label="Tiklangan matn" value={bitsToText(res.out) || "—"} tone={errors ? "bad" : "good"} mono />
        <Tile label="Xato bitlar" value={`${errors} / 256`} tone={errors ? "bad" : "good"} />
        <Tile label="max |Δᵢ|" value={`${fmt(maxD)} ${maxD < QUARTER ? "<" : "≥"} ${QUARTER}`} tone={maxD < QUARTER ? "good" : "bad"} />
        <Tile label="Shovqin zaxirasi" value={`${fmt(Math.max(0, (1 - maxD / QUARTER) * 100), 0)}%`} sub="q/4 gacha qolgan masofa" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <WScatter w={res.w} m={m} out={res.out} />
        <DeltaHist hist={batch ? batch.hist : hist} total={batch ? batch.runs * 256 : 256} label={batch ? `${batch.runs} ta shifrlash, ${fmt(batch.runs * 256)} koeffitsiyent` : "joriy shifrlash, 256 koeffitsiyent"} />
      </div>

      {batch && (
        <div className={`mt-4 rounded-xl border p-3 text-sm ${batch.errBits ? "border-crit/40 bg-crit/[0.06]" : "border-good/40 bg-good/[0.06]"}`}>
          <strong className="text-ink">
            {batch.runs} ta tasodifiy xabar: {batch.errBits} ta xato bit, {batch.badRuns} ta muvaffaqiyatsiz deshifrlash.
          </strong>{" "}
          <span className="text-ink-2">
            Eng katta |Δ| = {fmt(batch.maxD)}.{" "}
            {batch.errBits
              ? "Bunday parametrlarda DFR juda katta — FO transformatsiyasidagi qayta shifrlash tekshiruvi ham doim muvaffaqiyatsiz bo'lardi."
              : isStandard
                ? "Standart parametrlarda xato kuzatilmaydi: haqiqiy DFR 2⁻¹³⁹ … 2⁻¹⁷⁴ — uni simulyatsiya bilan o'lchab bo'lmaydi, u analitik hisoblanadi."
                : "Xato kuzatilmadi, lekin zaxira kamaygan — DFR ni ishonchli baholash uchun analitik hisob kerak."}
          </span>
        </div>
      )}
    </DemoCard>
  );
}

function Tile({ label, value, sub, tone, mono }: { label: string; value: string; sub?: string; tone?: "good" | "bad"; mono?: boolean }) {
  const c = tone === "good" ? "border-good/30 bg-good/[0.06]" : tone === "bad" ? "border-crit/40 bg-crit/[0.07]" : "border-line bg-bg-2";
  return (
    <div className={`min-w-0 rounded-lg border px-3 py-2 ${c}`}>
      <div className="text-xs text-ink-3">{label}</div>
      <div className={`tabular truncate font-semibold text-ink ${mono ? "font-mono text-xs leading-6" : "font-mono"}`}>{value}</div>
      {sub && <div className="text-[0.7rem] text-ink-3">{sub}</div>}
    </div>
  );
}

function WScatter({ w, m, out }: { w: number[]; m: number[]; out: number[] }) {
  const [ref, width] = useMeasure<HTMLDivElement>(360);
  const H = 230;
  const L = 44;
  const R = 8;
  const T = 10;
  const B = 26;
  const iw = Math.max(100, width - 24 - L - R);
  const ih = H - T - B;
  const X = (i: number) => L + (i / 255) * iw;
  const Y = (v: number) => T + ih - (v / Q) * ih;
  return (
    <div ref={ref} className="rounded-xl border border-line bg-bg-2 p-3">
      <div className="mb-1 text-xs text-ink-3">wᵢ qiymatlari: ko'k — xabar biti 0, yashil — 1, qizil — xato</div>
      <svg width={width - 24} height={H} role="img" aria-label="Deshifrlangan koeffitsiyentlar w va qaror sohalari" className="block">
        <rect x={L} y={Y(3 * QUARTER)} width={iw} height={Y(QUARTER) - Y(3 * QUARTER)} fill="rgba(10,172,35,0.08)" />
        {[0, QUARTER, 1665, 3 * QUARTER, Q].map((v) => (
          <g key={v}>
            <line x1={L} x2={L + iw} y1={Y(v)} y2={Y(v)} stroke={v === QUARTER || v === 3 * QUARTER ? "var(--color-ink-3)" : "var(--color-grid)"} strokeDasharray={v === QUARTER || v === 3 * QUARTER ? "5 4" : undefined} />
            <text x={L - 6} y={Y(v)} dy="0.32em" textAnchor="end" className="tabular fill-ink-3 text-[10px]">
              {v}
            </text>
          </g>
        ))}
        <text x={L + iw - 4} y={Y(1665) - 4} textAnchor="end" className="fill-[#53c556] text-[10px]">
          "1" sohasi
        </text>
        <text x={L + iw - 4} y={Y(QUARTER / 2)} textAnchor="end" className="fill-[#8fc3ff] text-[10px]">
          "0" sohasi
        </text>
        {w.map((v, i) => (
          <circle key={i} cx={X(i)} cy={Y(v)} r={out[i] !== m[i] ? 3.2 : 1.8} fill={out[i] !== m[i] ? "var(--color-crit)" : m[i] ? "#53c556" : "#8fc3ff"} />
        ))}
        <text x={L + iw / 2} y={H - 6} textAnchor="middle" className="fill-ink-3 text-[10px]">
          koeffitsiyent indeksi i (0…255)
        </text>
      </svg>
    </div>
  );
}

const BINS = 64;
const RANGE = 1600;
const binOf = (d: number) => Math.min(BINS - 1, Math.max(0, Math.floor(((d + RANGE) / (2 * RANGE)) * BINS)));

function DeltaHist({ hist, total, label }: { hist: number[]; total: number; label: string }) {
  const [ref, width] = useMeasure<HTMLDivElement>(360);
  const H = 230;
  const L = 10;
  const R = 10;
  const T = 10;
  const B = 26;
  const iw = Math.max(100, width - 24 - L - R);
  const ih = H - T - B;
  const max = Math.max(...hist, 1);
  const X = (d: number) => L + ((d + RANGE) / (2 * RANGE)) * iw;
  const bw = iw / BINS;
  return (
    <div ref={ref} className="rounded-xl border border-line bg-bg-2 p-3">
      <div className="mb-1 text-xs text-ink-3">Δᵢ = wᵢ − ⌈q/2⌋·mᵢ taqsimoti ({label})</div>
      <svg width={width - 24} height={H} role="img" aria-label="Shovqin Δ gistogrammasi" className="block">
        <rect x={L} y={T} width={X(-QUARTER) - L} height={ih} fill="rgba(220,60,61,0.08)" />
        <rect x={X(QUARTER)} y={T} width={L + iw - X(QUARTER)} height={ih} fill="rgba(220,60,61,0.08)" />
        {hist.map((c, i) => {
          const h = (c / max) * (ih - 4);
          const center = -RANGE + (i + 0.5) * ((2 * RANGE) / BINS);
          return <rect key={i} x={L + i * bw + 0.5} y={T + ih - h} width={Math.max(1, bw - 1)} height={h} fill={Math.abs(center) >= QUARTER ? "var(--color-crit)" : "var(--color-s1)"} rx={1} />;
        })}
        {[-QUARTER, QUARTER].map((v) => (
          <g key={v}>
            <line x1={X(v)} x2={X(v)} y1={T} y2={T + ih} stroke="var(--color-crit)" strokeWidth={1.5} strokeDasharray="5 4" />
            <text x={X(v) + (v < 0 ? -4 : 4)} y={T + 12} textAnchor={v < 0 ? "end" : "start"} className="fill-[#ff8a8b] text-[10px]">
              {v < 0 ? "−q/4" : "+q/4"}
            </text>
          </g>
        ))}
        <line x1={L} x2={L + iw} y1={T + ih} y2={T + ih} stroke="var(--color-axis)" />
        {[-1600, -800, 0, 800, 1600].map((v) => (
          <text key={v} x={X(v)} y={H - 8} textAnchor="middle" className="tabular fill-ink-3 text-[10px]">
            {v}
          </text>
        ))}
      </svg>
      <div className="text-[0.7rem] text-ink-3">Jami {fmt(total)} qiymat. Qizil sohaga tushgan har bir Δᵢ — xato bit.</div>
    </div>
  );
}
