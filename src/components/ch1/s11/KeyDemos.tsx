"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Button, Segmented, Slider } from "@/components/ui/Controls";
import { DemoCard } from "@/components/ui/Blocks";
import { IconKey, IconLock, IconUnlock } from "@/components/ui/Icons";
import { fmt } from "@/lib/format";

/* ───────────────────────── Kalit taqsimlash muammosi ───────────────────────── */

export function KeyDistributionDemo() {
  const [n, setN] = useState(8);
  const [mode, setMode] = useState<"sym" | "pub">("sym");
  const W = 380;
  const H = 340;
  const cx = W / 2;
  const cy = H / 2;
  const R = 135;
  const nodes = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
      }),
    [n, cx, cy],
  );
  const edges: [number, number][] = [];
  if (mode === "sym") for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) edges.push([i, j]);
  const symKeys = (n * (n - 1)) / 2;

  return (
    <DemoCard
      title="Kalit taqsimlash muammosi: n(n − 1)/2"
      subtitle="Abonentlar sonini o'zgartiring va simmetrik hamda ochiq kalitli yondashuvda nechta kalit kerakligini solishtiring."
    >
      <div className="grid gap-6 md:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-5">
          <Segmented
            label="Yondashuv"
            value={mode}
            onChange={setMode}
            options={[
              { value: "sym", label: "Simmetrik" },
              { value: "pub", label: "Ochiq kalitli" },
            ]}
          />
          <Slider label="Abonentlar soni, n" value={n} min={2} max={24} onChange={setN} />
          <div className="grid grid-cols-2 gap-3">
            <div className={`rounded-xl border p-3 ${mode === "sym" ? "border-s2/50 bg-s2/10" : "border-line bg-bg-2"}`}>
              <div className="text-xs text-ink-2">Simmetrik: maxfiy kalitlar</div>
              <div className="tabular mt-1 text-2xl font-semibold text-ink">{fmt(symKeys)}</div>
              <div className="mt-1 font-mono text-[0.7rem] text-ink-3">
                {n}·{n - 1}/2
              </div>
            </div>
            <div className={`rounded-xl border p-3 ${mode === "pub" ? "border-s3/50 bg-s3/10" : "border-line bg-bg-2"}`}>
              <div className="text-xs text-ink-2">Ochiq kalitli: kalit juftlari</div>
              <div className="tabular mt-1 text-2xl font-semibold text-ink">{n}</div>
              <div className="mt-1 font-mono text-[0.7rem] text-ink-3">har kimda bitta (ek, dk)</div>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-ink-3">
                <th className="pb-1.5 font-medium">n</th>
                <th className="pb-1.5 font-medium">Simmetrik kalitlar</th>
                <th className="pb-1.5 font-medium">Kalit juftlari</th>
              </tr>
            </thead>
            <tbody className="tabular text-ink-2">
              {[10, 100, 1000, 1_000_000].map((k) => (
                <tr key={k} className="border-t border-line">
                  <td className="py-1.5">{fmt(k)}</td>
                  <td className="py-1.5 text-ink">{fmt((k * (k - 1)) / 2)}</td>
                  <td className="py-1.5">{fmt(k)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${n} abonent orasidagi kalitlar grafi`}>
          <AnimatePresence>
            {mode === "sym" &&
              edges.map(([i, j]) => (
                <motion.line
                  key={`e-${i}-${j}`}
                  x1={nodes[i].x}
                  y1={nodes[i].y}
                  x2={nodes[j].x}
                  y2={nodes[j].y}
                  stroke="var(--color-s2)"
                  strokeWidth={1.1}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.55 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                />
              ))}
            {mode === "pub" &&
              nodes.map((p, i) => (
                <motion.line
                  key={`p-${i}`}
                  x1={p.x}
                  y1={p.y}
                  x2={cx}
                  y2={cy}
                  stroke="var(--color-s3)"
                  strokeWidth={1.4}
                  strokeDasharray="4 4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.8 }}
                  exit={{ opacity: 0 }}
                />
              ))}
          </AnimatePresence>
          {mode === "pub" && (
            <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ originX: `${cx}px`, originY: `${cy}px` }}>
              <rect x={cx - 46} y={cy - 20} width={92} height={40} rx={10} fill="var(--color-surface-3)" stroke="var(--color-s3)" />
              <text x={cx} y={cy - 3} textAnchor="middle" className="fill-ink text-[11px] font-semibold">
                Ochiq katalog
              </text>
              <text x={cx} y={cy + 11} textAnchor="middle" className="fill-ink-2 text-[9.5px]">
                ek₁ … ek{n > 9 ? "ₙ" : ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈", "₉"][n]}
              </text>
            </motion.g>
          )}
          {nodes.map((p, i) => (
            <motion.g key={`n-${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1, x: 0 }}>
              <circle cx={p.x} cy={p.y} r={n > 16 ? 9 : 12} fill="var(--color-surface-2)" stroke="var(--color-s1)" strokeWidth={1.6} />
              <text x={p.x} y={p.y} dy="0.34em" textAnchor="middle" className="fill-ink text-[9.5px] font-semibold">
                {i + 1}
              </text>
            </motion.g>
          ))}
        </svg>
      </div>
    </DemoCard>
  );
}

