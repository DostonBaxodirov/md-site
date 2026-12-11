"use client";

import { useState } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { ChartCard } from "@/components/charts/ChartCard";
import { LineChart } from "@/components/charts/LineChart";
import { Segmented } from "@/components/ui/Controls";
import { bytes, fmt } from "@/lib/format";

/** 2.3-jadval: [ek, c] — kategoriya 1 / 3 / 5. */
const ALGS = [
  { name: "ML-KEM", fam: "Module-LWE", ek: [800, 1184, 1568], c: [768, 1088, 1568], color: "var(--color-s1)" },
  { name: "HQC", fam: "QCSD + RMRS", ek: [2249, 4522, 7245], c: [4433, 8978, 14421], color: "var(--color-s3)" },
  { name: "BIKE", fam: "QC-MDPC", ek: [1541, 3083, 5122], c: [1573, 3115, 5154], color: "var(--color-s7)" },
  { name: "Classic McEliece", fam: "Goppa, SD", ek: [261120, 524160, 1044992], c: [96, 156, 208], color: "var(--color-s2)" },
  { name: "FrodoKEM", fam: "Sof LWE", ek: [9616, 15632, 21520], c: [9720, 15744, 21632], color: "var(--color-s4)" },
  { name: "NTRU-HPS", fam: "NTRU", ek: [699, 930, 1230], c: [699, 930, 1230], color: "var(--color-s5)" },
];

const fmtB = (v: number) => (v >= 1048576 ? `${fmt(v / 1048576, 2)} MB` : v >= 10000 ? `${fmt(v / 1024, 1)} KB` : `${fmt(v)} B`);

export function KemSizesChart() {
  const [cat, setCat] = useState(1);
  return (
    <ChartCard
      title="Ochiq kalit va shifrmatn: oltita KEM bir shkalada"
      subtitle="Logarifmik shkala — Classic McEliece ning ochiq kaliti boshqalardan 2–3 tartib katta, shifrmatni esa eng kichik. Kategoriyani tanlang."
      controls={
        <Segmented
          label="Xavfsizlik kategoriyasi"
          size="sm"
          value={cat}
          onChange={setCat}
          options={[
            { value: 0, label: "1" },
            { value: 1, label: "3" },
            { value: 2, label: "5" },
          ]}
        />
      }
      table={{
        head: ["Algoritm", "Muammo", "ek (1/3/5)", "c (1/3/5)"],
        rows: ALGS.map((a) => [a.name, a.fam, a.ek.map((v) => fmt(v)).join(" / "), a.c.map((v) => fmt(v)).join(" / ")]),
      }}
      note="Manba: 2.3-jadval. HQC — 4-bosqich spetsifikatsiyasi bo'yicha (yakuniy o'lchamlar FIPS 207 da aniqlanadi); Classic McEliece — 348864, 460896 va 6688128 parametrlari."
    >
      <BarChart
        ariaLabel="KEM algoritmlarining ochiq kalit va shifrmatn hajmlari"
        categories={ALGS.map((a) => ({ label: a.name, sub: a.fam, values: [a.ek[cat], a.c[cat]], highlight: a.name === "ML-KEM" || a.name === "HQC" }))}
        series={[
          { name: "ochiq kalit ek", color: "var(--color-s1)" },
          { name: "shifrmatn c", color: "var(--color-s3)" },
        ]}
        domain={[50, 2e6]}
        log
        ticks={[100, 1000, 10000, 100000, 1000000]}
        format={fmtB}
        tickFormat={(v) => (v >= 1e6 ? "1 MB" : v >= 1e5 ? "100 KB" : v >= 1e4 ? "10 KB" : v >= 1e3 ? "1 KB" : "100 B")}
        axisLabel="bayt (log)"
        labelWidth={140}
      />
    </ChartCard>
  );
}

/* ───────────────────────── Statik va efemer kalit: jami trafik ───────────────────────── */

export function TrafficChart() {
  const [mode, setMode] = useState<"static" | "ephemeral">("static");
  const xs = Array.from({ length: 41 }, (_, i) => Math.round(Math.pow(10, i / 10)));
  const st = mode === "static";
  const series = [
    { id: "mc", name: "Classic McEliece-460896", color: "var(--color-s2)", ek: 524160, c: 156 },
    { id: "ml", name: "ML-KEM-768", color: "var(--color-s1)", ek: 1184, c: 1088 },
    { id: "hq", name: "HQC-3", color: "var(--color-s3)", ek: 4522, c: 8978 },
  ].map((s) => ({
    id: s.id,
    name: s.name,
    color: s.color,
    data: xs.map((n) => ({ x: n, y: st ? s.ek + s.c * n : (s.ek + s.c) * n })),
  }));
  const breakEvenMl = Math.ceil((524160 - 1184) / (1088 - 156));
  const breakEvenHqc = Math.ceil((524160 - 4522) / (8978 - 156));
  return (
    <ChartCard
      title="Katta kalit qachon o'zini oqlaydi?"
      subtitle="N ta seans uchun jami uzatiladigan bayt. Efemer rejimda har seansda yangi ek yuboriladi; statik rejimda ek bir marta (masalan, VPN sozlashda) tarqatiladi, keyin faqat shifrmatnlar."
      controls={
        <Segmented
          label="Kalit rejimi"
          size="sm"
          value={mode}
          onChange={setMode}
          options={[
            { value: "static", label: "Statik kalit" },
            { value: "ephemeral", label: "Efemer (TLS)" },
          ]}
        />
      }
      table={{
        head: ["Seanslar N", ...series.map((s) => s.name)],
        rows: [1, 10, 100, 1000, 10000].map((n) => [n, ...series.map((s) => bytes(s.data.find((d) => d.x === n)?.y ?? 0))]),
      }}
      note="Hisob 2.3-jadvaldagi 3-kategoriya o'lchamlaridan qo'shimcha sifatida tuzildi. Statik kalit rejimi oldinga xavfsizlikni (forward secrecy) bermaydi — uni faqat tegishli protokollarda qo'llash mumkin."
    >
      <LineChart
        ariaLabel="Seanslar soniga qarab jami trafik"
        series={series}
        xDomain={[1, 10000]}
        yDomain={[1000, 2e8]}
        xLog
        yLog
        xFormat={(v) => fmt(v)}
        yFormat={(v) => (v >= 1e6 ? `${fmt(v / 1e6)} MB` : v >= 1e3 ? `${fmt(v / 1e3)} KB` : `${v} B`)}
        tooltipX={(v) => `N = ${fmt(v)} seans`}
        tooltipY={(v) => bytes(v)}
        xLabel="seanslar soni N (log)"
        yLabel="jami bayt (log)"
        refX={st ? [{ value: breakEvenMl, label: `≈ ${breakEvenMl}: McEliece < ML-KEM` }] : []}
        height={300}
      />
      <p className="mt-3 text-sm text-ink-2">
        {st
          ? `Statik kalit bilan Classic McEliece ${breakEvenHqc} seansdan keyin HQC dan, ≈ ${breakEvenMl} seansdan keyin esa ML-KEM-768 dan ham kam trafik sarflaydi: 156 baytli shifrmatn katta kalitni qoplaydi.`
          : "Efemer rejimda Classic McEliece har bir ulanishga ~512 KB qo'shadi — TLS uchun noqulay. Bu rejimda ML-KEM eng tejamkor."}
      </p>
    </ChartCard>
  );
}
