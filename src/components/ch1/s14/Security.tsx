"use client";

import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { ChartCard } from "@/components/charts/ChartCard";
import { SvgPow } from "@/components/charts/SvgPow";
import { DemoCard } from "@/components/ui/Blocks";
import { Button, Segmented, Slider } from "@/components/ui/Controls";
import { IconPlay, IconShuffle } from "@/components/ui/Icons";
import { fmt, pow2 } from "@/lib/format";
import { mulberry32 } from "@/lib/math";

/* ───────────────────────── 1.3-jadval grafigi ───────────────────────── */

const CATS = [
  { cat: 1, ref: "AES-128", classic: 143, quantum: 157, k: 128, kem: "ML-KEM-512 · HQC-1 · BIKE-L1" },
  { cat: 2, ref: "SHA-256 kolliziyasi", classic: 146, quantum: null, k: 0, kem: "—" },
  { cat: 3, ref: "AES-192", classic: 207, quantum: 221, k: 192, kem: "ML-KEM-768 · HQC-3 · BIKE-L3" },
  { cat: 4, ref: "SHA-384 kolliziyasi", classic: 210, quantum: null, k: 0, kem: "—" },
  { cat: 5, ref: "AES-256", classic: 272, quantum: 285, k: 256, kem: "ML-KEM-1024 · HQC-5 · BIKE-L5" },
] as const;

const DEPTHS = [
  { m: 40, text: "kelajakdagi kvant arxitektura bir yilda ketma-ket bajara oladigan ventillar soni" },
  { m: 64, text: "hozirgi klassik arxitektura o'n yilda ketma-ket bajara oladigan ventillar soni" },
  { m: 96, text: "atom o'lchamidagi kubitlar yorug'lik tezligida ming yilda bajara oladigan ventillar soni" },
] as const;

/** Kvant hujum narxi (log₂): 2^base / MAXDEPTH, lekin Grover iteratsiyalari sonidan (2^(k/2)) kam emas. */
function quantumExp(base: number, k: number, m: number) {
  const v = base - m;
  return { v: Math.max(v, k / 2), clamped: v < k / 2 };
}

export function CategoryChart() {
  const [m, setM] = useState<40 | 64 | 96>(64);
  const rows = CATS.map((c) => {
    const q = c.quantum === null ? null : quantumExp(c.quantum, c.k, m);
    return { ...c, q };
  });
  const depth = DEPTHS.find((d) => d.m === m)!;
  return (
    <ChartCard
      title="Xavfsizlik kategoriyalari: hujum narxi (log₂ ventillar soni)"
      subtitle="Uzunroq ustun — qimmatroq hujum. Kvant narxi MAXDEPTH ga bog'liq: chuqurlik cheklovi qanchalik qattiq bo'lsa, Grover shunchalik ko'p parallel mashina talab qiladi."
      controls={
        <div className="sm:col-span-2">
          <Segmented
            label="MAXDEPTH — bitta kvant kompyuterning ketma-ket ventillar chuqurligi"
            value={m}
            onChange={setM}
            options={DEPTHS.map((d) => ({
              value: d.m,
              label: (
                <span className="font-mono">
                  2<sup>{d.m}</sup>
                </span>
              ),
            }))}
          />
          <p className="mt-2 text-xs text-ink-3">
            2<sup>{m}</sup> ≈ {depth.text}.
          </p>
        </div>
      }
      table={{
        head: ["Kategoriya", "Etalon", "Klassik, ventil", `Kvant (MAXDEPTH = ${pow2(m)})`, "KEM parametrlari"],
        rows: rows.map((r) => [r.cat, r.ref, pow2(r.classic), r.q ? `${r.q.clamped ? "≥ " : ""}${pow2(r.q.v)}` : "—", r.kem]),
      }}
      note={
        <>
          Kvant va klassik ventillarni bevosita taqqoslab bo'lmaydi: bitta mantiqiy kvant ventil xatolarni tuzatish tufayli klassik ventildan
          ko'p tartibga qimmat. Shuning uchun NIST ikkala resursni alohida etalon sifatida beradi. 2-va 4-kategoriyalar uchun kvant baho
          berilmagan.
          {m === 96 && " MAXDEPTH = 2⁹⁶ da AES-128 uchun formula 2⁶¹ beradi, lekin Grover kamida 2⁶⁴ iteratsiya talab qiladi — shuning uchun ≥ 2⁶⁴."}
        </>
      }
    >
      <BarChart
        ariaLabel="NIST xavfsizlik kategoriyalari bo'yicha klassik va kvant hujum narxi"
        series={[
          { name: "Klassik hujum", color: "var(--color-s1)" },
          { name: "Kvant hujum", color: "var(--color-s2)" },
        ]}
        categories={rows.map((r) => ({
          label: `${r.cat}-kategoriya`,
          sub: r.ref,
          values: [r.classic, r.q ? r.q.v : null],
          tipLabels: [<SvgPow key="c" exp={r.classic} />, r.q ? <SvgPow key="q" exp={r.q.v} prefix={r.q.clamped ? "≥ " : ""} /> : "kvant baho yo'q"],
          highlight: r.cat === 3,
        }))}
        domain={[0, 300]}
        ticks={[0, 50, 100, 150, 200, 250, 300]}
        format={(v) => <SvgPow exp={v} />}
        tickFormat={(v) => (v === 0 ? "1" : <SvgPow exp={v} />)}
        axisLabel="Ventillar soni (log₂ shkala)"
        labelWidth={150}
        tooltipExtra={(c) => {
          const r = rows.find((x) => `${x.cat}-kategoriya` === c.label)!;
          return <span className="text-ink-3">KEM: {r.kem}</span>;
        }}
      />
    </ChartCard>
  );
}

