"use client";

import { useMemo, useState } from "react";
import { DemoCard } from "@/components/ui/Blocks";
import { Button, Slider } from "@/components/ui/Controls";
import { IconShuffle } from "@/components/ui/Icons";
import { ChartCard } from "@/components/charts/ChartCard";
import { useMeasure } from "@/components/charts/useMeasure";
import { mulberry32 } from "@/lib/math";
import { fmt } from "@/lib/format";

/* ───────────────────────── MQ: to'liq qidiruv va chiziqlilashtirish ───────────────────────── */

type Eq = { quad: [number, number][]; lin: number[]; c: number };

function makeSystem(n: number, m: number, seed: number) {
  const rnd = mulberry32(seed);
  const secret = Array.from({ length: n }, () => (rnd() < 0.5 ? 1 : 0));
  const eqs: Eq[] = [];
  for (let k = 0; k < m; k++) {
    const quad: [number, number][] = [];
    const lin: number[] = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (rnd() < 0.5) quad.push([i, j]);
    for (let i = 0; i < n; i++) if (rnd() < 0.5) lin.push(i);
    let v = 0;
    for (const [i, j] of quad) v ^= secret[i] & secret[j];
    for (const i of lin) v ^= secret[i];
    eqs.push({ quad, lin, c: v }); // p(x*) = 0 bo'lishi uchun ozod had tanlanadi
  }
  return { secret, eqs };
}

function bruteForce(n: number, eqs: Eq[]) {
  let sols = 0;
  let checks = 0;
  for (let x = 0; x < 1 << n; x++) {
    let ok = true;
    for (const e of eqs) {
      checks++;
      let v = e.c;
      for (const [i, j] of e.quad) v ^= ((x >> i) & (x >> j)) & 1;
      for (const i of e.lin) v ^= (x >> i) & 1;
      if (v) {
        ok = false;
        break;
      }
    }
    if (ok) sols++;
  }
  return { sols, checks };
}

/** Har bir xᵢxⱼ (i<j) va xᵢ ni yangi o'zgaruvchi deb, F₂ ustida Gauss usuli. */
function linearize(n: number, eqs: Eq[]) {
  const idx = new Map<string, number>();
  let N = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) idx.set(`${i},${j}`, N++);
  const linStart = N;
  N += n;
  const rows = eqs.map((e) => {
    const r = new Uint8Array(N + 1);
    for (const [i, j] of e.quad) r[idx.get(`${i},${j}`)!] ^= 1;
    for (const i of e.lin) r[linStart + i] ^= 1;
    r[N] = e.c;
    return r;
  });
  let rank = 0;
  const pivotCol: number[] = [];
  for (let col = 0; col < N && rank < rows.length; col++) {
    let p = -1;
    for (let r = rank; r < rows.length; r++) if (rows[r][col]) {
      p = r;
      break;
    }
    if (p < 0) continue;
    [rows[rank], rows[p]] = [rows[p], rows[rank]];
    for (let r = 0; r < rows.length; r++) if (r !== rank && rows[r][col]) for (let k = col; k <= N; k++) rows[r][k] ^= rows[rank][k];
    pivotCol.push(col);
    rank++;
  }
  let x: number[] | null = null;
  if (rank === N) {
    x = Array.from({ length: n }, (_, i) => {
      const r = pivotCol.indexOf(linStart + i);
      return rows[r][N];
    });
  }
  return { N, rank, x };
}

