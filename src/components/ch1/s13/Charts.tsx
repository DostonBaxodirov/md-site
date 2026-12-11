"use client";

import { useMemo, useState } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { ChartCard } from "@/components/charts/ChartCard";
import { LineChart } from "@/components/charts/LineChart";
import { Slider } from "@/components/ui/Controls";
import { h2 } from "@/lib/math";
import { bytes, fmt, sci } from "@/lib/format";

export function DetectionChart() {
  const [k, setK] = useState(20);
  const data = Array.from({ length: 61 }, (_, i) => ({ x: i, y: 1 - Math.pow(0.75, i) }));
  const miss = Math.pow(0.75, k);
  return (
    <ChartCard
      title="Eva ni aniqlash ehtimolligi: 1 − (3/4)ᵏ"
      subtitle="Har bir tekshiruv biti Eva ning hujumini 1/4 ehtimollik bilan fosh qiladi. k ta bitda u sezilmay qolish ehtimolligi (3/4)ᵏ ga teng."
      table={{ head: ["k", "Sezilmaslik (3/4)ᵏ", "Aniqlash"], rows: [5, 10, 20, 30, 50].map((x) => [x, sci(Math.pow(0.75, x), 2), `${fmt((1 - Math.pow(0.75, x)) * 100, 4)}%`]) }}
      controls={<Slider label="Tekshiruv bitlari soni k" value={k} min={1} max={60} onChange={setK} />}
    >
      <div className="mb-3 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl border border-line bg-bg-2 p-3">
          <div className="text-xs text-ink-3">Eva sezilmay qolishi</div>
          <div className="tabular font-mono text-lg font-semibold text-ink">{miss > 1e-4 ? fmt(miss, 5) : sci(miss, 2)}</div>
        </div>
        <div className="rounded-xl border border-good/30 bg-good/[0.06] p-3">
          <div className="text-xs text-ink-3">Aniqlash ehtimolligi</div>
          <div className="tabular font-mono text-lg font-semibold text-ink">{fmt((1 - miss) * 100, miss < 1e-4 ? 6 : 3)}%</div>
        </div>
      </div>
      <LineChart
        ariaLabel="Eva ni aniqlash ehtimolligi"
        series={[{ id: "d", name: "Aniqlash ehtimolligi", color: "var(--color-s3)", data, area: true }]}
        xDomain={[0, 60]}
        yDomain={[0, 1]}
        yTicks={[0, 0.25, 0.5, 0.75, 1]}
        yFormat={(v) => `${Math.round(v * 100)}%`}
        tooltipY={(v) => `${fmt(v * 100, 3)}%`}
        tooltipX={(v) => `k = ${v}`}
        xLabel="Tekshiruv bitlari soni k"
        refY={[{ value: 0.99, label: "99%" }]}
        markers={[{ x: k, y: 1 - miss, color: "var(--color-s3)", label: `k = ${k}` }]}
        height={260}
      />
    </ChartCard>
  );
}

