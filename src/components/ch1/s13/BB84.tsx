"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState, type ReactNode } from "react";
import { Button, Toggle } from "@/components/ui/Controls";
import { DemoCard } from "@/components/ui/Blocks";
import { IconArrowRight, IconEye, IconReset, IconShuffle } from "@/components/ui/Icons";
import { mulberry32 } from "@/lib/math";
import { fmt } from "@/lib/format";

type Basis = "+" | "×";
type Photon = {
  aBit: number;
  aBasis: Basis;
  eBasis: Basis | null;
  eBit: number | null;
  bBasis: Basis;
  bBit: number;
  sifted: boolean;
  error: boolean;
  pBasis: Basis;
  pBit: number;
};

function simulate(n: number, seed: number, eve: boolean): Photon[] {
  const rnd = mulberry32(seed);
  const out: Photon[] = [];
  for (let i = 0; i < n; i++) {
    const r = [rnd(), rnd(), rnd(), rnd(), rnd(), rnd()];
    const aBit = r[0] < 0.5 ? 0 : 1;
    const aBasis: Basis = r[1] < 0.5 ? "+" : "×";
    let pBasis = aBasis;
    let pBit = aBit;
    let eBasis: Basis | null = null;
    let eBit: number | null = null;
    if (eve) {
      eBasis = r[2] < 0.5 ? "+" : "×";
      eBit = eBasis === aBasis ? aBit : r[3] < 0.5 ? 0 : 1;
      pBasis = eBasis;
      pBit = eBit;
    }
    const bBasis: Basis = r[4] < 0.5 ? "+" : "×";
    const bBit = bBasis === pBasis ? pBit : r[5] < 0.5 ? 0 : 1;
    const sifted = aBasis === bBasis;
    out.push({ aBit, aBasis, eBasis, eBit, bBasis, bBit, sifted, error: sifted && aBit !== bBit, pBasis, pBit });
  }
  return out;
}

/** Qutblanish yo'nalishi: "+" bazisda 0 → 0°, 1 → 90°; "×" bazisda 0 → 45°, 1 → 135°. */
function Pol({ basis, bit, size = 22, color = "#8fc3ff" }: { basis: Basis; bit: number; size?: number; color?: string }) {
  const angle = basis === "+" ? (bit ? 90 : 0) : bit ? 135 : 45;
  return (
    <svg width={size} height={size} viewBox="-12 -12 24 24" aria-label={`${basis} bazis, bit ${bit}`}>
      <circle r={11} fill="rgba(51,140,237,0.12)" />
      <g transform={`rotate(${-angle})`}>
        <line x1={-8} x2={8} y1={0} y2={0} stroke={color} strokeWidth={2.2} strokeLinecap="round" />
        <path d="M5 -3 8 0 5 3M-5 -3 -8 0 -5 3" fill="none" stroke={color} strokeWidth={1.6} />
      </g>
    </svg>
  );
}

const STAGES = [
  "Alisa tasodifiy bitlar va tasodifiy bazislar tanlab, har bir bitni foton qutblanishiga kodlaydi.",
  "Fotonlar kvant kanal orqali uchadi. Eva yoqilgan bo'lsa, u har bir fotonni tasodifiy bazisda o'lchab, natijasini qayta yuboradi.",
  "Bob har bir fotonni tasodifiy bazisda o'lchaydi. Bazis mos kelmasa, natija tasodifiy chiqadi.",
  "Elash (sifting): Alisa va Bob ochiq kanalda faqat bazislarini (bitlarni emas!) solishtiradi va mos kelmaganlarini tashlaydi.",
  "QBER bahosi: elakdan o'tgan bitlarning bir qismi ochiq solishtiriladi. Xatolar ulushi tinglovchi borligini fosh qiladi.",
];

