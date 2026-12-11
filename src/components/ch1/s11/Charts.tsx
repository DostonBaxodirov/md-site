"use client";

import { BarChart } from "@/components/charts/BarChart";
import { ChartCard } from "@/components/charts/ChartCard";
import { fmt } from "@/lib/format";

const LEVELS = [
  { s: 80, rsa: 1024, ecc: 160 },
  { s: 112, rsa: 2048, ecc: 224 },
  { s: 128, rsa: 3072, ecc: 256 },
  { s: 192, rsa: 7680, ecc: 384 },
  { s: 256, rsa: 15360, ecc: 512 },
];

export function KeySizeChart() {
  return (
    <ChartCard
      title="Teng klassik xavfsizlik uchun kalit uzunligi"
      subtitle="RSA/DH modulining uzunligi xavfsizlik bilan tez o'sadi, ECC kaliti esa xavfsizlik bitlarining atigi ikki barobariga teng."
      table={{
        head: ["Xavfsizlik, bit", "RSA / DH moduli, bit", "ECC kaliti, bit", "Nisbat"],
        rows: LEVELS.map((l) => [l.s, fmt(l.rsa), l.ecc, `${fmt(l.rsa / l.ecc, 1)}×`]),
      }}
      note="Manba: NIST SP 800-57 Part 1 Rev. 5 [13]. Dissertatsiyada 128 bitli daraja uchun RSA/DH 3072 bit, ECC 256 bit qayd etilgan."
    >
      <BarChart
        ariaLabel="Xavfsizlik darajalari bo'yicha RSA va ECC kalit uzunligi"
        series={[
          { name: "RSA / DH moduli", color: "var(--color-s1)" },
          { name: "ECC kaliti", color: "var(--color-s2)" },
        ]}
        categories={LEVELS.map((l) => ({
          label: `${l.s} bit`,
          sub: l.s === 128 ? "dissertatsiyada" : undefined,
          values: [l.rsa, l.ecc],
          highlight: l.s === 128,
        }))}
        domain={[0, 16000]}
        format={(v) => fmt(v)}
        tickFormat={(v) => (v >= 1000 ? `${v / 1000}K` : String(v))}
        axisLabel="Kalit uzunligi, bit"
        labelWidth={110}
      />
    </ChartCard>
  );
}
