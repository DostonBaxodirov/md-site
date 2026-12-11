"use client";

import { useState } from "react";
import { DemoCard } from "@/components/ui/Blocks";
import { Button, Segmented } from "@/components/ui/Controls";
import { IconReset } from "@/components/ui/Icons";
import { ChartCard } from "@/components/charts/ChartCard";
import { LineChart } from "@/components/charts/LineChart";
import { fmt } from "@/lib/format";

/* ───────────────────────── 1. Hamming [7,4]: sindrom bilan dekodlash ───────────────────────── */

/** H ning j-ustuni — (j+1) ning ikkilik yozuvi. */
const H = [0, 1, 2].map((row) => Array.from({ length: 7 }, (_, j) => ((j + 1) >> (2 - row)) & 1));
const DATA_POS = [2, 4, 5, 6]; // 3, 5, 6, 7-o'rinlar (1 dan sanaganda)

function encode(d: number[]) {
  const c = new Array(7).fill(0);
  DATA_POS.forEach((p, i) => (c[p] = d[i]));
  c[0] = c[2] ^ c[4] ^ c[6];
  c[1] = c[2] ^ c[5] ^ c[6];
  c[3] = c[4] ^ c[5] ^ c[6];
  return c;
}

export function HammingDemo() {
  const [data, setData] = useState([1, 0, 1, 1]);
  const [err, setErr] = useState<number[]>([4]);
  const c = encode(data);
  const r = c.map((b, i) => b ^ (err.includes(i) ? 1 : 0));
  const s = H.map((row) => row.reduce((acc, h, j) => acc ^ (h & r[j]), 0));
  const pos = s[0] * 4 + s[1] * 2 + s[2]; // 0 — xato yo'q
  const fixed = r.map((b, i) => (pos && i === pos - 1 ? b ^ 1 : b));
  const ok = fixed.every((b, i) => b === c[i]);

  return (
    <DemoCard
      title="Sindrom: xato qayerdaligini ko'rsatadigan “barmoq izi”"
      subtitle="Hamming [7,4] kodi 4 bit ma'lumotga 3 ta tekshiruv bitini qo'shadi va har qanday bitta xatoni tuzatadi. Ma'lumot bitlarini va kanalda buziladigan bitlarni bosib o'zgartiring."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <div className="mb-2 text-sm text-ink-2">Ma'lumot (4 bit)</div>
          <div className="flex gap-2">
            {data.map((b, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setData((d) => d.map((x, k) => (k === i ? x ^ 1 : x)))}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-s1/40 bg-s1/15 font-mono text-lg text-ink hover:bg-s1/25"
              >
                {b}
              </button>
            ))}
          </div>
          <div className="mt-4 mb-2 flex items-center justify-between text-sm text-ink-2">
            <span>Qabul qilingan so'z r = c + e (bitni bosib buzing)</span>
            <Button size="sm" variant="ghost" onClick={() => setErr([])}>
              <IconReset size={13} />
            </Button>
          </div>
          <div className="flex gap-1.5">
            {r.map((b, i) => {
              const flipped = err.includes(i);
              const parity = !DATA_POS.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setErr((e) => (e.includes(i) ? e.filter((x) => x !== i) : [...e, i]))}
                  className={`flex h-12 w-10 flex-col items-center justify-center rounded-lg border font-mono ${
                    flipped ? "border-crit bg-crit/20 text-ink" : parity ? "border-line-2 bg-surface-2 text-ink-2" : "border-s1/40 bg-s1/10 text-ink"
                  }`}
                >
                  <span className="text-lg leading-none">{b}</span>
                  <span className="mt-1 text-[0.6rem] text-ink-3">{i + 1}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-2 text-xs text-ink-3">Kulrang — tekshiruv bitlari (1, 2, 4-o'rinlar), ko'k — ma'lumot bitlari.</div>
        </div>
        <div className="rounded-xl border border-line bg-bg-2 p-4">
          <div className="text-xs text-ink-3">Tekshiruv matritsasi H (j-ustun = j ning ikkilik yozuvi) va sindrom s = H·rᵀ</div>
          <div className="mt-3 flex items-center gap-3 font-mono text-sm">
            <div className="grid gap-1" style={{ gridTemplateColumns: "repeat(7, 1.6rem)" }}>
              {H.flat().map((h, k) => {
                const j = k % 7;
                return (
                  <span key={k} className={`flex h-6 items-center justify-center rounded ${pos && j === pos - 1 ? "bg-warn/25 text-ink" : "text-ink-2"}`}>
                    {h}
                  </span>
                );
              })}
            </div>
            <span className="text-ink-3">→</span>
            <div className="grid gap-1">
              {s.map((b, i) => (
                <span key={i} className={`flex h-6 w-7 items-center justify-center rounded ${b ? "bg-warn/30 text-ink" : "bg-surface-3 text-ink-3"}`}>
                  {b}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-4 text-sm text-ink-2">
            {pos === 0 ? (
              err.length ? (
                <span className="text-[#ff8a8b]">Sindrom 0, lekin xatolar bor: ular boshqa kod so'ziga mos tushdi — aniqlanmaydi.</span>
              ) : (
                <span className="text-[#53c556]">Sindrom 000 — xato yo'q.</span>
              )
            ) : (
              <>
                Sindrom {s.join("")}₂ = <strong className="text-ink">{pos}</strong> → {pos}-bit almashtiriladi.{" "}
                {ok ? (
                  <span className="text-[#53c556]">✓ To'g'ri tuzatildi.</span>
                ) : (
                  <span className="text-[#ff8a8b]">✗ Xatolar {err.length} ta — kod faqat bittasini tuzata oladi, natija noto'g'ri.</span>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-ink-2">
        Bu yerda H maxsus tuzilgan, shuning uchun dekodlash oson. Agar H <strong>tasodifiy</strong> va katta bo'lsa (n = 3488, t = 64 kabi),
        sindromdan xato vektorini topish — NP-to'liq <strong>sindromni dekodlash muammosi</strong>. Kodli kriptografiyaning g'oyasi: tuzilmali
        kodni tasodifiy ko'rinishga "niqoblash".
      </p>
    </DemoCard>
  );
}

/* ───────────────────────── 2. Kvazi-siklik matritsa ───────────────────────── */

export function CirculantDemo() {
  const R = 13;
  const [row, setRow] = useState<number[]>(() => Array.from({ length: R }, (_, i) => (i === 0 || i === 3 || i === 7 ? 1 : 0)));
  const real = [
    { name: "BIKE-L1", r: 12323 },
    { name: "BIKE-L3", r: 24659 },
    { name: "BIKE-L5", r: 40973 },
  ];
  return (
    <DemoCard
      title="Kvazi-siklik tuzilma: butun blok — bitta satr"
      subtitle={`Birinchi satrdagi bitlarni bosing: qolgan ${R - 1} ta satr uning siklik siljishlari. Bu F₂[X]/(Xʳ − 1) halqasida ko'phadga ko'paytirishning matritsa ko'rinishi.`}
    >
      <div className="grid gap-5 md:grid-cols-[auto_1fr] md:items-start">
        <div className="grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${R}, 1.25rem)` }}>
          {Array.from({ length: R * R }, (_, k) => {
            const i = Math.floor(k / R);
            const j = k % R;
            const v = row[(j - i + R) % R];
            return i === 0 ? (
              <button
                key={k}
                type="button"
                aria-label={`birinchi satr, ${j}-bit: ${v}`}
                onClick={() => setRow((rw) => rw.map((x, q) => (q === j ? x ^ 1 : x)))}
                className={`h-5 rounded-[3px] border ${v ? "border-s1 bg-s1" : "border-s1/40 bg-s1/10 hover:bg-s1/25"}`}
              />
            ) : (
              <span key={k} className={`h-5 rounded-[3px] ${v ? "bg-s1/60" : "bg-surface-3"}`} />
            );
          })}
        </div>
        <div className="grid gap-3 text-sm">
          <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
            <div className="text-xs text-ink-3">Bu misolda</div>
            <div className="tabular font-mono text-ink">
              {R}×{R} = {R * R} bit o'rniga {R} bit
            </div>
          </div>
          {real.map((x) => (
            <div key={x.name} className="rounded-lg border border-line bg-bg-2 px-3 py-2">
              <div className="text-xs text-ink-3">
                {x.name}: r = {fmt(x.r)}
              </div>
              <div className="tabular font-mono text-ink">
                to'liq blok {fmt((x.r * x.r) / 8 / 1048576, 1)} MB → bitta satr {fmt(Math.ceil(x.r / 8))} B
              </div>
            </div>
          ))}
          <p className="text-xs leading-relaxed text-ink-3">
            BIKE ning ochiq kaliti aynan bitta shunday satr — h = h₁h₀⁻¹. Shuning uchun uning ek o'lchami (1541 / 3083 / 5122 B) ⌈r/8⌉ ga teng.
            r qiymatlari BIKE 4-bosqich spetsifikatsiyasidan olingan.
          </p>
        </div>
      </div>
    </DemoCard>
  );
}

/* ───────────────────────── 3. ISD murakkabligi (Prange) ───────────────────────── */

/** log₂ C(n, k) */
function lgC(n: number, k: number) {
  let s = 0;
  for (let i = 0; i < k; i++) s += Math.log2((n - i) / (k - i));
  return s;
}

const MC = {
  "348864": { n: 3488, m: 12, t: 64, cat: 1 },
  "460896": { n: 4608, m: 13, t: 96, cat: 3 },
  "6688128": { n: 6688, m: 13, t: 128, cat: 5 },
} as const;
type McKey = keyof typeof MC;

export function IsdChart() {
  const [key, setKey] = useState<McKey>("348864");
  const { n, m, t } = MC[key];
  const k = n - m * t;
  const all = lgC(n, t);
  const prange = all - lgC(n - k, t);
  const ts = Array.from({ length: 31 }, (_, i) => 8 + i * 4);
  const data = ts.map((tt) => ({ x: tt, y: lgC(n, tt) - lgC(m * tt, tt) }));
  return (
    <ChartCard
      title="Xato vektorini topish qanchalik qiyin?"
      subtitle="Barcha vaznli-t vektorlarni sanash C(n, t) ta variant. Prange usuli (eng sodda ISD) n − k ta tasodifiy ustunni tanlab, xatolar faqat ularga tushishini kutadi: kutilgan urinishlar C(n, t) / C(n − k, t)."
      controls={
        <Segmented
          label="Classic McEliece parametrlari"
          size="sm"
          value={key}
          onChange={setKey}
          options={(Object.keys(MC) as McKey[]).map((x) => ({ value: x, label: `mceliece${x}` }))}
        />
      }
      table={{
        head: ["Parametr", "n", "k", "t", "log₂ C(n,t)", "Prange, log₂"],
        rows: (Object.keys(MC) as McKey[]).map((x) => {
          const p = MC[x];
          const kk = p.n - p.m * p.t;
          return [`mceliece${x}`, p.n, kk, p.t, fmt(lgC(p.n, p.t), 1), fmt(lgC(p.n, p.t) - lgC(p.n - kk, p.t), 1)];
        }),
      }}
      note="Prange bahosi va kvant chiziq qo'shimcha sifatida berildi. Yaxshilangan ISD lar (Stern, BJMM [46]) eksponentani biroz kamaytiradi, lekin murakkablik eksponensial qoladi; Grover faqat qidiruv qismini tezlashtiradi — taxminan eksponentaning yarmi."
    >
      <div className="mb-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
          <div className="text-xs text-ink-3">n, k = n − mt, t</div>
          <div className="tabular font-mono text-ink">
            {n}, {k}, {t}
          </div>
        </div>
        <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
          <div className="text-xs text-ink-3">To'liq sanash C(n, t)</div>
          <div className="tabular font-mono text-ink">2^{fmt(all, 0)}</div>
        </div>
        <div className="rounded-lg border border-s1/40 bg-s1/[0.07] px-3 py-2">
          <div className="text-xs text-ink-3">Prange urinishlari</div>
          <div className="tabular font-mono text-ink">2^{fmt(prange, 0)}</div>
        </div>
        <div className="rounded-lg border border-s7/40 bg-s7/[0.07] px-3 py-2">
          <div className="text-xs text-ink-3">Grover bilan (≈ yarmi)</div>
          <div className="tabular font-mono text-ink">≈ 2^{fmt(prange / 2, 0)}</div>
        </div>
      </div>
      <LineChart
        ariaLabel="Prange ISD murakkabligi xato vazni t ga bog'liq"
        series={[
          { id: "p", name: "Prange (klassik)", color: "var(--color-s1)", data, area: true },
          { id: "q", name: "Grover bilan (taxminan)", color: "var(--color-s7)", data: data.map((d) => ({ x: d.x, y: d.y / 2 })), dashed: true },
        ]}
        xDomain={[8, 128]}
        yDomain={[0, 300]}
        yTicks={[0, 64, 128, 192, 256]}
        xLabel={`xato vazni t (n = ${n}, m = ${m})`}
        yLabel="log₂ urinishlar"
        tooltipX={(v) => `t = ${v}`}
        tooltipY={(v) => `2^${fmt(v, 0)}`}
        refY={[{ value: 128, label: "128 bit" }]}
        markers={[{ x: t, y: prange, label: `t = ${t}`, color: "var(--color-s3)" }]}
        height={280}
      />
    </ChartCard>
  );
}
