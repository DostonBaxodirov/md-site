"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { DemoCard } from "@/components/ui/Blocks";
import { Button, Segmented } from "@/components/ui/Controls";
import { IconCheck, IconPause, IconPlay, IconX } from "@/components/ui/Icons";

type Family = "lat" | "code" | "iso" | "mq" | "hash";
type Kind = "kem" | "sig";

type Cand = {
  name: string;
  kind: Kind;
  fam: Family;
  /** 3-bosqichdagi maqomi */
  r3?: "F" | "M";
  /** 2022-yildagi qaror */
  y22?: "std" | "r4" | "broken";
  /** 2025-yildagi holat */
  y25?: "std" | "out" | "broken";
  std?: string;
  note?: string;
};

/** 2-bosqichning 26 nomzodi va ularning keyingi taqdiri (NIST holat hisobotlari [22–25]). */
const CANDS: Cand[] = [
  { name: "Kyber", kind: "kem", fam: "lat", r3: "F", y22: "std", y25: "std", std: "FIPS 203 · ML-KEM" },
  { name: "NTRU", kind: "kem", fam: "lat", r3: "F" },
  { name: "SABER", kind: "kem", fam: "lat", r3: "F" },
  { name: "FrodoKEM", kind: "kem", fam: "lat", r3: "M" },
  { name: "NTRU Prime", kind: "kem", fam: "lat", r3: "M" },
  { name: "NewHope", kind: "kem", fam: "lat" },
  { name: "LAC", kind: "kem", fam: "lat" },
  { name: "Round5", kind: "kem", fam: "lat" },
  { name: "Three Bears", kind: "kem", fam: "lat" },
  { name: "Dilithium", kind: "sig", fam: "lat", r3: "F", y22: "std", y25: "std", std: "FIPS 204 · ML-DSA" },
  { name: "Falcon", kind: "sig", fam: "lat", r3: "F", y22: "std", y25: "std", std: "FN-DSA (tayyorlanmoqda)" },
  { name: "qTESLA", kind: "sig", fam: "lat" },
  { name: "Classic McEliece", kind: "kem", fam: "code", r3: "F", y22: "r4", y25: "out" },
  { name: "HQC", kind: "kem", fam: "code", r3: "M", y22: "r4", y25: "std", std: "FIPS 207 (2027)" },
  { name: "BIKE", kind: "kem", fam: "code", r3: "M", y22: "r4", y25: "out" },
  { name: "NTS-KEM", kind: "kem", fam: "code", note: "Classic McEliece bilan birlashdi" },
  { name: "LEDAcrypt", kind: "kem", fam: "code" },
  { name: "ROLLO", kind: "kem", fam: "code" },
  { name: "RQC", kind: "kem", fam: "code" },
  { name: "SIKE", kind: "kem", fam: "iso", r3: "M", y22: "broken", y25: "broken", note: "Castryck–Decru, 2022" },
  { name: "Rainbow", kind: "sig", fam: "mq", r3: "F", y22: "broken", y25: "broken", note: "Beullens, 2022" },
  { name: "GeMSS", kind: "sig", fam: "mq", r3: "M" },
  { name: "LUOV", kind: "sig", fam: "mq" },
  { name: "MQDSS", kind: "sig", fam: "mq" },
  { name: "SPHINCS+", kind: "sig", fam: "hash", r3: "M", y22: "std", y25: "std", std: "FIPS 205 · SLH-DSA" },
  { name: "Picnic", kind: "sig", fam: "hash", r3: "M" },
];

const FAMS: { id: Family; label: string }[] = [
  { id: "lat", label: "Panjarali" },
  { id: "code", label: "Kodli" },
  { id: "iso", label: "Izogeniyali" },
  { id: "mq", label: "Ko'p o'zgaruvchili" },
  { id: "hash", label: "Xesh / simmetrik" },
];

const STAGES = [
  { label: "1-bosqich", year: "2017", kem: 49, sig: 20, text: "82 ta taklifdan 69 tasi qabul qilindi. Pastda ko'rsatilgan 26 tadan tashqari yana 43 ta nomzod bor edi." },
  { label: "2-bosqich", year: "2019", kem: 17, sig: 9, text: "26 nomzod qoldi. Endi unumdorlik va yon kanal xavfsizligi qiyoslanadi." },
  { label: "3-bosqich", year: "2020", kem: 9, sig: 6, text: "7 finalist (F) va 8 muqobil nomzod (M). Bu bosqichda Rainbow sindirildi." },
  { label: "Tanlov", year: "2022", kem: 5, sig: 3, text: "Kyber asosiy KEM bo'ldi; 4-bosqichga to'rtta KEM o'tdi. Ko'p o'tmay SIKE sindirildi." },
  { label: "4-bosqich yakuni", year: "2025", kem: 2, sig: 3, text: "HQC zaxira KEM sifatida tanlandi. Natija: panjarali ML-KEM + kodli HQC." },
] as const;

type Status = "active" | "F" | "M" | "r4" | "std" | "broken" | "out";

function statusAt(c: Cand, stage: number): Status {
  if (stage <= 1) return "active";
  if (stage === 2) return c.r3 ?? "out";
  if (stage === 3) {
    if (c.y22) return c.y22;
    return "out";
  }
  return c.y25 ?? "out";
}

const KIND_COLOR: Record<Kind, string> = { kem: "var(--color-s1)", sig: "var(--color-s3)" };

