"use client";

import { useState } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { ChartCard } from "@/components/charts/ChartCard";
import { LineChart } from "@/components/charts/LineChart";
import { Segmented, Slider } from "@/components/ui/Controls";
import { fmt, sup } from "@/lib/format";

const eccQubits = (n: number) => 9 * n + 2 * Math.ceil(Math.log2(n)) + 10;
const rsaQubits = (n: number) => 2 * n + 2;

const LEVELS = [
  { s: 112, ecc: 224, rsa: 2048 },
  { s: 128, ecc: 256, rsa: 3072 },
  { s: 192, ecc: 384, rsa: 7680 },
  { s: 256, ecc: 521, rsa: 15360 },
];

export function QubitResourcesChart() {
  const [kind, setKind] = useState<"ecc" | "rsa">("ecc");
  const [n, setN] = useState(256);
  const bitsVal = kind === "ecc" ? Math.min(Math.max(n, 160), 571) : Math.min(Math.max(n, 1024), 15360);
  const q = kind === "ecc" ? eccQubits(bitsVal) : rsaQubits(bitsVal);
  return (
    <ChartCard
      title="Shor hujumi uchun mantiqiy kubitlar soni (teng klassik xavfsizlikda)"
      subtitle="ECC kaliti qisqa bo'lgani uchun uni sindirishga RSA ga qaraganda ancha kam kubit kerak — ECC kvant hujumiga birinchi bo'lib yiqiladi."
      table={{
        head: ["Xavfsizlik", "ECC egri chizig'i", "ECC kubitlari", "RSA moduli", "RSA kubitlari"],
        rows: LEVELS.map((l) => [`${l.s} bit`, `P-${l.ecc}`, fmt(eccQubits(l.ecc)), fmt(l.rsa), fmt(rsaQubits(l.rsa))]),
      }}
      note="ECC: 9n + 2⌈log₂n⌉ + 10 (Roetteler va boshq. [9]); RSA: 2n + 2 (Häner va boshq. [10]). P-256 (2330) va RSA-2048/3072 (4098/6146) qiymatlari dissertatsiyada keltirilgan, qolganlari shu formulalar bilan hisoblangan."
    >
      <BarChart
        ariaLabel="ECC va RSA uchun mantiqiy kubitlar"
        series={[
          { name: "ECC (P-224 … P-521)", color: "var(--color-s2)" },
          { name: "RSA (2048 … 15360)", color: "var(--color-s1)" },
        ]}
        categories={LEVELS.map((l) => ({
          label: `${l.s} bit`,
          sub: `P-${l.ecc} / RSA-${l.rsa}`,
          values: [eccQubits(l.ecc), rsaQubits(l.rsa)],
          highlight: l.s === 128,
        }))}
        domain={[0, 32000]}
        format={(v) => fmt(v)}
        tickFormat={(v) => (v >= 1000 ? `${v / 1000}K` : String(v))}
        axisLabel="Mantiqiy kubitlar"
        labelWidth={130}
      />
      <div className="mt-5 grid gap-4 rounded-xl border border-line bg-bg-2 p-4 sm:grid-cols-[auto_1fr_auto] sm:items-end">
        <Segmented
          size="sm"
          label="Kalkulyator"
          value={kind}
          onChange={(v) => {
            setKind(v);
            setN(v === "ecc" ? 256 : 2048);
          }}
          options={[
            { value: "ecc", label: "ECC" },
            { value: "rsa", label: "RSA" },
          ]}
        />
        <Slider
          label={kind === "ecc" ? "Egri chiziq o'lchami n, bit" : "Modul uzunligi n, bit"}
          value={bitsVal}
          min={kind === "ecc" ? 160 : 1024}
          max={kind === "ecc" ? 571 : 15360}
          step={kind === "ecc" ? 1 : 256}
          onChange={setN}
        />
        <div className="text-right">
          <div className="text-xs text-ink-3">{kind === "ecc" ? "9n + 2⌈log₂n⌉ + 10" : "2n + 2"}</div>
          <div className="tabular text-2xl font-semibold text-ink">{fmt(q)}</div>
        </div>
      </div>
    </ChartCard>
  );
}

export function PhysicalQubitsChart() {
  return (
    <ChartCard
      title="RSA-2048 ni faktorlash uchun fizik kubitlar bahosi"
      subtitle="0,1% ventil xatoligi va sirt kodi bilan xatolarni tuzatish farazida. Olti yil ichida baho 20 barobar pasaydi."
      table={{
        head: ["Ish", "Fizik kubitlar", "Taxminiy vaqt"],
        rows: [
          ["Gidney, Ekerå (2019) [11]", "20 000 000", "8 soat"],
          ["Gidney (2025) [12]", "< 1 000 000", "< 1 hafta"],
        ],
      }}
      note="Bular baholar: bugungi kvant kompyuterlari bu darajadan ancha uzoq. Lekin pasayish tendensiyasi o'tishni kechiktirmaslik kerakligini ko'rsatadi."
    >
      <BarChart
        ariaLabel="Fizik kubitlar bahosi 2019 va 2025"
        series={[{ name: "Fizik kubitlar", color: "var(--color-s1)" }]}
        categories={[
          { label: "2019-yil", sub: "Gidney–Ekerå · 8 soat", values: [20_000_000], tipLabels: ["20 mln"] },
          { label: "2025-yil", sub: "Gidney · < 1 hafta", values: [1_000_000], tipLabels: ["< 1 mln"], highlight: true },
        ]}
        domain={[0, 22_000_000]}
        ticks={[0, 5e6, 10e6, 15e6, 20e6]}
        format={(v) => fmt(v)}
        tickFormat={(v) => (v === 0 ? "0" : `${v / 1e6} mln`)}
        axisLabel="Shovqinli fizik kubitlar"
        labelWidth={150}
      />
    </ChartCard>
  );
}

