"use client";

import { useState } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { ChartCard } from "@/components/charts/ChartCard";
import { useMeasure } from "@/components/charts/useMeasure";
import { Segmented, Slider } from "@/components/ui/Controls";
import { M } from "@/components/ui/Math";
import { fmt } from "@/lib/format";

const SETS = [
  { name: "ML-KEM-512", k: 2, eta1: 3, eta2: 2, du: 10, dv: 4, cat: 1, beta: 406, core: "118 / 107", dfr: 139 },
  { name: "ML-KEM-768", k: 3, eta1: 2, eta2: 2, du: 10, dv: 4, cat: 3, beta: 623, core: "183 / 166", dfr: 164 },
  { name: "ML-KEM-1024", k: 4, eta1: 2, eta2: 2, du: 11, dv: 5, cat: 5, beta: 873, core: "256 / 232", dfr: 174 },
] as const;

/* ───────────────────────── O'lcham formulalari ───────────────────────── */

export function SizeFormulaChart() {
  const [i, setI] = useState(1);
  const s = SETS[i];
  const ek = 384 * s.k + 32;
  const dk = 768 * s.k + 96;
  const c = 32 * (s.du * s.k + s.dv);
  return (
    <ChartCard
      title="O'lchamlar qayerdan keladi: uchta formula"
      subtitle="ML-KEM ning barcha o'lchamlari k, d_u va d_v dan aniqlanadi. Parametr to'plamini tanlang — formulalar 2.2-jadvaldagi qiymatlarni beradi."
      controls={
        <Segmented
          label="Parametr to'plami"
          size="sm"
          value={i}
          onChange={setI}
          options={SETS.map((x, k) => ({ value: k, label: x.name }))}
        />
      }
      table={{ head: ["To'plam", "ek, B", "dk, B", "c, B", "K, B"], rows: SETS.map((x) => [x.name, 384 * x.k + 32, 768 * x.k + 96, 32 * (x.du * x.k + x.dv), 32]) }}
    >
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-s1/40 bg-s1/[0.07] p-3">
          <div className="text-xs text-ink-3">Inkapsulyatsiya kaliti</div>
          <div className="my-1">
            <M tex={String.raw`\mathsf{ek} = 384k + 32 = ${ek}`} />
          </div>
          <div className="text-xs text-ink-3">t̂: k·256·12 bit; ρ: 32 B</div>
        </div>
        <div className="rounded-xl border border-s2/40 bg-s2/[0.07] p-3">
          <div className="text-xs text-ink-3">Dekapsulyatsiya kaliti</div>
          <div className="my-1">
            <M tex={String.raw`\mathsf{dk} = 768k + 96 = ${dk}`} />
          </div>
          <div className="text-xs text-ink-3">ŝ + ek + H(ek) + z</div>
        </div>
        <div className="rounded-xl border border-s3/40 bg-s3/[0.07] p-3">
          <div className="text-xs text-ink-3">Shifrmatn</div>
          <div className="my-1">
            <M tex={String.raw`c = 32(d_u k + d_v) = ${c}`} />
          </div>
          <div className="text-xs text-ink-3">
            d_u = {s.du}, d_v = {s.dv}
          </div>
        </div>
      </div>
      <div className="mt-4">
        <BarChart
          ariaLabel="ML-KEM o'lchamlari"
          categories={SETS.map((x, k) => ({ label: x.name, sub: `${x.cat}-kategoriya`, values: [384 * x.k + 32, 32 * (x.du * x.k + x.dv), 768 * x.k + 96], highlight: k === i }))}
          series={[
            { name: "ek (uzatiladi)", color: "var(--color-s1)" },
            { name: "c (uzatiladi)", color: "var(--color-s3)" },
            { name: "dk (saqlanadi)", color: "var(--color-s2)" },
          ]}
          domain={[0, 3400]}
          ticks={[0, 1000, 2000, 3000]}
          format={(v) => `${fmt(v)} B`}
          axisLabel="bayt"
          labelWidth={120}
        />
      </div>
    </ChartCard>
  );
}

/* ───────────────────────── DFR shkalasi ───────────────────────── */

export function DfrScaleChart() {
  return (
    <ChartCard
      title="DFR qanchalik kichik? −log₂ shkalada"
      subtitle="Ustun qancha uzun bo'lsa, xatolik shunchalik kam uchraydi. Taqqoslash uchun: koinot yoshi davomida sekundiga milliard marta kalit almashilsa ham ~2⁸⁹ ta urinish bo'ladi."
      table={{
        head: ["Hodisa", "Ehtimollik"],
        rows: [
          ["ML-KEM-512 deshifrlash xatoligi", "2⁻¹³⁹"],
          ["ML-KEM-768 deshifrlash xatoligi", "2⁻¹⁶⁴"],
          ["ML-KEM-1024 deshifrlash xatoligi", "2⁻¹⁷⁴"],
          ["AES-128 kalitini bir urinishda topish", "2⁻¹²⁸"],
          ["10⁹ urinish/s × koinot yoshi (≈ 4,35·10¹⁷ s)", "≈ 2⁸⁹ urinish"],
        ],
      }}
      note="ML-KEM DFR qiymatlari 2.2-jadvaldan. Taqqoslash qatorlari qo'shimcha: 10⁹ · 4,35·10¹⁷ ≈ 4,35·10²⁶ ≈ 2⁸⁸·⁵."
    >
      <BarChart
        ariaLabel="DFR va boshqa ehtimolliklar −log₂ shkalada"
        categories={[
          { label: "ML-KEM-512", values: [139] },
          { label: "ML-KEM-768", values: [164], highlight: true },
          { label: "ML-KEM-1024", values: [174] },
          { label: "AES-128 taxmini", sub: "bir urinishda", values: [128] },
          { label: "Koinot yoshi", sub: "10⁹ urinish/s", values: [89] },
        ]}
        series={[{ name: "−log₂ p", color: "var(--color-s3)" }]}
        domain={[0, 190]}
        ticks={[0, 32, 64, 96, 128, 160]}
        format={(v) => `2⁻${String(v).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d])}`}
        tickFormat={(v) => String(v)}
        axisLabel="−log₂ (ehtimollik)"
        labelWidth={130}
      />
    </ChartCard>
  );
}

