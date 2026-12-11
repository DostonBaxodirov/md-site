"use client";

import { motion, useReducedMotion } from "motion/react";
import { mulberry32 } from "@/lib/math";

/** Panjara nuqtalari, kvant orbitalari va kalit — postkvant kriptografiya ramzi. */
export function HeroVisual() {
  const reduce = useReducedMotion();
  const b1 = { x: 46, y: 10 };
  const b2 = { x: 16, y: 44 };
  const pts: { x: number; y: number; d: number }[] = [];
  const rnd = mulberry32(7);
  for (let i = -6; i <= 6; i++)
    for (let j = -5; j <= 5; j++) {
      const x = 210 + i * b1.x + j * b2.x;
      const y = 210 + i * b1.y + j * b2.y;
      if (x > -10 && x < 430 && y > -10 && y < 430) pts.push({ x, y, d: rnd() });
    }

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]">
      <div className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(51,140,237,0.25),transparent_65%)] blur-2xl" />
      <svg viewBox="0 0 420 420" className="relative h-full w-full" aria-hidden>
        <defs>
          <radialGradient id="hv-fade" cx="50%" cy="50%" r="50%">
            <stop offset="55%" stopColor="#fff" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="hv-mask">
            <rect width="420" height="420" fill="url(#hv-fade)" />
          </mask>
          <linearGradient id="hv-vec" x1="0" x2="1">
            <stop offset="0" stopColor="#5fe0c4" />
            <stop offset="1" stopColor="#8fc3ff" />
          </linearGradient>
        </defs>
        <g mask="url(#hv-mask)">
          {pts.map((p, i) => (
            <motion.circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={2.2}
              fill="#8fa6d6"
              initial={{ opacity: 0 }}
              animate={reduce ? { opacity: 0.5 } : { opacity: [0.18, 0.75, 0.18] }}
              transition={reduce ? undefined : { duration: 3 + p.d * 3, repeat: Infinity, delay: p.d * 3 }}
            />
          ))}
          {/* bazis vektorlari */}
          <line x1={210} y1={210} x2={210 + b1.x} y2={210 + b1.y} stroke="#338ced" strokeWidth={2} opacity={0.7} />
          <line x1={210} y1={210} x2={210 + b2.x} y2={210 + b2.y} stroke="#9887ef" strokeWidth={2} opacity={0.7} />
        </g>

        {/* kvant orbitalari */}
        {[0, 60, 120].map((rot, i) => (
          <motion.g
            key={rot}
            style={{ originX: "210px", originY: "210px" }}
            animate={reduce ? undefined : { rotate: [rot, rot + 360] }}
            transition={{ duration: 28 + i * 6, repeat: Infinity, ease: "linear" }}
          >
            <ellipse cx={210} cy={210} rx={150} ry={56} fill="none" stroke="rgba(143,195,255,0.28)" strokeWidth={1.2} />
            <circle cx={360} cy={210} r={5} fill={["#338ced", "#9887ef", "#00a888"][i]} />
          </motion.g>
        ))}

        {/* markaziy qulf */}
        <g transform="translate(210 210)">
          <motion.circle
            r={46}
            fill="rgba(10,14,26,0.85)"
            stroke="url(#hv-vec)"
            strokeWidth={2}
            animate={reduce ? undefined : { scale: [1, 1.04, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
          />
          <rect x={-15} y={-4} width={30} height={24} rx={5} fill="none" stroke="#e8ecf4" strokeWidth={2.4} />
          <path d="M-9 -4 V-12 a9 9 0 0 1 18 0 V-4" fill="none" stroke="#e8ecf4" strokeWidth={2.4} />
          <circle cx={0} cy={7} r={2.6} fill="#5fe0c4" />
        </g>
      </svg>
    </div>
  );
}
