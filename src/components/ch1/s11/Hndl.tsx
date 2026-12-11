"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Slider } from "@/components/ui/Controls";
import { DemoCard } from "@/components/ui/Blocks";
import { IconAlert, IconCheck } from "@/components/ui/Icons";

function HndlScene() {
  const reduce = useReducedMotion();
  const packets = [0, 1, 2, 3];
  return (
    <svg viewBox="0 0 620 200" className="w-full" role="img" aria-label="HNDL hujumi sxemasi: trafik yozib olinib arxivlanadi">
      {/* kanal */}
      <line x1={90} y1={60} x2={530} y2={60} stroke="var(--color-axis)" strokeWidth={2} />
      <line x1={310} y1={60} x2={310} y2={140} stroke="var(--color-crit)" strokeWidth={1.5} strokeDasharray="5 4" />
      {/* tomonlar */}
      <g>
        <rect x={20} y={36} width={70} height={48} rx={12} fill="var(--color-surface-2)" stroke="var(--color-s1)" />
        <text x={55} y={64} textAnchor="middle" className="fill-ink text-[13px] font-semibold">
          Alisa
        </text>
        <rect x={530} y={36} width={70} height={48} rx={12} fill="var(--color-surface-2)" stroke="var(--color-s1)" />
        <text x={565} y={64} textAnchor="middle" className="fill-ink text-[13px] font-semibold">
          Bob
        </text>
      </g>
      <text x={310} y={40} textAnchor="middle" className="fill-ink-3 text-[11px]">
        TLS / VPN: ECDHE kalit almashinuvi + AES shifrlangan trafik
      </text>
      {/* paketlar */}
      {packets.map((i) => (
        <motion.g
          key={i}
          initial={{ x: 0, opacity: 0 }}
          animate={reduce ? { x: 200, opacity: 1 } : { x: [0, 420], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 4, repeat: Infinity, delay: i, ease: "linear" }}
        >
          <rect x={96} y={50} width={24} height={20} rx={4} fill="var(--color-s1)" />
          <path d="M103 58v-3a5 5 0 0 1 10 0v3" fill="none" stroke="#fff" strokeWidth={1.6} transform="translate(0 1)" />
        </motion.g>
      ))}
      {/* nusxalar arxivga */}
      {packets.map((i) => (
        <motion.rect
          key={`c${i}`}
          x={300}
          width={20}
          height={16}
          rx={3}
          fill="var(--color-crit)"
          initial={{ y: 52, opacity: 0 }}
          animate={reduce ? { y: 120, opacity: 0.8 } : { y: [52, 128], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity, delay: i + 2, ease: "easeIn", repeatDelay: 2 }}
        />
      ))}
      {/* hujumchi va arxiv */}
      <g>
        <rect x={250} y={140} width={120} height={50} rx={12} fill="rgba(220,60,61,0.12)" stroke="var(--color-crit)" />
        <text x={310} y={162} textAnchor="middle" className="fill-ink text-[12px] font-semibold">
          Hujumchi arxivi
        </text>
        <text x={310} y={178} textAnchor="middle" className="fill-ink-2 text-[10.5px]">
          bugun yozib olinadi
        </text>
      </g>
      <g>
        <rect x={420} y={140} width={180} height={50} rx={12} fill="var(--color-surface-2)" stroke="var(--color-line-2)" />
        <text x={510} y={162} textAnchor="middle" className="fill-ink text-[12px] font-semibold">
          CRQC paydo bo&apos;lgach
        </text>
        <text x={510} y={178} textAnchor="middle" className="fill-ink-2 text-[10.5px]">
          Shor bilan kalit tiklanadi → ochiladi
        </text>
        <line x1={370} y1={165} x2={420} y2={165} stroke="var(--color-ink-3)" strokeWidth={1.5} markerEnd="url(#arr)" />
      </g>
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 10 5 0 10Z" fill="var(--color-ink-3)" />
        </marker>
      </defs>
    </svg>
  );
}

