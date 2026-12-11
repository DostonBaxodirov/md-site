"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { useMeasure } from "@/components/charts/useMeasure";
import { Cite, DemoCard } from "@/components/ui/Blocks";
import { Button } from "@/components/ui/Controls";
import { IconArrowLeft, IconArrowRight, IconPause, IconPlay, IconX } from "@/components/ui/Icons";

type Kind = "process" | "standard" | "broken" | "future";

type Ev = {
  t: number;
  date: string;
  title: string;
  kind: Kind;
  refs: number[];
  stats?: { label: string; value: string }[];
  body: ReactNode;
};

/** 1.1-rasmdagi voqealar (+ Rainbow sindirilishi, matndan). t — yilning ulushi bilan. */
const EVENTS: Ev[] = [
  {
    t: 2016.96,
    date: "2016-yil dekabr",
    title: "Tanlov e'lon qilindi",
    kind: "process",
    refs: [7],
    body: (
      <>
        NIST postkvant algoritmlarni standartlashtirish tanlovini ochdi. Maqsad <strong>bitta g'olib emas</strong>, balki turli matematik
        oilalarga mansub KEM va imzo algoritmlari <strong>portfeli</strong>: bitta oila sindirilsa, boshqasi zaxira bo'lib qoladi.
      </>
    ),
  },
  {
    t: 2017.9,
    date: "2017-yil noyabr",
    title: "82 taklif, 69 qabul",
    kind: "process",
    refs: [22],
    stats: [
      { label: "Takliflar", value: "82" },
      { label: "Qabul qilindi", value: "69" },
      { label: "PKE/KEM", value: "49" },
      { label: "Imzo", value: "20" },
    ],
    body: (
      <>
        1-bosqich boshlandi. Nomzodlar panjarali, kodli, ko'p o'zgaruvchili, xeshga asoslangan va izogeniyali oilalarni qamradi.
      </>
    ),
  },
  {
    t: 2019.08,
    date: "2019-yil yanvar",
    title: "2-bosqich: 26 nomzod",
    kind: "process",
    refs: [22],
    stats: [
      { label: "KEM", value: "17" },
      { label: "Imzo", value: "9" },
    ],
    body: <>26 ta nomzod qoldi. Endi unumdorlik va yon kanal hujumlariga chidamlilik qiyoslandi.</>,
  },
  {
    t: 2020.55,
    date: "2020-yil iyul",
    title: "3-bosqich: 7 + 8",
    kind: "process",
    refs: [23],
    stats: [
      { label: "Finalistlar", value: "7" },
      { label: "Muqobil nomzodlar", value: "8" },
    ],
    body: (
      <>
        Finalist KEMlar: <strong>Kyber, NTRU, SABER, Classic McEliece</strong>. Finalist imzolar: <strong>Dilithium, Falcon, Rainbow</strong>.
        Yana 8 ta muqobil nomzod keyinroq ko'rib chiqish uchun qoldirildi.
      </>
    ),
  },
  {
    t: 2022.15,
    date: "2022-yil",
    title: "Rainbow sindirildi",
    kind: "broken",
    refs: [53],
    stats: [{ label: "Hujum vaqti", value: "≈ 53 soat, noutbuk" }],
    body: (
      <>
        Beullens finalist imzo sxemasi Rainbow ning kalitini oddiy noutbukda taxminan 53 soatda tikladi. Ko'p o'zgaruvchili (MQ) oilaning
        tuzoq tuzilmasi zaif nuqta bo'lib chiqdi.
      </>
    ),
  },
  {
    t: 2022.51,
    date: "2022-yil iyul",
    title: "Kyber tanlandi",
    kind: "standard",
    refs: [24],
    body: (
      <>
        3-bosqich yakunlandi: <strong>CRYSTALS-Kyber</strong> asosiy KEM sifatida tanlandi. 4-bosqichga to'rtta KEM o'tdi: BIKE, Classic
        McEliece, HQC va SIKE.
      </>
    ),
  },
  {
    t: 2022.6,
    date: "2022-yil iyul–avgust",
    title: "SIKE sindirildi",
    kind: "broken",
    refs: [49],
    stats: [{ label: "Hujum vaqti", value: "≈ 1 soat, bitta yadro" }],
    body: (
      <>
        Castryck va Decru izogeniyaga asoslangan SIKE ni (SIKEp434) bitta protsessor yadrosida taxminan bir soatda sindirdi. SIKE
        4-bosqichdan chiqarildi.
      </>
    ),
  },
  {
    t: 2024.62,
    date: "2024-yil 13-avgust",
    title: "FIPS 203 / 204 / 205",
    kind: "standard",
    refs: [14],
    stats: [
      { label: "FIPS 203", value: "ML-KEM" },
      { label: "FIPS 204", value: "ML-DSA" },
      { label: "FIPS 205", value: "SLH-DSA" },
    ],
    body: (
      <>
        Birinchi uchta postkvant standart e'lon qilindi. Kalit almashinuvi uchun <strong>ML-KEM</strong> (Kyber asosida) — shu
        dissertatsiyaning asosiy obyekti.
      </>
    ),
  },
  {
    t: 2025.19,
    date: "2025-yil mart",
    title: "HQC tanlandi",
    kind: "standard",
    refs: [25],
    body: (
      <>
        4-bosqich yakunlandi: kodlarga asoslangan <strong>HQC</strong> zaxira KEM sifatida tanlandi. Matematik asosi panjaralardan farq
        qilgani uchun u ML-KEM ga xavfsizlik "sug'urtasi" bo'ladi.
      </>
    ),
  },
  {
    t: 2025.7,
    date: "2025-yil sentabr",
    title: "SP 800-227",
    kind: "standard",
    refs: [27],
    body: <>NIST KEMlardan xavfsiz foydalanish bo'yicha tavsiyalarni (SP 800-227) chiqardi.</>,
  },
  {
    t: 2026.79,
    date: "2026-yil oktabr",
    title: "NIST IR 8547",
    kind: "standard",
    refs: [26],
    stats: [
      { label: "Eskirgan (deprecated)", value: "2030" },
      { label: "Taqiqlangan (disallowed)", value: "2035" },
    ],
    body: <>Klassik (kvantga zaif) algoritmlardan voz kechishning aniq muddatlari belgilandi.</>,
  },
  {
    t: 2027.5,
    date: "2027-yil (kutilmoqda)",
    title: "FIPS 207 (HQC)",
    kind: "future",
    refs: [25],
    body: <>HQC FIPS 207 sifatida standartlashtirilmoqda; yakuniy variant 2027-yilda kutilmoqda.</>,
  },
];

