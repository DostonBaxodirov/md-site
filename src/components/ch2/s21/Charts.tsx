"use client";

import { useMemo, useState } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { ChartCard } from "@/components/charts/ChartCard";
import { LineChart } from "@/components/charts/LineChart";
import { Segmented, Slider } from "@/components/ui/Controls";
import { fmt } from "@/lib/format";

/* ───────────────────────── Ochiq kalit hajmi: to'rtta oila ───────────────────────── */

export function PublicKeyFamiliesChart() {
  const cats = [
    { label: "1-kategoriya", values: [9616, 928, 800, 672] },
    { label: "3-kategoriya", values: [15632, null, 1184, 992] },
    { label: "5-kategoriya", values: [21520, 1824, 1568, 1312] },
  ];
  const series = [
    { name: "FrodoKEM (sof LWE)", color: "var(--color-s1)" },
    { name: "NewHope (Ring-LWE)", color: "var(--color-s7)" },
    { name: "ML-KEM (Module-LWE)", color: "var(--color-s3)" },
    { name: "SABER (Module-LWR)", color: "var(--color-s4)" },
  ];
  return (
    <ChartCard
      title="Ochiq kalit hajmi: sof LWE dan modulli tuzilmagacha"
      subtitle="Logarifmik shkala. Sof LWE kaliti bir tartibga katta; Ring-LWE da 3-kategoriya uchun parametr yo'q (n = 2ᵈ: 512 dan 1024 ga sakrash)."
      table={{
        head: ["Kategoriya", ...series.map((s) => s.name)],
        rows: cats.map((c) => [c.label, ...c.values.map((v) => (v === null ? "—" : `${fmt(v)} B`))]),
      }}
      note="FrodoKEM va ML-KEM o'lchamlari dissertatsiyadan (2.3-jadval); NewHope (512/1024) va SABER (Light/—/Fire) qiymatlari ularning NIST 2-bosqich spetsifikatsiyalaridan qo'shimcha sifatida olindi."
    >
      <BarChart
        ariaLabel="Panjarali KEM oilalarining ochiq kalit hajmlari"
        categories={cats.map((c) => ({ label: c.label, values: c.values, tipLabels: c.values.map((v) => (v === null ? "parametr yo'q" : null)) }))}
        series={series}
        domain={[300, 40000]}
        log
        ticks={[500, 1000, 5000, 10000, 20000]}
        format={(v) => `${fmt(v)} B`}
        tickFormat={(v) => (v >= 1000 ? `${fmt(v / 1000)} KB` : `${v} B`)}
        axisLabel="ochiq kalit, bayt (log)"
        labelWidth={110}
      />
    </ChartCard>
  );
}

/* ───────────────────────── Core-SVP kalkulyatori (2.5) ───────────────────────── */

const LN2 = Math.LN2;
/** ln δ_β — (2.5) ning birinchi qismi. */
const lnDelta = (b: number) => Math.log((b / (2 * Math.PI * Math.E)) * Math.pow(Math.PI * b, 1 / b)) / (2 * (b - 1));

/** Primal hujum: σ√β ≤ δ^(2β−d−1)·q^(m/d) bajariladigan eng kichik β (barcha m bo'yicha). */
function primalBeta(n: number, q: number, sigma: number) {
  let best: { beta: number; m: number } | null = null;
  for (let m = 64; m <= n + 400; m += 2) {
    const d = n + m + 1;
    const lo = best ? best.beta : 1300;
    for (let b = 60; b < lo; b++) {
      if (Math.log(sigma * Math.sqrt(b)) <= (2 * b - d - 1) * lnDelta(b) + (m / d) * Math.log(q)) {
        best = { beta: b, m };
        break;
      }
    }
  }
  return best ?? { beta: 1300, m: n };
}

const PRESETS = {
  512: { k: 2, eta: 3, thesis: { beta: 406, c: 118, qn: 107 } },
  768: { k: 3, eta: 2, thesis: { beta: 623, c: 183, qn: 166 } },
  1024: { k: 4, eta: 2, thesis: { beta: 873, c: 256, qn: 232 } },
} as const;

