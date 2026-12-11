"use client";

import { useMemo, useState } from "react";
import { DemoCard } from "@/components/ui/Blocks";
import { Button, Slider } from "@/components/ui/Controls";
import { IconReset, IconShuffle } from "@/components/ui/Icons";
import { mulberry32 } from "@/lib/math";

/* O'quv HQC: R = F₂[X]/(Xⁿ − 1), n = 263; RMRS o'rniga 31 marta takrorlash kodi (8 bit × 31 = 248 ≤ n). */
const N = 263;
const REP = 31;
const K = 8;

type Bits = Uint8Array;

function sparse(w: number, rnd: () => number) {
  const s = new Set<number>();
  while (s.size < w) s.add(Math.floor(rnd() * N));
  return [...s];
}
function dense(rnd: () => number): Bits {
  return Uint8Array.from({ length: N }, () => (rnd() < 0.5 ? 1 : 0));
}
function fromSparse(pos: number[]): Bits {
  const b = new Uint8Array(N);
  for (const p of pos) b[p] ^= 1;
  return b;
}
/** a(X)·xᵖ yig'indisi: zich a ni siyrak ko'phadga ko'paytirish (siklik siljishlar XOR). */
function mulSparse(a: Bits, pos: number[]): Bits {
  const out = new Uint8Array(N);
  for (const p of pos) for (let i = 0; i < N; i++) out[(i + p) % N] ^= a[i];
  return out;
}
const xor = (...vs: Bits[]) => {
  const out = new Uint8Array(N);
  for (const v of vs) for (let i = 0; i < N; i++) out[i] ^= v[i];
  return out;
};
const weight = (b: Bits) => b.reduce((s, x) => s + x, 0);

function hqcRun(msg: number, w: number, we: number, seed: number) {
  const rnd = mulberry32(seed);
  // KeyGen: h — zich, x, y — siyrak (vazni w); s = x + h·y
  const h = dense(rnd);
  const x = sparse(w, rnd);
  const y = sparse(w, rnd);
  const s = xor(fromSparse(x), mulSparse(h, y));
  // Encrypt: r₁, r₂ (vazni w_r = w), e (vazni w_e); u = r₁ + h·r₂, v = mG + s·r₂ + e
  const r1 = sparse(w, rnd);
  const r2 = sparse(w, rnd);
  const e = sparse(we, rnd);
  const mG = new Uint8Array(N);
  for (let b = 0; b < K; b++) for (let j = 0; j < REP; j++) mG[b * REP + j] = (msg >> (K - 1 - b)) & 1;
  const u = xor(fromSparse(r1), mulSparse(h, r2));
  const v = xor(mG, mulSparse(s, r2), fromSparse(e));
  // Decrypt: v − u·y = mG + (x·r₂ − r₁·y + e)
  const dec = xor(v, mulSparse(u, y));
  const noise = xor(dec, mG);
  const blocks = Array.from({ length: K }, (_, b) => {
    let ones = 0;
    let errs = 0;
    for (let j = 0; j < REP; j++) {
      ones += dec[b * REP + j];
      errs += noise[b * REP + j];
    }
    return { bit: ones > REP / 2 ? 1 : 0, errs, truth: (msg >> (K - 1 - b)) & 1 };
  });
  const out = blocks.reduce((acc, bl) => (acc << 1) | bl.bit, 0);
  return { dec, noise, blocks, out, noiseW: weight(noise.slice(0, K * REP)), bound: 2 * w * w + we };
}