export function MqDemo() {
  const [n, setN] = useState(10);
  const [m, setM] = useState(12);
  const [seed, setSeed] = useState(1);
  const N = (n * (n + 1)) / 2;
  const mm = Math.min(m, N + 10);
  const sys = useMemo(() => makeSystem(n, mm, seed * 104729 + n), [n, mm, seed]);
  const bf = useMemo(() => bruteForce(n, sys.eqs), [n, sys]);
  const lin = useMemo(() => linearize(n, sys.eqs), [n, sys]);
  const linOk = lin.x && lin.x.every((v, i) => v === sys.secret[i]);

  return (
    <DemoCard
      title="Ko'p o'zgaruvchili kvadratik tizim: tenglamalar ko'paysa — hujum osonlashadi"
      subtitle="F₂ ustida n noma'lumli m ta tasodifiy kvadratik tenglama (2.17), yechimi oldindan “ekilgan”. To'liq qidiruv 2ⁿ variantni sinaydi. Chiziqlilashtirish har bir xᵢxⱼ ni yangi noma'lum deb, chiziqli tizim yechadi — lekin buning uchun tenglamalar yetarli bo'lishi kerak."
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Slider
          label="Noma'lumlar soni n"
          value={n}
          min={4}
          max={14}
          onChange={(v) => {
            setN(v);
            setM((old) => Math.min(old, (v * (v + 1)) / 2 + 10));
          }}
        />
        <Slider label="Tenglamalar soni m" value={mm} min={1} max={N + 10} onChange={setM} format={(v) => `${v} (N = ${N})`} />
        <Button size="sm" onClick={() => setSeed((s) => s + 1)}>
          <IconShuffle size={14} /> Yangi tizim
        </Button>
      </div>
      <div className="mt-4 rounded-xl border border-line bg-bg-2 p-3 font-mono text-xs leading-relaxed text-ink-2">
        <div className="mb-1 font-sans text-ink-3">1-tenglama (F₂ da, + — XOR):</div>
        <div className="break-words text-ink">
          {sys.eqs[0]?.quad
            .slice(0, 14)
            .map(([i, j]) => `x${i + 1}x${j + 1}`)
            .concat(sys.eqs[0].lin.map((i) => `x${i + 1}`))
            .join(" + ")}
          {(sys.eqs[0]?.quad.length ?? 0) > 14 ? " + …" : ""} {sys.eqs[0]?.c ? "+ 1" : ""} = 0
        </div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs font-semibold tracking-wide text-ink-3 uppercase">To'liq qidiruv</div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <div>
              <div className="text-xs text-ink-3">Variantlar 2ⁿ</div>
              <div className="tabular font-mono text-ink">{fmt(1 << n)}</div>
            </div>
            <div>
              <div className="text-xs text-ink-3">Tenglama hisoblari</div>
              <div className="tabular font-mono text-ink">{fmt(bf.checks)}</div>
            </div>
            <div className="col-span-2">
              <div className="text-xs text-ink-3">Topilgan yechimlar</div>
              <div className="tabular font-mono text-ink">
                {bf.sols} {bf.sols > 1 ? `(tenglamalar kam: ≈ 2^(n−m) yechim — akslantirish inyektiv emas)` : bf.sols === 1 ? "(yagona — ekilgan yechim)" : ""}
              </div>
            </div>
          </div>
          <p className="mt-2 text-xs text-ink-3">n = 100 da 2¹⁰⁰ variant — to'liq qidiruv imkonsiz.</p>
        </div>
        <div className={`rounded-xl border p-4 ${linOk ? "border-crit/40 bg-crit/[0.06]" : "border-line bg-surface"}`}>
          <div className="text-xs font-semibold tracking-wide text-ink-3 uppercase">Chiziqlilashtirish</div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <div>
              <div className="text-xs text-ink-3">Yangi noma'lumlar N = n(n+1)/2</div>
              <div className="tabular font-mono text-ink">{lin.N}</div>
            </div>
            <div>
              <div className="text-xs text-ink-3">Chiziqli tizim rangi</div>
              <div className="tabular font-mono text-ink">
                {lin.rank} / {lin.N}
              </div>
            </div>
            <div className="col-span-2">
              <div className="text-xs text-ink-3">Natija</div>
              <div className="font-semibold text-ink">
                {linOk
                  ? `✓ yechim polinom vaqtda topildi (≈ N³ = ${fmt(Math.pow(lin.N, 3))} amal)`
                  : mm < lin.N
                    ? `✗ tenglamalar yetarli emas (m = ${mm} < N = ${lin.N})`
                    : "✗ tenglamalar bog'liq chiqdi — yana bir nechtasini qo'shing"}
              </div>
            </div>
          </div>
          <p className="mt-2 text-xs text-ink-3">Real hujumlar (XL, Gröbner bazisi, MinRank) ancha kam tenglama bilan ishlaydi.</p>
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink-2">
        KEM uchun ochiq akslantirish P <strong>inyektiv</strong> bo'lishi kerak — aks holda bitta shifrmatnga bir nechta xabar mos keladi (m ≥ n). Buni
        ta'minlash uchun markaziy akslantirish F ga qo'shimcha talablar qo'yiladi va u <strong>past rangli tuzilma</strong> qoldiradi: algebraik
        hujumlar aynan shundan foydalanadi.
      </p>
    </DemoCard>
  );
}

/* ───────────────────────── Kalit hajmi va algoritm taqdiri ───────────────────────── */

const ROWS = [
  { key: "main", label: "Asosiy standart", color: "var(--color-s1)" },
  { key: "backup", label: "Zaxira standart", color: "var(--color-s3)" },
  { key: "not", label: "Tanlanmadi", color: "var(--color-s4)" },
  { key: "quantum", label: "Kvant hujumga zaif", color: "var(--color-serious)" },
  { key: "broken", label: "Sindirilgan", color: "var(--color-crit)" },
] as const;

