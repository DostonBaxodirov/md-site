"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Segmented, Select, Slider } from "@/components/ui/Controls";
import { DemoCard } from "@/components/ui/Blocks";
import { gcd, modPow, multiplicativeOrder } from "@/lib/math";
import { fmt } from "@/lib/format";

/* ───────────────────────── Davr topish: f(x) = aˣ mod N ───────────────────────── */

const NS = [15, 21, 33, 35, 39, 51, 55, 57, 65, 77, 85, 91];

export function PeriodDemo() {
  const [N, setN] = useState(15);
  const coprimes = useMemo(() => Array.from({ length: N - 2 }, (_, i) => i + 2).filter((a) => gcd(a, N) === 1), [N]);
  const [aRaw, setA] = useState(7);
  const a = coprimes.includes(aRaw) ? aRaw : coprimes[0];
  const r = multiplicativeOrder(a, N) ?? 1;
  const count = Math.min(48, Math.max(16, r * 3));
  const vals = Array.from({ length: count }, (_, x) => modPow(a, x, N));

  const W = 640;
  const H = 230;
  const pl = 34;
  const pb = 26;
  const bw = (W - pl) / count;
  const y = (v: number) => H - pb - (v / N) * (H - pb - 10);

  return (
    <DemoCard
      title="Davr topish: f(x) = aˣ mod N"
      subtitle="RSA moduli N uchun a ning darajalari takrorlanadi. Takrorlanish davri r ni bilish N ni faktorlash uchun yetarli — aynan shu topshiriqni kvant kompyuter tez bajaradi."
    >
      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        <Select label="Modul N (= p·q)" value={N} onChange={setN} options={NS.map((n) => ({ value: n, label: `N = ${n}` }))} />
        <Select label="Asos a (EKUB(a, N) = 1)" value={a} onChange={setA} options={coprimes.map((c) => ({ value: c, label: `a = ${c}` }))} />
      </div>
      <div className="overflow-hidden rounded-xl border border-line bg-bg-2 p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`f(x) = ${a}^x mod ${N} qiymatlari, davr ${r}`}>
          {Array.from({ length: Math.ceil(count / r) }, (_, i) => (
            <rect
              key={i}
              x={pl + i * r * bw}
              y={4}
              width={Math.min(r, count - i * r) * bw}
              height={H - pb - 4}
              fill={i % 2 ? "rgba(152,135,239,0.07)" : "rgba(51,140,237,0.05)"}
            />
          ))}
          {[0, N / 2, N - 1].map((t) => (
            <text key={t} x={pl - 6} y={y(t)} dy="0.32em" textAnchor="end" className="fill-ink-3 text-[10px]">
              {Math.round(t)}
            </text>
          ))}
          <line x1={pl} x2={W} y1={H - pb} y2={H - pb} stroke="var(--color-axis)" />
          {vals.map((v, x) => (
            <motion.rect
              key={`${N}-${a}-${x}`}
              x={pl + x * bw + bw * 0.2}
              width={Math.max(2, Math.min(18, bw * 0.6))}
              rx={2}
              fill={v === 1 ? "var(--color-s3)" : "var(--color-s1)"}
              initial={{ y: H - pb, height: 0 }}
              animate={{ y: y(v), height: H - pb - y(v) }}
              transition={{ delay: x * 0.025, duration: 0.35 }}
            />
          ))}
          {vals.map((_, x) =>
            x % Math.max(1, Math.ceil(count / 16)) === 0 ? (
              <text key={`t${x}`} x={pl + x * bw + bw / 2} y={H - 8} textAnchor="middle" className="fill-ink-3 text-[10px]">
                {x}
              </text>
            ) : null,
          )}
        </svg>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-s3/30 bg-s3/[0.07] p-3">
          <div className="text-xs text-ink-2">Davr</div>
          <div className="mt-0.5 font-mono text-xl font-semibold text-ink">r = {r}</div>
          <div className="text-xs text-ink-3">
            {a}
            <sup>{r}</sup> ≡ 1 (mod {N})
          </div>
        </div>
        <div className="rounded-xl border border-line bg-bg-2 p-3 sm:col-span-2">
          <div className="text-xs text-ink-2">Ketma-ketlik</div>
          <div className="mt-1 font-mono text-sm break-words text-ink">
            {vals.slice(0, Math.min(count, r * 2 + 1)).join(", ")}, …
          </div>
          <div className="mt-1 text-xs text-ink-3">Yashil ustunlar — f(x) = 1 bo&apos;lgan nuqtalar: ular har r qadamda takrorlanadi.</div>
        </div>
      </div>
    </DemoCard>
  );
}