const KIND: Record<Kind, { label: string; color: string }> = {
  process: { label: "Tanlov bosqichi", color: "var(--color-s1)" },
  standard: { label: "Qaror / standart", color: "var(--color-s3)" },
  broken: { label: "Nomzod sindirildi", color: "var(--color-crit)" },
  future: { label: "Kutilmoqda", color: "var(--color-ink-3)" },
};

const Y0 = 2016;
const Y1 = 2028;

export function NistTimeline() {
  const [ref, width] = useMeasure<HTMLDivElement>();
  const [sel, setSel] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      const next = Math.min(sel + 1, EVENTS.length - 1);
      setSel(next);
      if (next >= EVENTS.length - 1) setPlaying(false);
    }, 2600);
    return () => window.clearTimeout(id);
  }, [playing, sel]);

  const padL = 18;
  const padR = 18;
  const iw = Math.max(200, width - padL - padR);
  const x = (t: number) => padL + ((t - Y0) / (Y1 - Y0)) * iw;
  const axisY = 64;
  const H = 104;
  const ev = EVENTS[sel];
  const narrow = width < 560;

  function go(i: number) {
    setPlaying(false);
    setSel(Math.max(0, Math.min(EVENTS.length - 1, i)));
  }

  return (
    <DemoCard
      title="NIST PQC jarayoni: 2016 → 2027"
      subtitle="Nuqtani bosing yoki ▶ bilan jarayonni boshidan kuzating. Strelka tugmalari ham ishlaydi."
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            if (!playing && sel >= EVENTS.length - 1) setSel(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? <IconPause size={14} /> : <IconPlay size={14} />} {playing ? "To'xtatish" : "Jarayonni ko'rsatish"}
        </Button>
        <Button size="sm" onClick={() => go(sel - 1)} disabled={sel === 0} aria-label="Oldingi voqea">
          <IconArrowLeft size={14} />
        </Button>
        <Button size="sm" onClick={() => go(sel + 1)} disabled={sel === EVENTS.length - 1} aria-label="Keyingi voqea">
          <IconArrowRight size={14} />
        </Button>
        <span className="ml-auto font-mono text-xs text-ink-3">
          {sel + 1} / {EVENTS.length}
        </span>
      </div>

      <div
        ref={ref}
        tabIndex={0}
        role="listbox"
        aria-label="NIST jarayoni voqealari"
        aria-activedescendant={`nist-ev-${sel}`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            go(sel + 1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            go(sel - 1);
          }
        }}
        className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-s1/60"
      >
        <svg width={width} height={H} className="block overflow-visible">
          {/* yillar */}
          {Array.from({ length: Y1 - Y0 + 1 }, (_, i) => Y0 + i).map((y) => (
            <g key={y}>
              <line x1={x(y)} x2={x(y)} y1={axisY - 4} y2={axisY + 4} stroke="var(--color-axis)" />
              {(!narrow || y % 2 === 0) && (
                <text x={x(y)} y={axisY + 22} textAnchor="middle" className="fill-ink-3 font-mono text-[10.5px]">
                  {y}
                </text>
              )}
            </g>
          ))}
          <line x1={x(Y0)} x2={x(Y1)} y1={axisY} y2={axisY} stroke="var(--color-axis)" strokeWidth={2} />
          {/* o'tilgan yo'l */}
          <motion.line
            x1={x(Y0)}
            y1={axisY}
            y2={axisY}
            stroke="var(--color-s1)"
            strokeWidth={3}
            strokeLinecap="round"
            initial={false}
            animate={{ x2: x(Math.min(ev.t, 2026.95)) }}
            transition={{ duration: reduce ? 0 : 0.6, ease: "easeInOut" }}
          />
          <line x1={x(2026.95)} x2={x(Y1)} y1={axisY} y2={axisY} stroke="var(--color-ink-3)" strokeWidth={2} strokeDasharray="4 4" />
          {/* tanlangan voqea sarlavhasi */}
          <AnimatePresence mode="wait">
            <motion.g
              key={sel}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: reduce ? 0 : 0.25 }}
            >
              <line x1={x(ev.t)} x2={x(ev.t)} y1={22} y2={axisY - 9} stroke={KIND[ev.kind].color} strokeWidth={1.5} />
              <text
                x={Math.min(Math.max(x(ev.t), padL + 60), padL + iw - 60)}
                y={14}
                textAnchor="middle"
                className="fill-ink text-[12.5px] font-semibold"
              >
                {ev.title}
              </text>
            </motion.g>
          </AnimatePresence>
          {/* nuqtalar */}
          {EVENTS.map((e, i) => {
            const active = i === sel;
            const c = KIND[e.kind].color;
            const future = e.kind === "future";
            return (
              <g
                key={i}
                id={`nist-ev-${i}`}
                role="option"
                aria-selected={active}
                aria-label={`${e.date}: ${e.title}`}
                onClick={() => go(i)}
                className="cursor-pointer"
              >
                <circle cx={x(e.t)} cy={axisY} r={14} fill="transparent" />
                {active && (
                  <motion.circle
                    cx={x(e.t)}
                    cy={axisY}
                    r={11}
                    fill="none"
                    stroke={c}
                    strokeWidth={1.5}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 0.8, scale: 1 }}
                    style={{ transformOrigin: `${x(e.t)}px ${axisY}px` }}
                  />
                )}
                <circle
                  cx={x(e.t)}
                  cy={axisY}
                  r={active ? 6.5 : 5}
                  fill={future ? "var(--color-surface)" : c}
                  stroke={future ? c : "var(--color-surface)"}
                  strokeWidth={2}
                  strokeDasharray={future ? "2 2" : undefined}
                />
                {e.kind === "broken" && (
                  <path
                    d={`M${x(e.t) - 2.5} ${axisY - 2.5} l5 5 M${x(e.t) + 2.5} ${axisY - 2.5} l-5 5`}
                    stroke="white"
                    strokeWidth={1.4}
                    strokeLinecap="round"
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-1 mb-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink-2">
        {(Object.keys(KIND) as Kind[]).map((k) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={
                k === "future"
                  ? { border: `1.5px dashed ${KIND[k].color}` }
                  : { background: KIND[k].color }
              }
            />
            {KIND[k].label}
          </span>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={sel}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: reduce ? 0 : 0.25 }}
          className="rounded-xl border border-line bg-bg-2 p-4"
          style={{ borderLeft: `3px solid ${KIND[ev.kind].color}` }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-ink-3">{ev.date}</span>
            <span className="text-xs text-ink-3">·</span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-2">
              {ev.kind === "broken" && <IconX size={12} className="text-crit" />}
              {KIND[ev.kind].label}
            </span>
          </div>
          <div className="mt-1 text-lg font-semibold text-ink">{ev.title}</div>
          <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-2 [&_strong]:text-ink">
            {ev.body} <Cite n={ev.refs} />
          </p>
          {ev.stats && (
            <div className="mt-3 flex flex-wrap gap-2">
              {ev.stats.map((s) => (
                <div key={s.label} className="rounded-lg border border-line bg-surface px-3 py-1.5">
                  <div className="text-[0.7rem] text-ink-3">{s.label}</div>
                  <div className="font-mono text-sm font-semibold text-ink">{s.value}</div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </DemoCard>
  );
}