const POINTS: { name: string; size: number; row: (typeof ROWS)[number]["key"]; note: string }[] = [
  { name: "ML-KEM-512", size: 800 + 768, row: "main", note: "FIPS 203" },
  { name: "HQC-1", size: 2249 + 4433, row: "backup", note: "FIPS 207 tayyorlanmoqda" },
  { name: "NTRU-HPS", size: 699 + 699, row: "not", note: "3-bosqich finalisti" },
  { name: "BIKE-L1", size: 1541 + 1573, row: "not", note: "DFR ni isbotlash qiyin" },
  { name: "FrodoKEM-640", size: 9616 + 9720, row: "not", note: "BSI, ANSSI tavsiyasi" },
  { name: "McEliece-348864", size: 261120 + 96, row: "not", note: "BSI tavsiyasi" },
  { name: "CSIDH-512", size: 64 + 64, row: "quantum", note: "Kuperberg: subeksponensial kvant hujum" },
  { name: "SIKEp434", size: 330 + 346, row: "broken", note: "Castryck–Decru, 2022: ~1 soat" },
];

export function SizeVsFateChart() {
  const [ref, width] = useMeasure<HTMLDivElement>(640);
  const [hover, setHover] = useState<number | null>(null);
  const W = Math.max(300, width - 40);
  const L = 128;
  const Rm = 20;
  const rowH = 46;
  const H = ROWS.length * rowH + 44;
  const lo = Math.log10(80);
  const hi = Math.log10(500000);
  const X = (v: number) => L + ((Math.log10(v) - lo) / (hi - lo)) * (W - L - Rm);
  const Yr = (k: string) => 14 + ROWS.findIndex((r) => r.key === k) * rowH + rowH / 2;

  return (
    <ChartCard
      title="Eng ixcham kalitlar qayerda tugadi?"
      subtitle="Gorizontal o'q — bitta kalit almashinuvida uzatiladigan ek + c (logarifmik), vertikal — algoritmning 2026-yildagi taqdiri. Nuqta ustiga olib boring."
      table={{ head: ["Algoritm", "ek + c, B", "Taqdiri", "Izoh"], rows: POINTS.map((p) => [p.name, fmt(p.size), ROWS.find((r) => r.key === p.row)!.label, p.note]) }}
      note="O'lchamlar 2.3–2.4-jadvallar va 1.4-bo'limdan; CSIDH-512 ochiq kaliti 64 bayt."
    >
      <div ref={ref} className="relative">
        <svg width={W} height={H} role="img" aria-label="Kalit hajmi va algoritm taqdiri">
          {ROWS.map((r) => (
            <g key={r.key}>
              <rect x={L} y={Yr(r.key) - rowH / 2 + 3} width={W - L - Rm} height={rowH - 6} rx={8} fill="rgba(255,255,255,0.02)" />
              <text x={L - 12} y={Yr(r.key)} dy="0.32em" textAnchor="end" className="text-[12px]" fill={r.color}>
                {r.label}
              </text>
            </g>
          ))}
          {[100, 1000, 10000, 100000].map((v) => (
            <g key={v}>
              <line x1={X(v)} x2={X(v)} y1={10} y2={H - 30} stroke="var(--color-grid)" />
              <text x={X(v)} y={H - 14} textAnchor="middle" className="tabular fill-ink-3 text-[11px]">
                {v >= 1000 ? `${v / 1000} KB` : `${v} B`}
              </text>
            </g>
          ))}
          {POINTS.map((p, i) => {
            const row = ROWS.find((r) => r.key === p.row)!;
            const dy = p.row === "not" ? ((i % 2) * 2 - 1) * 9 : 0;
            return (
              <g key={p.name} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} className="cursor-default">
                <circle cx={X(p.size)} cy={Yr(p.row) + dy} r={hover === i ? 8 : 6.5} fill={row.color} stroke="var(--color-surface)" strokeWidth={2} />
                <text x={X(p.size) + 10} y={Yr(p.row) + dy} dy="0.32em" className="fill-ink text-[11px]">
                  {p.name}
                </text>
              </g>
            );
          })}
        </svg>
        {hover !== null && (
          <div className="pointer-events-none absolute top-2 right-2 max-w-xs rounded-xl border border-line-2 bg-bg/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
            <div className="font-semibold text-ink">{POINTS[hover].name}</div>
            <div className="tabular text-ink-2">ek + c = {fmt(POINTS[hover].size)} B</div>
            <div className="text-ink-3">{POINTS[hover].note}</div>
          </div>
        )}
      </div>
      <p className="mt-2 text-sm text-ink-2">
        Chap pastki burchak — eng ixcham sxemalar — aynan sindirilgan yoki kvant hujumga zaif bo'lib chiqdi. Standartlar esa "o'rtacha" hajmda:
        kalitni kichraytirish uchun qo'shilgan qo'shimcha tuzilma xavfsizlik hisobiga bo'lishi mumkin.
      </p>
    </ChartCard>
  );
}
