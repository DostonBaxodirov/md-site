"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Segmented } from "@/components/ui/Controls";
import { IconAlert, IconCheck, IconX } from "@/components/ui/Icons";

type Row = {
  prim: string;
  kind: "asym" | "sym";
  basis: string;
  classical: string;
  attack: string;
  cost: string;
  fix: string;
  level: "broken" | "weakened" | "minor";
  explain: string;
};

const ROWS: Row[] = [
  {
    prim: "RSA-2048 / 3072",
    kind: "asym",
    basis: "IFP",
    classical: "112 / 128",
    attack: "Shor",
    cost: "Polinom: 4098 / 6146 mantiqiy kubit",
    fix: "ML-KEM, ML-DSA ga o'tish",
    level: "broken",
    explain: "Faktorlash davr topishga keltiriladi; kalitni uzaytirish yordam bermaydi, chunki Shor murakkabligi kalit uzunligiga polinom bog'liq.",
  },
  {
    prim: "DH-2048 / 3072",
    kind: "asym",
    basis: "DLP",
    classical: "112 / 128",
    attack: "Shor",
    cost: "Polinom",
    fix: "Gibrid yoki postkvant KEM",
    level: "broken",
    explain: "Diskret logarifm ham Abel guruhidagi HSP; Shor uni ikki o'lchovli QFT bilan yechadi. O'z DSt 1092:2009 ham shu sinfga kiradi.",
  },
  {
    prim: "ECDH / ECDSA (P-256)",
    kind: "asym",
    basis: "ECDLP",
    classical: "128",
    attack: "Shor (2D QFT)",
    cost: "Polinom: 2330 mantiqiy kubit",
    fix: "X25519MLKEM768 gibridi",
    level: "broken",
    explain: "Eng kam kubit talab qiladi — RSA dan oldinroq zaiflashadi. TLS 1.3 dagi X25519 kalit almashinuvi bevosita xavf ostida.",
  },
  {
    prim: "AES-128 / AES-256",
    kind: "sym",
    basis: "Kalitni qidirish",
    classical: "128 / 256",
    attack: "Grover",
    cost: "Nazariy 2⁶⁴ / 2¹²⁸ iteratsiya; MAXDEPTH bilan ancha yuqori",
    fix: "AES-256 afzal",
    level: "weakened",
    explain: "Kvadratik tezlanish xavfsizlikni nazariy jihatdan ikki barobar qisqartiradi, lekin ketma-ketlik cheklovi tufayli amalda AES-128 ham NIST 1-kategoriya etaloni bo'lib qoladi.",
  },
  {
    prim: "SHA-256 / SHA-384",
    kind: "sym",
    basis: "Kolliziya",
    classical: "128 / 192",
    attack: "BHT",
    cost: "~2⁸⁵ / ~2¹²⁸ (xotira talabi katta)",
    fix: "O'zgarishsiz yoki SHA-384",
    level: "minor",
    explain: "Brassard–Høyer–Tapp algoritmi kolliziya qidirishni 2ⁿ/² dan 2ⁿ/³ ga tushiradi, lekin juda katta kvant xotira talab qiladi.",
  },
];

const LEVEL = {
  broken: { label: "Butunlay sindiriladi", cls: "border-crit/40 bg-crit/10 text-[#ff8a8b]", Icon: IconX },
  weakened: { label: "Zaiflashadi", cls: "border-warn/40 bg-warn/10 text-warn", Icon: IconAlert },
  minor: { label: "Kam ta'sir", cls: "border-good/40 bg-good/10 text-[#53c556]", Icon: IconCheck },
};

export function ImpactTable() {
  const [filter, setFilter] = useState<"all" | "asym" | "sym">("all");
  const [open, setOpen] = useState<string | null>("RSA-2048 / 3072");
  const rows = ROWS.filter((r) => filter === "all" || r.kind === filter);
  return (
    <figure className="my-8">
      <figcaption className="mb-3 text-sm font-medium text-ink">
        1.1-jadval. Shor va Grover algoritmlarining asosiy kriptografik primitivlarga ta&apos;siri
      </figcaption>
      <div className="mb-3">
        <Segmented
          size="sm"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "Barchasi" },
            { value: "asym", label: "Asimmetrik" },
            { value: "sym", label: "Simmetrik" },
          ]}
        />
      </div>
      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        {rows.map((r) => {
          const L = LEVEL[r.level];
          const isOpen = open === r.prim;
          return (
            <div key={r.prim} className="border-b border-line last:border-0">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : r.prim)}
                aria-expanded={isOpen}
                className="grid w-full grid-cols-[1fr_auto] items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-surface-2 md:grid-cols-[1.3fr_0.8fr_0.9fr_1.6fr_auto]"
              >
                <span className="font-medium text-ink">{r.prim}</span>
                <span className="hidden text-sm text-ink-2 md:block">
                  {r.basis} · <span className="text-ink-3">{r.classical} bit</span>
                </span>
                <span className="hidden font-mono text-sm text-ink-2 md:block">{r.attack}</span>
                <span className="hidden text-sm text-ink-2 md:block">{r.cost}</span>
                <span className={`inline-flex items-center gap-1 justify-self-end rounded-full border px-2.5 py-0.5 text-xs font-medium ${L.cls}`}>
                  <L.Icon size={12} /> {L.label}
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="grid gap-3 bg-bg-2/60 px-4 py-3 text-sm md:grid-cols-[2fr_1fr]">
                      <p className="leading-relaxed text-ink-2">
                        <span className="md:hidden">
                          {r.basis}, {r.classical} bit · {r.attack} · {r.cost}.{" "}
                        </span>
                        {r.explain}
                      </p>
                      <div className="rounded-lg border border-s3/30 bg-s3/[0.07] px-3 py-2 text-ink-2">
                        <div className="text-xs text-ink-3">Chora</div>
                        <div className="font-medium text-ink">{r.fix}</div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-ink-3">Qatorni bosib, izoh va tavsiya etilgan chorani ko&apos;ring.</p>
    </figure>
  );
}