export function BB84Simulator() {
  const N = 16;
  const [seed, setSeed] = useState(2024);
  const [eve, setEve] = useState(false);
  const [stage, setStage] = useState(0);
  const [stats, setStats] = useState<{ n: number; sifted: number; qber: number; eve: boolean } | null>(null);
  const ph = useMemo(() => simulate(N, seed, eve), [seed, eve]);

  const sifted = ph.filter((p) => p.sifted);
  const errors = sifted.filter((p) => p.error).length;
  const qber = sifted.length ? errors / sifted.length : 0;

  function runStats() {
    const big = simulate(20000, Math.floor(Math.random() * 1e9), eve);
    const s = big.filter((p) => p.sifted);
    setStats({ n: big.length, sifted: s.length, qber: s.filter((p) => p.error).length / s.length, eve });
  }

  const cell = "flex h-9 w-full items-center justify-center font-mono text-sm";
  const rows: { label: string; show: boolean; render: (p: Photon, i: number) => ReactNode; tone?: string }[] = [
    { label: "Alisa biti", show: stage >= 0, render: (p) => p.aBit },
    { label: "Alisa bazisi", show: stage >= 0, render: (p) => p.aBasis },
    { label: "Yuborilgan foton", show: stage >= 0, render: (p) => <Pol basis={p.aBasis} bit={p.aBit} /> },
    ...(eve
      ? [
          { label: "Eva bazisi", show: stage >= 1, render: (p: Photon) => <span className="text-[#ff8a8b]">{p.eBasis}</span>, tone: "eve" },
          {
            label: "Eva qayta yuborgan",
            show: stage >= 1,
            render: (p: Photon) => <Pol basis={p.pBasis} bit={p.pBit} color={p.eBasis === p.aBasis ? "#8fc3ff" : "#ff8a8b"} />,
            tone: "eve",
          },
        ]
      : []),
    { label: "Bob bazisi", show: stage >= 2, render: (p) => p.bBasis },
    { label: "Bob natijasi", show: stage >= 2, render: (p) => p.bBit },
    {
      label: "Bazislar mos?",
      show: stage >= 3,
      render: (p) => (p.sifted ? <span className="text-[#53c556]">✓</span> : <span className="text-ink-3">✗</span>),
    },
    {
      label: "Elangan kalit",
      show: stage >= 3,
      render: (p) =>
        p.sifted ? (
          <span className={stage >= 4 && p.error ? "rounded bg-crit/25 px-1.5 text-[#ff8a8b]" : "text-ink"}>{p.bBit}</span>
        ) : (
          <span className="text-ink-3/40">·</span>
        ),
    },
  ];

  return (
    <DemoCard
      title="BB84 protokoli simulyatori"
      subtitle="Bosqichlarni birma-bir oching. So'ng Evani yoqib, xuddi shu seansni qayta ko'ring: Eva noto'g'ri bazisni tanlagan joylarda Bob natijasi buziladi va xatolar paydo bo'ladi."
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Toggle
          checked={eve}
          onChange={(v) => {
            setEve(v);
            setStats(null);
          }}
          tone="red"
          label={
            <span className="inline-flex items-center gap-1.5">
              <IconEye size={15} /> Eva: ushlab qolib qayta yuborish
            </span>
          }
        />
        <Button size="sm" onClick={() => { setSeed(Math.floor(Math.random() * 1e9)); setStage(0); }}>
          <IconShuffle size={14} /> Yangi seans
        </Button>
        <div className="ml-auto flex items-center gap-3 text-xs text-ink-3">
          <span className="inline-flex items-center gap-1">
            <Pol basis="+" bit={0} size={18} /> 0 (+)
          </span>
          <span className="inline-flex items-center gap-1">
            <Pol basis="+" bit={1} size={18} /> 1 (+)
          </span>
          <span className="inline-flex items-center gap-1">
            <Pol basis="×" bit={0} size={18} /> 0 (×)
          </span>
          <span className="inline-flex items-center gap-1">
            <Pol basis="×" bit={1} size={18} /> 1 (×)
          </span>
        </div>
      </div>

      {/* kanal animatsiyasi */}
      <div className="relative mb-4 h-16 overflow-hidden rounded-xl border border-line bg-bg-2">
        <div className="absolute inset-y-0 left-3 flex items-center text-xs font-semibold text-ink">Alisa</div>
        <div className="absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-ink">Bob</div>
        <div className="absolute top-1/2 right-14 left-14 h-px bg-line-2" />
        {eve && (
          <div className="absolute top-1 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-crit/40 bg-crit/15 px-2 py-0.5 text-[0.7rem] text-[#ff8a8b]">
            <IconEye size={12} /> Eva
          </div>
        )}
        {stage === 1 &&
          ph.map((p, i) => (
            <motion.div
              key={`${seed}-${eve}-${i}`}
              className="absolute top-1/2 -mt-[11px]"
              initial={{ left: "8%", opacity: 0 }}
              animate={{ left: ["8%", "88%"], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.6, delay: i * 0.18, ease: "linear" }}
            >
              <Pol basis={p.aBasis} bit={p.aBit} />
            </motion.div>
          ))}
      </div>

      <div className="scrollbar-thin overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[720px] border-collapse">
          <tbody>
            <tr className="border-b border-line bg-surface-2">
              <th className="w-36 px-3 py-1.5 text-left text-xs font-medium text-ink-3">Foton №</th>
              {ph.map((_, i) => (
                <th key={i} className="px-0.5 py-1.5 text-center font-mono text-[0.7rem] font-normal text-ink-3">
                  {i + 1}
                </th>
              ))}
            </tr>
            {rows.map((r) => (
              <tr key={r.label} className={`border-b border-line last:border-0 ${r.tone === "eve" ? "bg-crit/[0.04]" : ""}`}>
                <th className="px-3 text-left text-xs font-medium whitespace-nowrap text-ink-2">{r.label}</th>
                {ph.map((p, i) => (
                  <td key={i} className={`px-0.5 ${stage >= 3 && !p.sifted ? "opacity-40" : ""}`}>
                    <AnimatePresence>
                      {r.show && (
                        <motion.div
                          className={cell}
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.03 }}
                        >
                          {r.render(p, i)}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence mode="wait">
        <motion.p key={stage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 min-h-[2.8rem] text-sm leading-relaxed text-ink-2">
          <span className="mr-2 font-mono text-[#8fc3ff]">{stage + 1}/5</span>
          {STAGES[stage]}
        </motion.p>
      </AnimatePresence>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button size="sm" variant="primary" onClick={() => setStage((s) => Math.min(4, s + 1))} disabled={stage >= 4}>
          Keyingi bosqich <IconArrowRight size={14} />
        </Button>
        <Button size="sm" onClick={() => setStage(4)} disabled={stage >= 4}>
          Hammasini ko&apos;rsatish
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setStage(0)}>
          <IconReset size={14} /> Boshidan
        </Button>
      </div>

      {stage >= 4 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-line bg-bg-2 p-3">
            <div className="text-xs text-ink-3">Elangan bitlar</div>
            <div className="tabular mt-0.5 text-xl font-semibold text-ink">
              {sifted.length} / {N}
            </div>
            <div className="text-xs text-ink-3">o&apos;rtacha yarmi qoladi</div>
          </div>
          <div className={`rounded-xl border p-3 ${qber > 0.11 ? "border-crit/40 bg-crit/[0.07]" : "border-good/40 bg-good/[0.07]"}`}>
            <div className="text-xs text-ink-3">QBER (shu seansda)</div>
            <div className="tabular mt-0.5 text-xl font-semibold text-ink">{fmt(qber * 100, 1)}%</div>
            <div className="text-xs text-ink-3">
              {errors} ta xato · {qber > 0.11 ? "kalit tashlanadi" : "kanal ishonchli"}
            </div>
          </div>
          <div className="rounded-xl border border-line bg-bg-2 p-3">
            <Button size="sm" onClick={runStats}>
              20 000 foton bilan o&apos;lchash
            </Button>
            {stats && (
              <div className="mt-2 text-sm text-ink-2">
                QBER = <span className="font-mono font-semibold text-ink">{fmt(stats.qber * 100, 2)}%</span>{" "}
                <span className="text-ink-3">({stats.eve ? "nazariy 25%" : "nazariy 0%"})</span>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </DemoCard>
  );
}