export function CoreSvpCalculator() {
  const [k, setK] = useState(3);
  const [eta, setEta] = useState(2);
  const n = 256 * k;
  const q = 3329;
  const sigma = Math.sqrt(eta / 2);
  const { beta, m } = useMemo(() => primalBeta(n, q, sigma), [n, sigma]);
  const d = n + m + 1;
  const preset = (Object.entries(PRESETS) as [string, (typeof PRESETS)[keyof typeof PRESETS]][]).find(([, p]) => p.k === k && p.eta === eta);

  const xs = Array.from({ length: 91 }, (_, i) => 100 + i * 10);
  const lhs = xs.map((b) => ({ x: b, y: Math.log(sigma * Math.sqrt(b)) / LN2 }));
  const rhs = xs.map((b) => ({ x: b, y: ((2 * b - d - 1) * lnDelta(b) + (m / d) * Math.log(q)) / LN2 }));
  const yAt = Math.log(sigma * Math.sqrt(beta)) / LN2;

  return (
    <ChartCard
      title="Core-SVP kalkulyatori: primal hujum uchun BKZ blok o'lchami"
      subtitle="(2.5) shartini barcha namunalar soni m bo'yicha tekshirib, hujum muvaffaqiyatli bo'ladigan eng kichik β topiladi. Chap tomon — maxfiy vektor proyeksiyasining uzunligi, o'ng tomon — BKZ-β topa oladigan uzunlik."
      controls={
        <>
          <Slider label="Modul rangi k (n = 256k)" value={k} min={2} max={5} onChange={setK} format={(v) => `k = ${v}, n = ${256 * v}`} />
          <Slider label="Shovqin parametri η (σ = √(η/2))" value={eta} min={1} max={5} onChange={setEta} format={(v) => `η = ${v}, σ = ${fmt(Math.sqrt(v / 2), 2)}`} />
        </>
      }
      table={{
        head: ["β", "log₂(σ√β)", "log₂ o'ng tomon"],
        rows: xs.filter((_, i) => i % 6 === 0).map((b, i) => [b, fmt(lhs[i * 6].y, 2), fmt(rhs[i * 6].y, 2)]),
      }}
      note="Model: “2016 bahosi” (Alkim va boshq. [39]) — q = 3329, maxfiy s va xatolik e bir xil CBD(η) taqsimotidan, elaklash narxi klassik 2^(0,292β), kvant 2^(0,265β) [40]. Rasmiy baholar (2.2-jadval) siqish va qo'shimcha omillarni ham hisobga oladi."
    >
      <div className="mb-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div className="rounded-xl border border-s1/40 bg-s1/[0.07] p-3">
          <div className="text-xs text-ink-3">BKZ blok o'lchami β</div>
          <div className="tabular font-mono text-xl font-semibold text-ink">{beta}</div>
          <div className="text-[0.7rem] text-ink-3">m = {m}, d = {d}</div>
        </div>
        <div className="rounded-xl border border-line bg-bg-2 p-3">
          <div className="text-xs text-ink-3">δ_β (ildiz Hermite omili)</div>
          <div className="tabular font-mono text-xl font-semibold text-ink">{fmt(Math.exp(lnDelta(beta)), 5)}</div>
        </div>
        <div className="rounded-xl border border-line bg-bg-2 p-3">
          <div className="text-xs text-ink-3">Klassik: 0,292·β</div>
          <div className="tabular font-mono text-xl font-semibold text-ink">2^{fmt(0.292 * beta, 0)}</div>
        </div>
        <div className="rounded-xl border border-s7/40 bg-s7/[0.07] p-3">
          <div className="text-xs text-ink-3">Kvant: 0,265·β</div>
          <div className="tabular font-mono text-xl font-semibold text-ink">2^{fmt(0.265 * beta, 0)}</div>
        </div>
      </div>
      {preset ? (
        <div className="mb-3 rounded-lg border border-good/30 bg-good/[0.06] px-3 py-2 text-xs text-ink-2">
          Bu ML-KEM-{preset[0]} parametrlari. Dissertatsiyadagi baho (2.2-jadval): β ≈ {preset[1].thesis.beta}, Core-SVP{" "}
          {preset[1].thesis.c} / {preset[1].thesis.qn} bit — kalkulyator natijasi {beta} / {fmt(0.292 * beta, 0)} / {fmt(0.265 * beta, 0)}.
        </div>
      ) : (
        <div className="mb-3 rounded-lg border border-line bg-bg-2 px-3 py-2 text-xs text-ink-3">
          Standart to'plamlar: k = 2, η = 3 (ML-KEM-512); k = 3, η = 2 (768); k = 4, η = 2 (1024).
        </div>
      )}
      <LineChart
        ariaLabel="Primal hujum sharti: chap va o'ng tomonlar"
        series={[
          { id: "l", name: "chap tomon: log₂(σ√β)", color: "var(--color-s2)", data: lhs },
          { id: "r", name: "o'ng tomon: log₂(δ^(2β−d−1)·det^(1/d))", color: "var(--color-s1)", data: rhs },
        ]}
        xDomain={[100, 1000]}
        yDomain={[-14, 8]}
        yTicks={[-12, -8, -4, 0, 4, 8]}
        xLabel="BKZ blok o'lchami β"
        yLabel="log₂ uzunlik"
        yFormat={(v) => fmt(v)}
        tooltipX={(v) => `β = ${v}`}
        tooltipY={(v) => fmt(v, 2)}
        refX={[{ value: beta, label: `β = ${beta}` }]}
        markers={[{ x: beta, y: yAt, color: "var(--color-good)" }]}
        height={300}
      />
    </ChartCard>
  );
}

