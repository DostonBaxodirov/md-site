"use client";

import { useMemo, useState, type ReactNode } from "react";
import { DemoCard } from "@/components/ui/Blocks";
import { Button, Segmented, Toggle } from "@/components/ui/Controls";
import { IconShuffle } from "@/components/ui/Icons";
import { M } from "@/components/ui/Math";
import { mod, modInverse, mulberry32 } from "@/lib/math";
import { fmt } from "@/lib/format";

/* ───────────────────────── 1. LWE: shovqinsiz va shovqinli tenglamalar ───────────────────────── */

const LQ = 97;
const LN = 4;
const LM = 7;

/** Markazlashgan qoldiq: (−q/2, q/2]. */
const centered = (x: number, q: number) => {
  const r = mod(x, q);
  return r > q / 2 ? r - q : r;
};

/** Gauss usuli bilan A·x = b ni Z_q da yechish (q — tub). Teskari bo'lmasa null. */
function solveModQ(A: number[][], b: number[], q: number): number[] | null {
  const n = A.length;
  const Mx = A.map((row, i) => [...row.map((v) => mod(v, q)), mod(b[i], q)]);
  for (let c = 0; c < n; c++) {
    let piv = -1;
    for (let r = c; r < n; r++) if (Mx[r][c] !== 0) piv = r;
    if (piv < 0) return null;
    [Mx[c], Mx[piv]] = [Mx[piv], Mx[c]];
    const inv = modInverse(Mx[c][c], q)!;
    for (let k = c; k <= n; k++) Mx[c][k] = mod(Mx[c][k] * inv, q);
    for (let r = 0; r < n; r++) {
      if (r === c || Mx[r][c] === 0) continue;
      const f = Mx[r][c];
      for (let k = c; k <= n; k++) Mx[r][k] = mod(Mx[r][k] - f * Mx[c][k], q);
    }
  }
  return Mx.map((row) => row[n]);
}

function makeLwe(seed: number) {
  for (let s0 = seed; ; s0 += 1000) {
    const rnd = mulberry32(s0);
    const A = Array.from({ length: LM }, () => Array.from({ length: LN }, () => Math.floor(rnd() * LQ)));
    const s = Array.from({ length: LN }, () => Math.floor(rnd() * LQ));
    // χ: CBD(η = 2) — qiymatlar −2…2
    const e = Array.from({ length: LM }, () => {
      let x = 0;
      for (let i = 0; i < 2; i++) x += (rnd() < 0.5 ? 1 : 0) - (rnd() < 0.5 ? 1 : 0);
      return x;
    });
    if (solveModQ(A.slice(0, LN), Array(LN).fill(0), LQ)) return { A, s, e };
  }
}