/* ───────────────────────── Interferensiya ───────────────────────── */

export function InterferenceDemo() {
  const [phase, setPhase] = useState(0);
  const [t, setT] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const inView = useInView(boxRef);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!inView || reduce) return;
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      setT(((now - start) / 1000) % 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce]);

  const W = 620;
  const rowH = 70;
  const ph = (phase * Math.PI) / 180;
  const wave = (shift: number, amp: number) => {
    let d = "";
    for (let i = 0; i <= 120; i++) {
      const x = (i / 120) * W;
      const th = (i / 120) * Math.PI * 4 - t * 2.2;
      const yv = amp * Math.sin(th + shift);
      d += `${i ? "L" : "M"}${x.toFixed(1)},${yv.toFixed(2)}`;
    }
    return d;
  };
  const sumAmp = 2 * Math.abs(Math.cos(ph / 2));
  const sumPath = (() => {
    let d = "";
    for (let i = 0; i <= 120; i++) {
      const x = (i / 120) * W;
      const th = (i / 120) * Math.PI * 4 - t * 2.2;
      const yv = 22 * (Math.sin(th) + Math.sin(th + ph));
      d += `${i ? "L" : "M"}${x.toFixed(1)},${yv.toFixed(2)}`;
    }
    return d;
  })();

  return (
    <DemoCard
      title="Interferensiya: kvant tezlanishining haqiqiy manbai"
      subtitle="Ikki to'lqin fazalari mos kelsa kuchayadi, qarama-qarshi bo'lsa so'nadi. Kvant algoritm amplitudalarni shunday joylashtiradiki, to'g'ri javoblar kuchayib, noto'g'rilari bir-birini yo'qotadi."
    >
      <div className="mb-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Slider label="Fazalar farqi φ" value={phase} min={0} max={360} onChange={setPhase} format={(v) => `${v}°`} />
        <Segmented
          size="sm"
          value={phase === 0 ? 0 : phase === 180 ? 180 : -1}
          onChange={(v) => v >= 0 && setPhase(v)}
          options={[
            { value: 0, label: "Konstruktiv" },
            { value: 180, label: "Destruktiv" },
          ]}
        />
      </div>
      <div ref={boxRef} className="overflow-hidden rounded-xl border border-line bg-bg-2">
        <svg viewBox={`0 -10 ${W} ${rowH * 3 + 40}`} className="w-full" role="img" aria-label="Ikki to'lqin va ularning yig'indisi">
          {[0, 1, 2].map((i) => (
            <line key={i} x1={0} x2={W} y1={rowH / 2 + i * (rowH + 10)} y2={rowH / 2 + i * (rowH + 10)} stroke="var(--color-grid)" />
          ))}
          <g transform={`translate(0 ${rowH / 2})`}>
            <path d={wave(0, 22)} fill="none" stroke="var(--color-s1)" strokeWidth={2} />
          </g>
          <g transform={`translate(0 ${rowH / 2 + rowH + 10})`}>
            <path d={wave(ph, 22)} fill="none" stroke="var(--color-s7)" strokeWidth={2} />
          </g>
          <g transform={`translate(0 ${rowH / 2 + 2 * (rowH + 10)})`}>
            <path d={sumPath} fill="none" stroke="var(--color-s3)" strokeWidth={2.6} />
          </g>
          <text x={8} y={14} className="fill-ink-2 text-[11px]">1-to&apos;lqin</text>
          <text x={8} y={rowH + 24} className="fill-ink-2 text-[11px]">2-to&apos;lqin (φ = {phase}°)</text>
          <text x={8} y={2 * rowH + 34} className="fill-ink-2 text-[11px]">Yig&apos;indi: amplituda {fmt(sumAmp, 2)}</text>
        </svg>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-ink-2">
        O&apos;lchashda natija ehtimolligi amplituda kvadratiga proporsional. φ = 0° da yig&apos;indi amplitudasi 2 ga (ehtimollik 4 barobar),
        φ = 180° da 0 ga teng. Kvant Furye almashtirishi davr r ga mos holatlarni aynan shunday kuchaytiradi.
      </p>
    </DemoCard>
  );
}