/* ───────────────────────── Klassik va kvant hujum narxi ───────────────────────── */

export function QuantumGapChart() {
  const [view, setView] = useState<"bits" | "line">("bits");
  const betas = Array.from({ length: 41 }, (_, i) => 200 + i * 20);
  return (
    <ChartCard
      title="Kvant kompyuter panjaralarga qanchalik yordam beradi?"
      subtitle="Shor algoritmi RSA ni eksponensialdan polinom murakkablikka tushiradi. Panjaralarga qarshi kvant elaklash esa eksponentani atigi 0,292 → 0,265 ga, ya'ni ~9% ga kamaytiradi."
      controls={
        <Segmented
          label="Ko'rinish"
          size="sm"
          value={view}
          onChange={setView}
          options={[
            { value: "bits", label: "2.2-jadval baholari" },
            { value: "line", label: "Narx β ga bog'liq" },
          ]}
        />
      }
      table={{
        head: ["Parametr", "Klassik, bit", "Kvant, bit"],
        rows: [
          ["ML-KEM-512", 118, 107],
          ["ML-KEM-768", 183, 166],
          ["ML-KEM-1024", 256, 232],
          ["RSA-3072", 128, "polinom (Shor)"],
        ],
      }}
    >
      {view === "bits" ? (
        <BarChart
          ariaLabel="Klassik va kvant Core-SVP baholari"
          categories={[
            { label: "ML-KEM-512", values: [118, 107] },
            { label: "ML-KEM-768", values: [183, 166], highlight: true },
            { label: "ML-KEM-1024", values: [256, 232] },
            { label: "RSA-3072", values: [128, null], tipLabels: [null, "≈ 0: Shor polinom vaqtda sindiradi"] },
          ]}
          series={[
            { name: "Klassik hujum", color: "var(--color-s1)" },
            { name: "Kvant hujum", color: "var(--color-s7)" },
          ]}
          domain={[0, 280]}
          ticks={[0, 64, 128, 192, 256]}
          format={(v) => `${v} bit`}
          tickFormat={(v) => String(v)}
          axisLabel="xavfsizlik, bit (log₂ amallar)"
          labelWidth={110}
        />
      ) : (
        <LineChart
          ariaLabel="Elaklash narxi: klassik va kvant"
          series={[
            { id: "c", name: "Klassik: 0,292β", color: "var(--color-s1)", data: betas.map((b) => ({ x: b, y: 0.292 * b })) },
            { id: "q", name: "Kvant: 0,265β", color: "var(--color-s7)", data: betas.map((b) => ({ x: b, y: 0.265 * b })), dashed: true },
          ]}
          xDomain={[200, 1000]}
          yDomain={[40, 300]}
          yTicks={[64, 128, 192, 256]}
          xLabel="BKZ blok o'lchami β"
          yLabel="log₂ amallar"
          tooltipX={(v) => `β = ${v}`}
          tooltipY={(v) => `2^${fmt(v, 0)}`}
          markers={[
            { x: 406, y: 0.292 * 406, label: "512", color: "var(--color-s3)" },
            { x: 623, y: 0.292 * 623, label: "768", color: "var(--color-s3)" },
            { x: 873, y: 0.292 * 873, label: "1024", color: "var(--color-s3)" },
          ]}
          height={280}
        />
      )}
    </ChartCard>
  );
}