export function LweSolveDemo() {
  const [seed, setSeed] = useState(11);
  const [noise, setNoise] = useState(true);
  const [reveal, setReveal] = useState(false);
  const { A, s, e } = useMemo(() => makeLwe(seed), [seed]);
  const b = A.map((row, i) => mod(row.reduce((acc, a, j) => acc + a * s[j], 0) + (noise ? e[i] : 0), LQ));
  const sol = solveModQ(A.slice(0, LN), b.slice(0, LN), LQ)!;
  const ok = sol.every((v, i) => v === s[i]);
  const residual = (x: number[]) => A.map((row, i) => centered(b[i] - row.reduce((acc, a, j) => acc + a * x[j], 0), LQ));
  const resSol = residual(sol);
  const resTrue = residual(s);

  return (
    <DemoCard
      title="LWE: kichik shovqin Gauss usulini qanday ishdan chiqaradi"
      subtitle={`n = ${LN} noma'lum, m = ${LM} tenglama, q = ${LQ}. Birinchi ${LN} tenglama Gauss usuli bilan yechiladi, qolgan ${LM - LN} tasi bilan natija tekshiriladi.`}
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Toggle checked={noise} onChange={setNoise} label="Shovqin e ← χ (−2…2)" tone="red" />
        <Toggle checked={reveal} onChange={setReveal} label="Maxfiy s ni ko'rsatish" />
        <Button size="sm" onClick={() => setSeed((x) => x + 1)}>
          <IconShuffle size={14} /> Yangi misol
        </Button>
      </div>

      <div className="scrollbar-thin overflow-x-auto rounded-xl border border-line bg-bg-2 p-4">
        <table className="mx-auto border-separate border-spacing-x-2 border-spacing-y-1 font-mono text-sm">
          <thead>
            <tr className="text-xs text-ink-3">
              <th className="text-left font-normal">#</th>
              <th colSpan={LN} className="font-normal">
                A (ochiq)
              </th>
              <th />
              <th className="font-normal">e</th>
              <th />
              <th className="font-normal">b (ochiq)</th>
            </tr>
          </thead>
          <tbody>
            {A.map((row, i) => (
              <tr key={i} className={i === LN ? "[&>td]:border-t [&>td]:border-dashed [&>td]:border-line-2 [&>td]:pt-2" : ""}>
                <td className="text-xs text-ink-3">{i < LN ? "yechish" : "tekshirish"}</td>
                {row.map((v, j) => (
                  <td key={j} className="tabular text-right text-ink-2">
                    {v}
                  </td>
                ))}
                <td className="text-ink-3">·s +</td>
                <td className={`tabular text-right ${noise ? "text-[#ff8a8b]" : "text-ink-3"}`}>{noise ? e[i] : 0}</td>
                <td className="text-ink-3">≡</td>
                <td className="tabular text-right font-semibold text-ink">{b[i]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
        <div className={`rounded-xl border p-3 ${ok ? "border-good/40 bg-good/[0.06]" : "border-crit/40 bg-crit/[0.06]"}`}>
          <div className="text-xs text-ink-3">Gauss usuli natijasi s′</div>
          <div className="tabular mt-1 font-mono text-base font-semibold text-ink">({sol.join(", ")})</div>
          <div className="mt-1 text-xs text-ink-2">
            Haqiqiy s: <span className="font-mono">{reveal ? `(${s.join(", ")})` : "(yashirin)"}</span> ·{" "}
            {ok ? "✓ topildi" : "✗ noto'g'ri — xato ko'payib, butun natijaga tarqaldi"}
          </div>
        </div>
        <div className="rounded-xl border border-line p-3">
          <div className="text-xs text-ink-3">Tekshiruv tenglamalaridagi qoldiq b − ⟨a, x⟩ (markazlashgan)</div>
          <div className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-sm">
            <span className="text-ink-3">x = s′:</span>
            <span className={resSol.slice(LN).some((v) => Math.abs(v) > 2) ? "text-[#ff8a8b]" : "text-[#53c556]"}>{resSol.slice(LN).join(", ")}</span>
            {reveal && (
              <>
                <span className="text-ink-3">x = s:</span>
                <span className="text-[#53c556]">{resTrue.slice(LN).join(", ")}</span>
              </>
            )}
          </div>
          <div className="mt-1 text-xs text-ink-3">To'g'ri s uchun qoldiq doim kichik (|·| ≤ 2), boshqa har qanday x uchun esa tasodifiy.</div>
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink-2">
        {noise ? (
          <>
            Gauss usuli tenglamalarni bir-biriga ko'paytirib-ayiradi va kichik e ham katta koeffitsiyentlarga ko'payadi:{" "}
            <M tex={String.raw`s' = s + A^{-1}e`} />, bunda <M tex="A^{-1}e" /> — Z<sub>{LQ}</sub> da tasodifiy vektor. Qidiruv fazosi q
            <sup>n</sup> = {fmt(Math.pow(LQ, LN))}; ML-KEM-768 da esa 3329<sup>768</sup>.
          </>
        ) : (
          <>Shovqin yo'q: chiziqli tizim O(n³) amalda aniq yechiladi. Bunday "shifr" hech narsani himoya qilmaydi.</>
        )}
      </p>
    </DemoCard>
  );
}

/* ───────────────────────── 2. Ring-LWE: nega-siklik ko'paytirish ───────────────────────── */

const RN = 8;
const RQ = 17;

function ringMatrix(a: number[], nega: boolean) {
  return Array.from({ length: RN }, (_, i) =>
    Array.from({ length: RN }, (_, j) => (i >= j ? a[i - j] : nega ? -a[RN + i - j] : a[RN + i - j])),
  );
}

function polyStr(c: number[], v = "X") {
  const parts = c
    .map((x, i) => ({ x, i }))
    .filter(({ x }) => x !== 0)
    .map(({ x, i }) => {
      const abs = Math.abs(x);
      const coef = abs === 1 && i > 0 ? "" : String(abs);
      const mon = i === 0 ? "" : i === 1 ? v : `${v}^{${i}}`;
      return { sign: x < 0 ? "-" : "+", body: coef + mon };
    });
  if (!parts.length) return "0";
  return parts.map((p, k) => (k === 0 ? (p.sign === "-" ? "-" : "") : ` ${p.sign} `) + p.body).join("");
}

export function NegacyclicDemo() {
  const [seed, setSeed] = useState(5);
  const [nega, setNega] = useState(true);
  const [s, setS] = useState<number[]>([1, 0, -1, 1, 0, 0, -1, 1]);
  const a = useMemo(() => {
    const rnd = mulberry32(seed * 7919);
    return Array.from({ length: RN }, () => Math.floor(rnd() * RQ));
  }, [seed]);
  const Mx = ringMatrix(a, nega);
  const prod = Mx.map((row) => mod(row.reduce((acc, v, j) => acc + v * s[j], 0), RQ));

  return (
    <DemoCard
      title="Ring-LWE: bitta ko'phad butun matritsani almashtiradi"
      subtitle={`R_q = Z_${RQ}[X]/(X^${RN} + 1). a(X)·s(X) ko'paytmasi n×n matritsani vektorga ko'paytirishga teng, lekin matritsa a ning n ta koeffitsiyentidan tiklanadi.`}
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <Segmented
          label="Modul ko'phad"
          value={nega ? "nega" : "cyc"}
          onChange={(v) => setNega(v === "nega")}
          options={[
            { value: "nega", label: "Xⁿ + 1 (nega-siklik)" },
            { value: "cyc", label: "Xⁿ − 1 (siklik)" },
          ]}
        />
        <Button size="sm" onClick={() => setSeed((x) => x + 1)}>
          <IconShuffle size={14} /> Yangi a(X)
        </Button>
      </div>
      <div className="grid gap-2 rounded-xl border border-line bg-bg-2 p-4 text-sm">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="w-14 text-ink-3">a(X) =</span>
          <M tex={polyStr(a)} />
        </div>
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="w-14 text-ink-3">s(X) =</span>
          <M tex={polyStr(s)} />
          <span className="text-xs text-ink-3">(koeffitsiyentlarni bosib o'zgartiring)</span>
        </div>
      </div>

      <div className="scrollbar-thin mt-4 overflow-x-auto">
        <div className="flex min-w-max items-center gap-3 font-mono text-xs">
          <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${RN}, 2.1rem)` }}>
            {Mx.flat().map((v, k) => (
              <div
                key={k}
                className={`tabular flex h-7 items-center justify-center rounded ${v < 0 ? "bg-crit/20 text-[#ff8a8b]" : k % (RN + 1) === 0 ? "bg-s1/20 text-ink" : "bg-surface-2 text-ink-2"}`}
              >
                {v}
              </div>
            ))}
          </div>
          <span className="text-lg text-ink-3">·</span>
          <div className="grid gap-[3px]">
            {s.map((v, j) => (
              <button
                key={j}
                type="button"
                onClick={() => setS((arr) => arr.map((x, k) => (k === j ? (x === 1 ? -1 : x + 1) : x)))}
                className="tabular flex h-7 w-9 items-center justify-center rounded border border-s7/40 bg-s7/15 text-ink hover:bg-s7/30"
                aria-label={`s koeffitsiyenti ${j}: ${v}`}
              >
                {v}
              </button>
            ))}
          </div>
          <span className="text-lg text-ink-3">≡</span>
          <div className="grid gap-[3px]">
            {prod.map((v, j) => (
              <div key={j} className="tabular flex h-7 w-9 items-center justify-center rounded bg-s3/20 font-semibold text-ink">
                {v}
              </div>
            ))}
          </div>
          <span className="pl-1 text-ink-3">(mod {RQ})</span>
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink-2">
        Har bir satr oldingisining <strong>aylanmasi</strong>.{" "}
        {nega ? (
          <>
            <M tex="X^{n} = -1" /> bo'lgani uchun "chegaradan o'tgan" koeffitsiyentlar ishorasini almashtiradi (qizil kataklar).
          </>
        ) : (
          <>
            <M tex="X^{n} = 1" /> da ishora o'zgarmaydi — lekin <M tex="X^n - 1" /> ko'paytuvchilarga ajraladi (masalan, <M tex="X-1" /> ga
            bo'linadi) va bu hujumlar uchun qo'shimcha struktura beradi, shuning uchun kriptografiyada <M tex="X^n+1" /> olinadi.
          </>
        )}{" "}
        Saqlash uchun {RN}² = {RN * RN} emas, atigi {RN} ta son kerak: O(n²) → O(n).
      </p>
    </DemoCard>
  );
}

/* ───────────────────────── 3. Module-LWE: tuzilma va o'lchamlar ───────────────────────── */

type Fam = "lwe" | "rlwe" | "mlwe";

export function ModuleStructureDemo() {
  const [fam, setFam] = useState<Fam>("mlwe");
  const [dim, setDim] = useState(768);
  const pow2 = [256, 512, 1024].includes(dim);
  const k = dim / 256;

  const info = {
    lwe: {
      store: `${fmt(dim * dim)} element`,
      mul: `${fmt(dim * dim)} ko'paytirish`,
      flex: "Istalgan n: moslashuvchan, lekin matritsa ulkan",
      ok: true,
    },
    rlwe: {
      store: pow2 ? `${fmt(dim)} element` : "—",
      mul: pow2 ? `≈ ${fmt((dim / 2) * Math.log2(dim))} kapalak (NTT)` : "—",
      flex: pow2 ? "n = 2ᵈ: faqat 256, 512, 1024, …" : `n = ${dim} ikkining darajasi emas!`,
      ok: pow2,
    },
    mlwe: {
      store: `${k}×${k} = ${k * k} ko'phad · 256 = ${fmt(k * k * 256)} element`,
      mul: `${k * k} ta ko'phad ko'paytmasi (har biri NTT bilan)`,
      flex: `n = 256 o'zgarmas, faqat k = ${k} o'zgaradi`,
      ok: true,
    },
  }[fam];

  const cell = (key: string, cls: string) => <div key={key} className={`rounded-[2px] ${cls}`} />;
  let grid: ReactNode;
  if (fam === "lwe") {
    const g = 24;
    grid = (
      <div className="grid aspect-square w-full max-w-[17rem] gap-px" style={{ gridTemplateColumns: `repeat(${g}, 1fr)` }}>
        {Array.from({ length: g * g }, (_, i) => cell(String(i), i % 7 === 0 ? "bg-s1/50" : "bg-s1/25"))}
      </div>
    );
  } else if (fam === "rlwe") {
    grid = pow2 ? (
      <div className="w-full max-w-[17rem]">
        <div className="grid gap-px" style={{ gridTemplateColumns: "repeat(32, 1fr)" }}>
          {Array.from({ length: 32 }, (_, i) => cell(String(i), "h-6 bg-s7/50"))}
        </div>
        <div className="mt-1 text-center text-[0.7rem] text-ink-3">bitta a(X): {dim} koeffitsiyent</div>
      </div>
    ) : (
      <div className="flex aspect-square w-full max-w-[17rem] items-center justify-center rounded-xl border border-dashed border-crit/50 bg-crit/[0.06] p-4 text-center text-sm text-[#ff8a8b]">
        n = {dim} uchun Xⁿ + 1 halqasi NTT ga mos emas. 512 yoki 1024 ga sakrash kerak.
      </div>
    );
  } else {
    grid = (
      <div className="grid aspect-square w-full max-w-[17rem] gap-1.5" style={{ gridTemplateColumns: `repeat(${k}, 1fr)` }}>
        {Array.from({ length: k * k }, (_, i) => (
          <div key={i} className="flex flex-col justify-center gap-px rounded-md border border-s3/40 bg-s3/10 p-1.5">
            <div className="grid gap-px" style={{ gridTemplateColumns: "repeat(8, 1fr)" }}>
              {Array.from({ length: 8 }, (_, j) => cell(String(j), "h-2 bg-s3/60"))}
            </div>
            <div className="text-center font-mono text-[0.6rem] text-ink-3">a{"ᵢⱼ"}(X)</div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <DemoCard
      title="LWE → Ring-LWE → Module-LWE: A matritsa qanday ixchamlashadi"
      subtitle="Bir xil panjara o'lchami uchun uchta oilada ochiq matritsa A qanday ko'rinishini va xavfsizlik darajasini qanchalik silliq o'zgartirish mumkinligini solishtiring."
    >
      <div className="mb-4 flex flex-wrap gap-4">
        <Segmented
          label="Muammo"
          value={fam}
          onChange={setFam}
          options={[
            { value: "lwe", label: "Sof LWE" },
            { value: "rlwe", label: "Ring-LWE" },
            { value: "mlwe", label: "Module-LWE" },
          ]}
        />
        <Segmented
          label="Panjara o'lchami (kn)"
          value={dim}
          onChange={setDim}
          options={[
            { value: 512, label: "512" },
            { value: 768, label: "768" },
            { value: 1024, label: "1024" },
          ]}
        />
      </div>
      <div className="grid items-center gap-5 sm:grid-cols-[17rem_1fr]">
        <div className="flex justify-center">{grid}</div>
        <dl className="grid gap-2 text-sm">
          <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
            <dt className="text-xs text-ink-3">A ni ifodalash</dt>
            <dd className="tabular font-mono text-ink">{info.store}</dd>
          </div>
          <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
            <dt className="text-xs text-ink-3">A·s ko'paytmasi</dt>
            <dd className="tabular font-mono text-ink">{info.mul}</dd>
          </div>
          <div className={`rounded-lg border px-3 py-2 ${info.ok ? "border-good/30 bg-good/[0.05]" : "border-crit/40 bg-crit/[0.06]"}`}>
            <dt className="text-xs text-ink-3">Parametr moslashuvchanligi</dt>
            <dd className="text-ink">{info.flex}</dd>
          </div>
        </dl>
      </div>
      <DimensionLine />
    </DemoCard>
  );
}

function DimensionLine() {
  const W = 1300;
  const fams = [
    { name: "Sof LWE", color: "var(--color-s1)", dims: null as number[] | null },
    { name: "Ring-LWE", color: "var(--color-s7)", dims: [256, 512, 1024] },
    { name: "Module-LWE (n = 256)", color: "var(--color-s3)", dims: [256, 512, 768, 1024, 1280] },
  ];
  return (
    <div className="mt-5 rounded-xl border border-line bg-bg-2 p-4">
      <div className="mb-3 text-xs text-ink-3">Erishish mumkin bo'lgan panjara o'lchamlari (yashil chiziqlar — ML-KEM-512/768/1024)</div>
      <svg viewBox={`0 0 ${W + 40} 120`} className="w-full" role="img" aria-label="Uchta oilada erishish mumkin bo'lgan panjara o'lchamlari">
        {[512, 768, 1024].map((d) => (
          <line key={d} x1={20 + d} x2={20 + d} y1={6} y2={96} stroke="var(--color-good)" strokeOpacity={0.35} strokeDasharray="4 4" />
        ))}
        {fams.map((f, i) => {
          const y = 22 + i * 30;
          return (
            <g key={f.name}>
              <text x={22} y={y - 8} className="fill-ink-2 text-[13px]">
                {f.name}
              </text>
              <line x1={20} x2={20 + W} y1={y} y2={y} stroke="var(--color-grid)" strokeWidth={2} />
              {f.dims ? (
                f.dims.map((d) => <circle key={d} cx={20 + d} cy={y} r={6} fill={f.color} />)
              ) : (
                <line x1={20 + 100} x2={20 + W} y1={y} y2={y} stroke={f.color} strokeWidth={5} strokeLinecap="round" />
              )}
            </g>
          );
        })}
        {[256, 512, 768, 1024, 1280].map((d) => (
          <text key={d} x={20 + d} y={114} textAnchor="middle" className="fill-ink-3 text-[12px]">
            {d}
          </text>
        ))}
      </svg>
    </div>
  );
}