export function CandidateFunnel() {
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      const next = Math.min(stage + 1, STAGES.length - 1);
      setStage(next);
      if (next >= STAGES.length - 1) setPlaying(false);
    }, 2200);
    return () => window.clearTimeout(id);
  }, [playing, stage]);

  const S = STAGES[stage];
  const maxN = 69;

  return (
    <DemoCard
      title="Nomzodlar voronkasi: 69 → 26 → 15 → 1 + 1"
      subtitle="Bosqichni tanlang: kim qoldi, kim chiqib ketdi, kim sindirildi va kim standart bo'ldi. Rang — algoritm turi (KEM yoki imzo)."
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Segmented
          size="sm"
          value={stage}
          onChange={(v) => {
            setPlaying(false);
            setStage(v);
          }}
          options={STAGES.map((s, i) => ({ value: i, label: `${s.label} · ${s.year}` }))}
        />
        <Button
          size="sm"
          variant="primary"
          onClick={() => {
            if (!playing && stage >= STAGES.length - 1) setStage(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? <IconPause size={14} /> : <IconPlay size={14} />} {playing ? "To'xtatish" : "Avtomatik"}
        </Button>
      </div>

      {/* Sonlar */}
      <div className="grid gap-4 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <div className="rounded-xl border border-line bg-bg-2 p-4">
          <div className="text-xs text-ink-3">
            {S.label} · {S.year}
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <motion.span key={stage} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-semibold text-ink">
              {S.kem + S.sig}
            </motion.span>
            <span className="text-sm text-ink-2">{stage >= 3 ? "algoritm" : "nomzod"}</span>
          </div>
          <div className="mt-3 space-y-2">
            {(["kem", "sig"] as const).map((k) => {
              const n = k === "kem" ? S.kem : S.sig;
              return (
                <div key={k}>
                  <div className="mb-1 flex justify-between text-xs text-ink-2">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: KIND_COLOR[k] }} />
                      {k === "kem" ? "KEM" : "Imzo"}
                    </span>
                    <span className="font-mono text-ink">{n}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-surface-3">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: KIND_COLOR[k] }}
                      initial={false}
                      animate={{ width: `${(n / maxN) * 100}%` }}
                      transition={{ duration: reduce ? 0 : 0.5 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-3">{S.text}</p>
          {stage >= 3 && (
            <p className="mt-2 text-[0.7rem] leading-relaxed text-ink-3">
              {stage === 3 ? "KEM soni: Kyber + 4-bosqichdagi 4 ta nomzod." : "KEM: ML-KEM va HQC. Imzo: ML-DSA, SLH-DSA, FN-DSA."}
            </p>
          )}
        </div>

        {/* Nomzodlar */}
        <div className="min-w-0 space-y-2.5">
          {FAMS.map((f) => (
            <div key={f.id} className="flex flex-wrap items-start gap-x-3 gap-y-1.5">
              <div className="w-full pt-1 text-xs font-medium text-ink-3 sm:w-28 sm:shrink-0">{f.label}</div>
              <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
                {CANDS.filter((c) => c.fam === f.id).map((c) => (
                  <Chip key={c.name} c={c} st={statusAt(c, stage)} reduce={!!reduce} />
                ))}
              </div>
            </div>
          ))}
          {stage === 0 && (
            <div className="rounded-lg border border-dashed border-line-2 px-3 py-2 text-xs text-ink-3">
              + yana 32 ta KEM va 11 ta imzo nomzodi — ular 2-bosqichga o'tmadi.
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line pt-3 text-xs text-ink-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="rounded border border-line-2 px-1 font-mono text-[0.65rem]">F</span> finalist
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="rounded border border-line-2 px-1 font-mono text-[0.65rem]">M</span> muqobil
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="rounded border border-line-2 px-1 font-mono text-[0.65rem]">4</span> 4-bosqich
        </span>
        <span className="inline-flex items-center gap-1.5">
          <IconCheck size={13} className="text-good" /> standart
        </span>
        <span className="inline-flex items-center gap-1.5">
          <IconX size={13} className="text-crit" /> sindirildi
        </span>
        <span className="inline-flex items-center gap-1.5 text-ink-3 line-through">chiqib ketdi</span>
      </div>
    </DemoCard>
  );
}

function Chip({ c, st, reduce }: { c: Cand; st: Status; reduce: boolean }) {
  const color = KIND_COLOR[c.kind];
  const out = st === "out";
  const broken = st === "broken";
  const std = st === "std";
  const tag = st === "F" ? "F" : st === "M" ? "M" : st === "r4" ? "4" : null;
  const title = [c.name, c.kind === "kem" ? "KEM" : "imzo", std ? c.std : broken ? `sindirildi (${c.note})` : out ? "chiqib ketdi" : c.note]
    .filter(Boolean)
    .join(" · ");
  return (
    <motion.span
      layout={!reduce}
      title={title}
      animate={{ opacity: out ? 0.38 : 1 }}
      transition={{ duration: reduce ? 0 : 0.35 }}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-medium ${
        broken
          ? "border-crit/50 bg-crit/10 text-[#ff8a8b]"
          : std
            ? "border-good/50 bg-good/10 text-ink"
            : out
              ? "border-line bg-transparent text-ink-3 line-through"
              : "border-line-2 bg-surface-2 text-ink"
      }`}
    >
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: out ? "var(--color-ink-3)" : color }} />
      {c.name}
      {tag && <span className="rounded border border-line-2 px-1 font-mono text-[0.62rem] text-ink-2">{tag}</span>}
      {std && (
        <>
          <IconCheck size={12} className="text-good" />
          <span className="font-normal text-ink-2">{c.std}</span>
        </>
      )}
      {broken && <IconX size={12} className="text-crit" />}
    </motion.span>
  );
}