function threshold(f: number) {
  let lo = 0.0001;
  let hi = 0.25;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (1 - f * h2(m) - h2(m) > 0) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

export function KeyRateChart() {
  const [f, setF] = useState(1.16);
  const xs = Array.from({ length: 61 }, (_, i) => i * 0.0025);
  const ideal = xs.map((q) => ({ x: q, y: 1 - 2 * h2(q) }));
  const real = xs.map((q) => ({ x: q, y: 1 - f * h2(q) - h2(q) }));
  const th = threshold(f);
  return (
    <ChartCard
      title="Asimptotik kalit tezligi va QBER chegarasi"
      subtitle="eᵦᵢₜ = eₚₕ = QBER deb olingan. Xato tuzatish samaradorligi f_EC qanchalik yomon bo'lsa, ruxsat etilgan QBER chegarasi shunchalik pasayadi."
      table={{
        head: ["QBER", "R (f_EC = 1)", `R (f_EC = ${fmt(f, 2)})`],
        rows: xs.filter((_, i) => i % 4 === 0).map((q) => [`${fmt(q * 100, 1)}%`, fmt(1 - 2 * h2(q), 3), fmt(1 - f * h2(q) - h2(q), 3)]),
      }}
      controls={<Slider label="Xato tuzatish samaradorligi f_EC" value={f} min={1} max={1.3} step={0.01} onChange={setF} format={(v) => fmt(v, 2)} />}
      note="R — elangan bit boshiga normallashtirilgan tezlik (q = 1). R ≤ 0 bo'lsa, maxfiy kalit olish mumkin emas. Ushlab qolib qayta yuborish hujumi 25% QBER beradi — grafikdan ancha o'ngda."
    >
      <LineChart
        ariaLabel="Kalit tezligining QBER ga bog'liqligi"
        series={[
          { id: "ideal", name: "Ideal: f_EC = 1", color: "var(--color-s1)", data: ideal, dashed: true },
          { id: "real", name: `Real: f_EC = ${fmt(f, 2)}`, color: "var(--color-s3)", data: real },
        ]}
        xDomain={[0, 0.15]}
        yDomain={[-0.4, 1]}
        xTicks={[0, 0.03, 0.06, 0.09, 0.12, 0.15]}
        yTicks={[-0.4, 0, 0.5, 1]}
        xFormat={(v) => `${Math.round(v * 100)}%`}
        yFormat={(v) => fmt(v, 1)}
        tooltipX={(v) => `QBER = ${fmt(v * 100, 2)}%`}
        tooltipY={(v) => fmt(v, 3)}
        xLabel="QBER"
        yLabel="R, bit / elangan bit"
        refY={[{ value: 0, label: "R = 0" }]}
        refX={[{ value: threshold(1), label: `~${fmt(threshold(1) * 100, 1)}%` }]}
        markers={[{ x: th, y: 0, color: "var(--color-s3)", label: `${fmt(th * 100, 1)}%` }]}
        height={300}
      />
    </ChartCard>
  );
}

export function PlobChart() {
  const [alpha, setAlpha] = useState(0.2);
  const [L, setL] = useState(100);
  const xs = Array.from({ length: 81 }, (_, i) => i * 5);
  const eta = (d: number) => Math.pow(10, (-alpha * d) / 10);
  const C = (d: number) => -Math.log2(1 - eta(d));
  const series = useMemo(
    () => [
      { id: "plob", name: "PLOB chegarasi: −log₂(1 − η)", color: "var(--color-s1)", data: xs.map((d) => ({ x: d, y: C(d) })) },
      {
        id: "tf",
        name: "TF-QKD masshtabi ~√η (illyustrativ)",
        color: "var(--color-s7)",
        dashed: true,
        data: xs.map((d) => ({ x: d, y: 0.05 * Math.sqrt(eta(d)) })),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [alpha],
  );
  const cL = C(L);
  return (
    <ChartCard
      title="Takrorlagichsiz kvant kanal sig'imi (PLOB chegarasi)"
      subtitle="Optik tolada signal eksponensial so'nadi: har 15 km da (α = 0,2 dB/km) uzatish koeffitsiyenti η ikki barobar kamayadi. Kalit tezligi bu chegaradan oshishi mumkin emas."
      table={{
        head: ["Masofa, km", "η", "C, bit/foydalanish", "1 GHz manbada, bit/s"],
        rows: [0, 50, 100, 150, 200, 300, 400].map((d) => [d, sci(eta(d), 1), sci(C(d), 2), sci(C(d) * 1e9, 2)]),
      }}
      controls={
        <>
          <Slider label="So'nish koeffitsiyenti α, dB/km" value={alpha} min={0.16} max={0.25} step={0.01} onChange={setAlpha} format={(v) => fmt(v, 2)} />
          <Slider label="Masofa L, km" value={L} min={0} max={400} step={5} onChange={setL} />
        </>
      }
      note="TF-QKD egri chizig'i faqat √η masshtabini ko'rsatish uchun shartli koeffitsiyent bilan chizilgan; real tizimlarda tezlik qurilma parametrlariga bog'liq."
    >
      <div className="mb-3 grid gap-3 text-sm sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-bg-2 p-3">
          <div className="text-xs text-ink-3">So&apos;nish αL</div>
          <div className="tabular font-mono text-lg font-semibold text-ink">{fmt(alpha * L, 1)} dB</div>
        </div>
        <div className="rounded-xl border border-line bg-bg-2 p-3">
          <div className="text-xs text-ink-3">η = 10^(−αL/10)</div>
          <div className="tabular font-mono text-lg font-semibold text-ink">{sci(eta(L), 2)}</div>
        </div>
        <div className="rounded-xl border border-s1/30 bg-s1/[0.07] p-3">
          <div className="text-xs text-ink-3">Maks. tezlik (1 GHz manba)</div>
          <div className="tabular font-mono text-lg font-semibold text-ink">
            {cL * 1e9 >= 1e6 ? `${fmt((cL * 1e9) / 1e6, 1)} Mbit/s` : cL * 1e9 >= 1e3 ? `${fmt((cL * 1e9) / 1e3, 1)} kbit/s` : `${fmt(cL * 1e9, 1)} bit/s`}
          </div>
        </div>
      </div>
      <LineChart
        ariaLabel="PLOB chegarasi masofaga bog'liq"
        series={series}
        xDomain={[0, 400]}
        yDomain={[1e-10, 10]}
        yLog
        xTicks={[0, 100, 200, 300, 400]}
        yTicks={[1e-10, 1e-8, 1e-6, 1e-4, 1e-2, 1]}
        yFormat={(v) => `10${["⁻¹⁰", "⁻⁹", "⁻⁸", "⁻⁷", "⁻⁶", "⁻⁵", "⁻⁴", "⁻³", "⁻²", "⁻¹", "⁰", "¹"][Math.round(Math.log10(v)) + 10] ?? ""}`}
        tooltipY={(v) => sci(v, 2)}
        tooltipX={(v) => `${v} km`}
        xLabel="Masofa, km"
        yLabel="bit / kanaldan foydalanish"
        bands={[{ from: 80, to: 150, label: "tijoriy tizimlar" }]}
        markers={[{ x: L, y: cL, color: "var(--color-s1)" }]}
        height={320}
      />
    </ChartCard>
  );
}

const SIZES = [
  { label: "X25519", sub: "klassik", ek: 32, c: 32 },
  { label: "ML-KEM-512", sub: "kategoriya 1", ek: 800, c: 768 },
  { label: "ML-KEM-768", sub: "kategoriya 3", ek: 1184, c: 1088 },
  { label: "ML-KEM-1024", sub: "kategoriya 5", ek: 1568, c: 1568 },
  { label: "HQC-1", sub: "kategoriya 1", ek: 2249, c: 4433 },
  { label: "HQC-5", sub: "kategoriya 5", ek: 7245, c: 14421 },
  { label: "McEliece 348864", sub: "kategoriya 1", ek: 261120, c: 96 },
  { label: "McEliece 6688128", sub: "kategoriya 5", ek: 1044992, c: 208 },
];

export function KemSizeChart() {
  return (
    <ChartCard
      title="Ochiq kalit (ek) va shifrmatn (c) o'lchamlari, logarifmik shkala"
      subtitle="Panjarali ML-KEM kilobayt atrofida; kodli HQC bir necha kilobayt; Classic McEliece ochiq kaliti esa yuzlab kilobaytdan megabaytgacha, lekin shifrmatni eng kichik."
      table={{ head: ["Algoritm", "ek, B", "c, B"], rows: SIZES.map((s) => [s.label, fmt(s.ek), fmt(s.c)]) }}
      note="Ma'lumotlar dissertatsiyaning 1.2 va 2.3-jadvallaridan (FIPS 203 va algoritmlar spetsifikatsiyalari)."
    >
      <BarChart
        ariaLabel="KEM ochiq kalit va shifrmatn o'lchamlari"
        series={[
          { name: "Ochiq kalit ek", color: "var(--color-s1)" },
          { name: "Shifrmatn c", color: "var(--color-s2)" },
        ]}
        categories={SIZES.map((s) => ({ label: s.label, sub: s.sub, values: [s.ek, s.c], highlight: s.label === "ML-KEM-768" }))}
        domain={[10, 3e6]}
        log
        format={(v) => bytes(v)}
        tickFormat={(v) => (v >= 1e6 ? `${v / 1e6} MB` : v >= 1e3 ? `${v / 1e3} KB` : `${v} B`)}
        axisLabel="Bayt (log shkala)"
        labelWidth={150}
      />
    </ChartCard>
  );
}