/* ───────────────────────── Grover parallellashuvi (1.8) ───────────────────────── */

const K_TOY = 16; // kalit fazosi 2^16 = 65 536
const SIDE = 256; // 256 × 256 kvadrat

export function GroverParallelDemo() {
  const [logD, setLogD] = useState(4);
  const [seed, setSeed] = useState(10);
  const [run, setRun] = useState(0);
  const reduce = useReducedMotion();

  const D = 2 ** logD; // bitta mashinaning chuqurligi (Grover iteratsiyalari)
  const tilesPerSide = SIDE / D;
  const M = tilesPerSide * tilesPerSide; // mashinalar soni = 2^k / D²
  const G = M * D; // umumiy iteratsiyalar = 2^k / D
  const N = 2 ** K_TOY;

  const target = useMemo(() => {
    const r = mulberry32(seed);
    return { x: Math.floor(r() * SIDE), y: Math.floor(r() * SIDE) };
  }, [seed]);
  const tx = Math.floor(target.x / D) * D;
  const ty = Math.floor(target.y / D) * D;

  const scale = 1.25;
  const px = SIDE * scale;
  const bars = [
    { label: "Klassik to'liq qidiruv", sub: "2¹⁶ urinish", v: N, color: "var(--color-s2)" },
    { label: "Parallel Grover", sub: `2¹⁶ / D = ${fmt(G)}`, v: G, color: "var(--color-s4)" },
    { label: "Ideal Grover (cheklovsiz)", sub: "√2¹⁶ = 256", v: 256, color: "var(--color-s3)" },
  ];
  const lx = (v: number) => (Math.log2(v) / K_TOY) * 100;

  return (
    <DemoCard
      title="Chuqurlik cheklovi Grover tezlanishini qanday yeydi"
      subtitle="O'yinchoq misol: 2¹⁶ = 65 536 ta kalit 256 × 256 kvadrat ko'rinishida. Chuqurligi D bo'lgan bitta kvant kompyuter D ta Grover iteratsiyasi bilan faqat D × D = D² kalitli kvadratchani qidira oladi."
    >
      <div className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
        <div className="mx-auto">
          <svg width={px} height={px} viewBox={`0 0 ${SIDE} ${SIDE}`} className="block max-w-full rounded-lg border border-line bg-bg-2" role="img" aria-label={`Kalit fazosi ${M} ta bo'lakka bo'lingan`}>
            {/* bo'laklar to'ri */}
            {tilesPerSide <= 64 ? (
              Array.from({ length: tilesPerSide - 1 }, (_, i) => (i + 1) * D).map((p) => (
                <g key={p}>
                  <line x1={p} x2={p} y1={0} y2={SIDE} stroke="var(--color-line-2)" strokeWidth={tilesPerSide > 32 ? 0.35 : 0.6} />
                  <line y1={p} y2={p} x1={0} x2={SIDE} stroke="var(--color-line-2)" strokeWidth={tilesPerSide > 32 ? 0.35 : 0.6} />
                </g>
              ))
            ) : (
              <rect width={SIDE} height={SIDE} fill="var(--color-s7)" opacity={0.12} />
            )}
            {/* barcha mashinalar bir vaqtda ishlaydi */}
            <motion.rect
              key={`all-${run}`}
              width={SIDE}
              height={SIDE}
              fill="var(--color-s7)"
              initial={{ opacity: 0 }}
              animate={run ? { opacity: [0, 0.22, 0.06] } : { opacity: 0.06 }}
              transition={{ duration: reduce ? 0 : 1.4 }}
            />
            {/* 1-mashina */}
            <rect x={0} y={0} width={D} height={D} fill="none" stroke="var(--color-s1)" strokeWidth={Math.max(1, 2.4 - logD * 0.15)} />
            {/* nishon kalit joylashgan bo'lak */}
            <motion.rect
              key={`t-${run}-${seed}-${logD}`}
              x={tx}
              y={ty}
              width={D}
              height={D}
              fill="var(--color-good)"
              initial={{ opacity: 0 }}
              animate={{ opacity: run ? 0.5 : 0.18 }}
              transition={{ delay: run && !reduce ? 1.2 : 0, duration: 0.4 }}
            />
            <circle cx={target.x + 0.5} cy={target.y + 0.5} r={3} fill="var(--color-good)" stroke="var(--color-surface)" strokeWidth={1} />
          </svg>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-xs text-ink-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 border-2 border-s1" /> 1 ta mashinaning bo'lagi (D²)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-good" /> izlanayotgan kalit
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <Slider
            label="Chuqurlik cheklovi D (MAXDEPTH)"
            min={0}
            max={8}
            value={logD}
            onChange={setLogD}
            format={(v) => `2${["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸"][v]} = ${2 ** v}`}
            hint="D = 256 = √2¹⁶ — chuqurlik cheklanmagan holat; D = 1 — har bir mashina faqat bitta kalitni tekshiradi."
          />
          <div className="mt-4 grid grid-cols-3 gap-2">
            <Stat label="Mashinalar soni" value={fmt(M)} sub="2¹⁶ / D²" />
            <Stat label="Har birining chuqurligi" value={fmt(D)} sub="iteratsiya" />
            <Stat label="Umumiy ish G" value={fmt(G)} sub="(2¹⁶ / D²) · D" accent />
          </div>

          <div className="mt-5 space-y-2.5">
            {bars.map((b) => (
              <div key={b.label}>
                <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                  <span className="text-ink-2">{b.label}</span>
                  <span className="font-mono text-ink">{b.sub}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-surface-3">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: b.color }}
                    initial={false}
                    animate={{ width: `${Math.max(2, lx(b.v))}%` }}
                    transition={{ duration: reduce ? 0 : 0.45 }}
                  />
                </div>
              </div>
            ))}
            <div className="text-[0.7rem] text-ink-3">Ustun uzunligi — log₂ shkala (0 dan 16 bitgacha).</div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" variant="primary" onClick={() => setRun((r) => r + 1)}>
              <IconPlay size={14} /> Parallel qidiruvni boshlash
            </Button>
            <Button size="sm" onClick={() => setSeed((s) => s + 1)}>
              <IconShuffle size={14} /> Boshqa kalit
            </Button>
          </div>

          <p className="mt-4 rounded-xl border border-line bg-bg-2 p-3 text-sm leading-relaxed text-ink-2">
            {logD === 8 ? (
              <>Chuqurlik cheklanmagan: bitta mashina butun fazoni 256 iteratsiyada qidiradi — to'liq kvadratik tezlanish.</>
            ) : logD === 0 ? (
              <>D = 1: 65 536 ta mashina, har biri bitta kalit — bu oddiy klassik qidiruvdan farq qilmaydi. Grover ustunligi butunlay yo'qoldi.</>
            ) : (
              <>
                D ni 2 marta kamaytirsak, mashinalar soni <strong className="text-ink">4 marta</strong> ortadi, umumiy ish esa{" "}
                <strong className="text-ink">2 marta</strong> ortadi: G = 2¹⁶ / D. Ideal Grover bahosidan {fmt(G / 256)} barobar ko'p.
              </>
            )}
          </p>
        </div>
      </div>
    </DemoCard>
  );
}

function Stat({ label, value, sub, accent }: { label: string; value: string; sub: string; accent?: boolean }) {
  return (
    <div className={`rounded-xl border p-2.5 ${accent ? "border-s4/40 bg-s4/10" : "border-line bg-bg-2"}`}>
      <div className="text-[0.68rem] leading-tight text-ink-3">{label}</div>
      <div className="mt-1 font-mono text-base font-semibold text-ink">{value}</div>
      <div className="font-mono text-[0.65rem] text-ink-3">{sub}</div>
    </div>
  );
}