export function HqcToyDemo() {
  const [ch, setCh] = useState("Q");
  const [w, setW] = useState(3);
  const [we, setWe] = useState(4);
  const [seed, setSeed] = useState(17);
  const msg = (ch.charCodeAt(0) || 0) & 0xff;
  const res = useMemo(() => hqcRun(msg, w, we, seed), [msg, w, we, seed]);
  const ok = res.out === msg;

  return (
    <DemoCard
      title="HQC g'oyasi: tuzoqsiz shovqin va ochiq dekoder"
      subtitle="Xabar (1 bayt) ochiq kod bilan kodlanadi, kalit esa faqat shovqinni “kichik” qilish uchun kerak. Deshifrlashda v − u·y = mG + kichik shovqin qoladi va uni hammaga ma'lum dekoder tozalaydi."
    >
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block text-sm text-ink-2">
          Xabar (1 belgi, ASCII)
          <input
            value={ch}
            maxLength={1}
            onChange={(e) => setCh(e.target.value.slice(-1) || "Q")}
            className="mt-1.5 w-full rounded-xl border border-line-2 bg-bg-2 px-3 py-2 font-mono text-sm text-ink outline-none focus:border-s1"
          />
        </label>
        <Slider label="Maxfiy vektorlar vazni ω = ω_r" value={w} min={1} max={12} onChange={setW} />
        <Slider label="Qo'shimcha xato vazni ω_e" value={we} min={0} max={40} onChange={setWe} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setSeed((s) => s + 1)}>
          <IconShuffle size={14} /> Yangi kalitlar
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setW(3);
            setWe(4);
          }}
        >
          <IconReset size={14} /> Kichik shovqin
        </Button>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-bg-2 p-3">
        <div className="mb-2 text-xs text-ink-3">
          v − u·y: har bir satr — bitta xabar biti 31 marta takrorlangan. Qizil — shovqin ag'dargan bitlar. O'ngda — ko'pchilik ovozi bilan dekodlash.
        </div>
        <div className="scrollbar-thin overflow-x-auto">
          <div className="grid min-w-max gap-1">
            {res.blocks.map((bl, b) => (
              <div key={b} className="flex items-center gap-2">
                <span className="w-10 font-mono text-[0.7rem] text-ink-3">bit {b}</span>
                <div className="flex gap-[2px]">
                  {Array.from({ length: REP }, (_, j) => {
                    const i = b * REP + j;
                    const flipped = res.noise[i] === 1;
                    const v = res.dec[i];
                    return (
                      <span
                        key={j}
                        className={`flex h-4 w-3.5 items-center justify-center rounded-[2px] font-mono text-[0.55rem] ${
                          flipped ? "bg-crit/70 text-white" : v ? "bg-s3/60 text-ink" : "bg-surface-3 text-ink-3"
                        }`}
                      >
                        {v}
                      </span>
                    );
                  })}
                </div>
                <span className={`ml-1 w-28 font-mono text-xs ${bl.bit === bl.truth ? "text-[#53c556]" : "text-[#ff8a8b]"}`}>
                  → {bl.bit} ({bl.errs} xato{bl.errs >= 16 ? " ≥ 16!" : ""})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
          <div className="text-xs text-ink-3">Shovqin vazni (248 bitda)</div>
          <div className="tabular font-mono font-semibold text-ink">{res.noiseW}</div>
        </div>
        <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
          <div className="text-xs text-ink-3">Chegara 2ωω_r + ω_e</div>
          <div className="tabular font-mono font-semibold text-ink">{res.bound}</div>
        </div>
        <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
          <div className="text-xs text-ink-3">Yuborilgan / tiklangan</div>
          <div className="tabular font-mono font-semibold text-ink">
            “{String.fromCharCode(msg)}” / “{res.out >= 32 && res.out < 127 ? String.fromCharCode(res.out) : "?"}”
          </div>
        </div>
        <div className={`rounded-lg border px-3 py-2 ${ok ? "border-good/40 bg-good/[0.06]" : "border-crit/40 bg-crit/[0.06]"}`}>
          <div className="text-xs text-ink-3">Natija</div>
          <div className="font-semibold text-ink">{ok ? "✓ to'g'ri" : "✗ xato"}</div>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-ink-3">
        O'quv modeli: n = {N}, RMRS (Reed–Muller + Reed–Solomon) o'rniga oddiy takrorlash kodi. Haqiqiy HQC-1 da n ≈ 17 669 va kaskadli kod juda
        kuchli, shuning uchun shovqin vazni chegarasi bo'yicha DFR ni formula bilan hisoblash mumkin.
      </p>
    </DemoCard>
  );
}