/* ───────────────────────── MTU va ClientHello ───────────────────────── */

export function MtuChart() {
  const [other, setOther] = useState(400);
  const [group, setGroup] = useState<"x25519" | "hybrid" | "both">("hybrid");
  const [ref, width] = useMeasure<HTMLDivElement>(600);
  const MSS = 1460;
  const share = group === "x25519" ? 32 : group === "hybrid" ? 1216 : 1216 + 32;
  const parts = [
    { name: "ClientHello: boshqa maydonlar va kengaytmalar", v: other, color: "var(--color-surface-3)" },
    { name: group === "x25519" ? "key_share: X25519 (32 B)" : group === "hybrid" ? "key_share: X25519MLKEM768 (1184 + 32 B)" : "key_share: X25519MLKEM768 + X25519", v: share, color: group === "x25519" ? "var(--color-s1)" : "var(--color-s3)" },
  ];
  const total = parts.reduce((s, p) => s + p.v, 0);
  const max = 2200;
  const W = Math.max(200, width - 24);
  const X = (v: number) => (v / max) * W;
  const segments = Math.ceil(total / MSS);
  const offsets = parts.map((_, i) => parts.slice(0, i).reduce((sum, q) => sum + q.v, 0));

  return (
    <ChartCard
      title="Nega ML-KEM-768 kaliti bitta TCP segmentga sig'may qoladi?"
      subtitle="Kalit (1184 B) va shifrmatn (1088 B) alohida 1500 baytli MTU ga sig'adi, lekin TLS ClientHello'da ular boshqa kengaytmalar bilan birga yuboriladi."
      controls={
        <>
          <Segmented
            label="Taklif qilinadigan guruh"
            size="sm"
            value={group}
            onChange={setGroup}
            options={[
              { value: "x25519", label: "faqat X25519" },
              { value: "hybrid", label: "X25519MLKEM768" },
              { value: "both", label: "ikkalasi" },
            ]}
          />
          <Slider label="Boshqa maydonlar hajmi (taxmin)" value={other} min={150} max={800} step={10} onChange={setOther} format={(v) => `${v} B`} />
        </>
      }
      note="IPv4 da MSS = 1500 − 20 (IP) − 20 (TCP) = 1460 B. “Boshqa maydonlar” hajmi brauzer va kengaytmalarga bog'liq — slayder bilan taxminiy qiymat tanlanadi. Ta'sir III bobning 3.3-bo'limida o'lchanadi."
    >
      <div ref={ref} className="rounded-xl border border-line bg-bg-2 p-3">
        <svg width={W} height={110} role="img" aria-label="ClientHello hajmi va TCP segment chegarasi">
          {parts.map((p, i) => (
            <rect key={p.name} x={X(offsets[i])} y={30} width={Math.max(2, X(p.v) - 1)} height={34} rx={4} fill={p.color} />
          ))}
          {[1, 2].map((k) => (
            <g key={k}>
              <line x1={X(MSS * k)} x2={X(MSS * k)} y1={14} y2={80} stroke="var(--color-warn)" strokeWidth={1.6} strokeDasharray="5 4" />
              <text x={X(MSS * k) + 4} y={22} className="fill-warn text-[11px]">
                {k === 1 ? "1-segment chegarasi (MSS 1460 B)" : "2-segment"}
              </text>
            </g>
          ))}
          <text x={Math.min(X(total) + 6, W - 70)} y={52} className="tabular fill-ink text-[12px] font-semibold">
            {fmt(total)} B
          </text>
          {[0, 500, 1000, 1500, 2000].map((v) => (
            <text key={v} x={X(v)} y={100} textAnchor={v === 0 ? "start" : "middle"} className="tabular fill-ink-3 text-[10px]">
              {v}
            </text>
          ))}
        </svg>
        <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-2">
          {parts.map((p) => (
            <span key={p.name} className="inline-flex items-center gap-2">
              <span className="h-2.5 w-3.5 rounded-[3px]" style={{ background: p.color }} />
              {p.name}
            </span>
          ))}
        </div>
      </div>
      <p className={`mt-3 text-sm ${segments > 1 ? "text-warn" : "text-[#53c556]"}`}>
        {segments > 1
          ? `ClientHello ${fmt(total)} B — ${segments} ta TCP segmentga bo'linadi. Ba'zi eski tarmoq qurilmalari (middlebox) bunday paketlarni noto'g'ri qayta ishlashi va ulanishni sekinlashtirishi mumkin.`
          : `ClientHello ${fmt(total)} B — bitta TCP segmentga sig'adi.`}
      </p>
    </ChartCard>
  );
}