const l2 = (x: number) => Math.log2(x);
function gnfsBits(b: number) {
  const lnN = b * Math.LN2;
  return (1.923 * Math.cbrt(lnN) * Math.pow(Math.log(lnN), 2 / 3)) / Math.LN2;
}

export function ComplexityChart() {
  const xs = Array.from({ length: (4096 - 512) / 64 + 1 }, (_, i) => 512 + i * 64);
  const gnfs = xs.map((b) => ({ x: b, y: gnfsBits(b) }));
  const shor = xs.map((b) => ({ x: b, y: 3 * l2(b) }));
  return (
    <ChartCard
      title="Faktorlash murakkabligi: klassik GNFS va kvant Shor"
      subtitle="Y o'qi — amallar sonining ikkilik logarifmi (2ʸ amal). GNFS egri chizig'i modul uzunligi bilan tez ko'tariladi, Shor esa deyarli tekis: O(b³)."
      table={{
        head: ["Modul, bit", "GNFS ≈ 2^y", "Shor ≈ b³ = 2^y"],
        rows: xs.filter((b) => b % 512 === 0).map((b) => [b, fmt(gnfsBits(b), 1), fmt(3 * l2(b), 1)]),
      }}
      note="GNFS uchun L_N[1/3; 1,923] formulasi o(1) hadsiz qo'llangan, shuning uchun qiymatlar NIST ning rasmiy baholaridan (RSA-2048 ≈ 112 bit, RSA-3072 ≈ 128 bit) biroz yuqori. Shor uchun b³ — ventillar sonining tartibi; doimiy ko'paytuvchilar va xatolarni tuzatish narxi hisobga olinmagan."
    >
      <LineChart
        ariaLabel="GNFS va Shor murakkabligi"
        series={[
          { id: "gnfs", name: "Klassik GNFS", color: "var(--color-s1)", data: gnfs, area: true },
          { id: "shor", name: "Kvant Shor, O(b³)", color: "var(--color-s2)", data: shor },
        ]}
        xDomain={[512, 4096]}
        yDomain={[0, 160]}
        xTicks={[512, 1024, 2048, 3072, 4096]}
        yTicks={[0, 40, 80, 120, 160]}
        yFormat={(v) => `2${sup(v)}`}
        tooltipY={(v) => `≈ 2^${fmt(v, 1)}`}
        tooltipX={(v) => `RSA-${v}`}
        xLabel="RSA moduli uzunligi, bit"
        yLabel="Amallar soni"
        refX={[
          { value: 2048, label: "RSA-2048" },
          { value: 3072, label: "RSA-3072" },
        ]}
        height={320}
      />
    </ChartCard>
  );
}

export function SearchCostChart() {
  const xs = Array.from({ length: 33 }, (_, i) => i * 8);
  return (
    <ChartCard
      title="Kalitni to'liq qidirish: klassik va Grover"
      subtitle="n bitli kalit uchun klassik qidiruv o'rtacha 2ⁿ⁻¹ ta, Grover esa ≈ (π/4)·2ⁿ/² ta so'rov talab qiladi. Grover eksponentani ikki barobar kamaytiradi, lekin uni eksponensialligicha qoldiradi."
      table={{
        head: ["Kalit, bit", "Klassik ≈ 2^y", "Grover ≈ 2^y"],
        rows: [64, 128, 192, 256].map((n) => [n, fmt(n - 1), fmt(n / 2 + l2(Math.PI / 4), 1)]),
      }}
      note="Bu nazariy so'rovlar soni. Amalda Grover iteratsiyalari ketma-ket bajarilishi kerak va yaxshi parallellashmaydi (1.4-bo'limdagi MAXDEPTH tahliliga qarang)."
    >
      <LineChart
        ariaLabel="Klassik va Grover qidiruvi murakkabligi"
        series={[
          { id: "c", name: "Klassik: 2ⁿ⁻¹", color: "var(--color-s1)", data: xs.map((n) => ({ x: n, y: Math.max(0, n - 1) })) },
          { id: "g", name: "Grover: (π/4)·2ⁿ/²", color: "var(--color-s3)", data: xs.map((n) => ({ x: n, y: Math.max(0, n / 2 + l2(Math.PI / 4)) })) },
        ]}
        xDomain={[0, 256]}
        yDomain={[0, 256]}
        xTicks={[0, 64, 128, 192, 256]}
        yTicks={[0, 64, 128, 192, 256]}
        yFormat={(v) => `2${sup(v)}`}
        tooltipY={(v) => `≈ 2^${fmt(v, 1)}`}
        tooltipX={(v) => `${v} bitli kalit`}
        xLabel="Kalit uzunligi n, bit"
        yLabel="So'rovlar soni"
        refX={[
          { value: 128, label: "AES-128" },
          { value: 256, label: "AES-256" },
        ]}
        markers={[
          { x: 128, y: 64, label: "≈ 2⁶⁴", color: "var(--color-s3)" },
          { x: 256, y: 128, label: "≈ 2¹²⁸", color: "var(--color-s3)" },
        ]}
        height={320}
      />
    </ChartCard>
  );
}