export function HndlDemo() {
  const [x, setX] = useState(10);
  const [y, setY] = useState(5);
  const [z, setZ] = useState(12);
  const start = 2026;
  const span = 40;
  const W = 600;
  const sx = (yr: number) => 10 + ((yr - start) / span) * (W - 20);
  const risk = x + y > z;
  const exposure = Math.max(0, x + y - z);

  return (
    <DemoCard
      title="HNDL: “hozir yig'ib ol, keyin deshifrla”"
      subtitle="Yuqorida — hujum sxemasi. Pastda — qo'shimcha vosita: Mosca tengsizligi (dissertatsiyada keltirilmagan, keng qo'llanadigan baholash usuli). Agar x + y > z bo'lsa, ma'lumotingiz xavf ostida."
    >
      <div className="rounded-xl border border-line bg-bg-2 p-2">
        <HndlScene />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Slider label="x — ma'lumot maxfiy qolishi kerak, yil" value={x} min={0} max={30} onChange={setX} />
        <Slider label="y — postkvantga o'tish vaqti, yil" value={y} min={1} max={15} onChange={setY} />
        <Slider label="z — CRQC paydo bo'lguncha, yil" value={z} min={3} max={30} onChange={setZ} />
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border border-line bg-bg-2 p-3">
        <svg viewBox={`0 0 ${W} 150`} className="w-full" role="img" aria-label="Mosca tengsizligi vaqt chizig'i">
          {Array.from({ length: span / 5 + 1 }, (_, i) => start + i * 5).map((yr) => (
            <g key={yr}>
              <line x1={sx(yr)} x2={sx(yr)} y1={8} y2={118} stroke="var(--color-grid)" />
              <text x={sx(yr)} y={136} textAnchor="middle" className="fill-ink-3 text-[10.5px]">
                {yr}
              </text>
            </g>
          ))}
          <motion.rect
            x={sx(start)}
            y={22}
            height={22}
            rx={4}
            fill="var(--color-s4)"
            animate={{ width: sx(start + y) - sx(start) }}
            transition={{ type: "spring", stiffness: 200, damping: 26 }}
          />
          <text x={sx(start) + 6} y={37} className="fill-[#0b0b0b] text-[11px] font-semibold">
            o&apos;tish: y = {y}
          </text>
          <motion.rect
            y={62}
            height={22}
            rx={4}
            fill="var(--color-s1)"
            animate={{ x: sx(start + y), width: Math.max(2, sx(start + y + x) - sx(start + y)) }}
            transition={{ type: "spring", stiffness: 200, damping: 26 }}
          />
          <motion.text animate={{ x: sx(start + y) + 6 }} y={77} className="fill-white text-[11px] font-semibold">
            {x > 3 ? `maxfiylik: x = ${x}` : ""}
          </motion.text>
          {risk && (
            <motion.rect
              y={56}
              height={34}
              fill="rgba(220,60,61,0.22)"
              stroke="var(--color-crit)"
              strokeDasharray="4 3"
              animate={{ x: sx(start + z), width: sx(start + x + y) - sx(start + z) }}
              transition={{ type: "spring", stiffness: 200, damping: 26 }}
            />
          )}
          <motion.g animate={{ x: sx(start + z) }} transition={{ type: "spring", stiffness: 200, damping: 26 }}>
            <line x1={0} x2={0} y1={8} y2={118} stroke="var(--color-crit)" strokeWidth={2} />
            <text x={4} y={108} className="fill-[#ff8a8b] text-[11px] font-semibold">
              CRQC ({start + z})
            </text>
          </motion.g>
        </svg>
      </div>
      <div
        className={`mt-4 flex items-start gap-3 rounded-xl border p-4 text-sm ${
          risk ? "border-crit/40 bg-crit/[0.08] text-ink-2" : "border-good/40 bg-good/[0.08] text-ink-2"
        }`}
      >
        {risk ? <IconAlert className="mt-0.5 shrink-0 text-crit" /> : <IconCheck className="mt-0.5 shrink-0 text-good" />}
        <span>
          <strong className="text-ink">{risk ? "Xavf" : "Xavfsiz"}: </strong>
          x + y = {x + y} {risk ? ">" : "≤"} z = {z}.{" "}
          {risk
            ? `O'tish davrida klassik usulda shifrlangan ma'lumot ${exposure} yil davomida kvant kompyuter bilan ochilishi mumkin. Hujumchi uni bugun yozib olgan bo'lsa, bu muddat ichida maxfiylik buziladi.`
            : "O'tish CRQC paydo bo'lishidan oldin yakunlanadi va ma'lumot maxfiylik muddati tugaguncha xavfsiz qoladi."}
        </span>
      </div>
    </DemoCard>
  );
}