/* ─────────────── Tuzoqli funksiya: ko'paytirish oson, faktorlash qiyin ─────────────── */

const LEVELS = [
  { p: 61, q: 53 },
  { p: 1009, q: 997 },
  { p: 10007, q: 9973 },
  { p: 100003, q: 99991 },
  { p: 1000003, q: 999983 },
];

export function TrapdoorDemo() {
  const [lvl, setLvl] = useState(0);
  const [result, setResult] = useState<{ steps: number; p: number; ms: number } | null>(null);
  const [withTrapdoor, setWithTrapdoor] = useState(false);
  const { p, q } = LEVELS[lvl];
  const N = p * q;
  const bits = Math.ceil(Math.log2(N));

  function factor() {
    const t0 = performance.now();
    let steps = 0;
    let found = 0;
    if (N % 2 === 0) {
      found = 2;
      steps = 1;
    } else {
      for (let d = 3; d * d <= N; d += 2) {
        steps++;
        if (N % d === 0) {
          found = d;
          break;
        }
      }
    }
    setResult({ steps, p: found, ms: performance.now() - t0 });
  }

  return (
    <DemoCard
      title="Tuzoqli bir tomonlama funksiya: f(p, q) = p · q"
      subtitle="Ko'paytirish bir zumda bajariladi. Teskari yo'l — N ni tub ko'paytuvchilarga ajratish — son kattalashgan sari keskin qiyinlashadi. Tuzoq (masalan, p) ma'lum bo'lsa, teskari yo'l yana oson."
    >
      <div className="flex flex-col gap-5">
        <Segmented
          label="Sonlar kattaligi"
          value={lvl}
          onChange={(v) => {
            setLvl(v);
            setResult(null);
            setWithTrapdoor(false);
          }}
          options={LEVELS.map((l, i) => ({ value: i, label: `${String(l.p).length} xonali` }))}
        />
        <div className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr]">
          <div className="rounded-xl border border-good/30 bg-good/[0.06] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[#53c556]">
              <IconUnlock size={14} /> To'g'ri yo'nalish: oson
            </div>
            <div className="mt-2 font-mono text-[0.95rem] text-ink">
              {fmt(p)} × {fmt(q)}
            </div>
            <div className="mt-1 font-mono text-lg font-semibold text-ink">= {fmt(N)}</div>
            <div className="mt-1 text-xs text-ink-3">1 ta ko'paytirish · N ≈ {bits} bit</div>
          </div>
          <div className="hidden items-center text-2xl text-ink-3 md:flex">⇄</div>
          <div className="rounded-xl border border-crit/30 bg-crit/[0.06] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[#ff8a8b]">
              <IconLock size={14} /> Teskari yo'nalish: qiyin
            </div>
            <div className="mt-2 font-mono text-[0.95rem] text-ink">{fmt(N)} = ? × ?</div>
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div key="r" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-1">
                  <div className="font-mono text-lg font-semibold text-ink">
                    {fmt(result.p)} × {fmt(N / result.p)}
                  </div>
                  <div className="text-xs text-ink-3">
                    {fmt(result.steps)} ta sinov bo'lishi · {fmt(result.ms, 2)} ms
                  </div>
                </motion.div>
              ) : (
                <div className="mt-2">
                  <Button size="sm" variant="danger" onClick={factor}>
                    Bo'luvchilarni sinab faktorlash
                  </Button>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="rounded-xl border border-s1/25 bg-s1/[0.06] p-4">
          <button
            type="button"
            onClick={() => setWithTrapdoor((v) => !v)}
            className="flex items-center gap-2 text-sm font-medium text-[#8fc3ff] hover:text-white"
          >
            <IconKey size={16} /> {withTrapdoor ? "Tuzoqni yashirish" : "Tuzoq t = p ma'lum bo'lsa-chi?"}
          </button>
          {withTrapdoor && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 font-mono text-sm text-ink-2">
              q = N / p = {fmt(N)} / {fmt(p)} = <span className="font-semibold text-ink">{fmt(q)}</span> — bitta bo&apos;lish amali.
            </motion.p>
          )}
        </div>

        <p className="text-sm leading-relaxed text-ink-2">
          Sinov bo&apos;lishlar soni taxminan <span className="font-mono text-ink">√N</span> ga, ya&apos;ni{" "}
          <span className="font-mono text-ink">2^(bit/2)</span> ga o&apos;sadi: har 2 bit qo&apos;shilganda ish ikki barobar ortadi.
          RSA-2048 uchun bu usul 2¹⁰²⁴ ga yaqin sinov talab qiladi. Eng yaxshi klassik usul (GNFS) ham taxminan 2¹¹² amal talab qiladi:
          sekundiga 10¹⁸ amal bajaradigan superkompyuterga ~1,6·10⁸ yil kerak bo&apos;ladi.
        </p>
      </div>
    </DemoCard>
  );
}
