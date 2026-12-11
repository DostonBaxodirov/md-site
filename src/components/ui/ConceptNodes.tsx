"use client";

import Link from "next/link";
import { motion } from "motion/react";
import type { ReactNode } from "react";

export function MapNode({
  href,
  tag,
  title,
  text,
  tone,
  delay,
}: {
  href: string;
  tag: string;
  title: ReactNode;
  text: ReactNode;
  tone: "crit" | "blue" | "violet" | "aqua" | "warn";
  delay: number;
}) {
  const t = {
    crit: "border-crit/35 from-crit/[0.10]",
    blue: "border-s1/35 from-s1/[0.12]",
    violet: "border-s7/35 from-s7/[0.12]",
    aqua: "border-s3/35 from-s3/[0.12]",
    warn: "border-warn/30 from-warn/[0.08]",
  }[tone];
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay }}
      className="h-full"
    >
      <Link
        href={href}
        className={`group block h-full rounded-2xl border bg-gradient-to-b ${t} to-surface p-4 transition-transform hover:-translate-y-0.5`}
      >
        <span className="font-mono text-[0.7rem] font-semibold tracking-wider text-ink-3 uppercase">{tag}</span>
        <div className="mt-1 font-semibold text-ink group-hover:text-white">{title}</div>
        <div className="mt-1.5 text-[0.85rem] leading-relaxed text-ink-2">{text}</div>
      </Link>
    </motion.div>
  );
}

export function MapArrow({ label, delay = 0 }: { label?: string; delay?: number }) {
  return (
    <motion.div
      className="flex flex-col items-center py-1"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ delay }}
    >
      <svg width="24" height="34" viewBox="0 0 24 34" aria-hidden>
        <line x1="12" y1="0" x2="12" y2="26" stroke="#5a6684" strokeWidth="2" strokeDasharray="4 4" className="animate-dash" />
        <path d="M6 24l6 8 6-8" fill="none" stroke="#5a6684" strokeWidth="2" />
      </svg>
      {label && <span className="-mt-1 text-[0.72rem] text-ink-3">{label}</span>}
    </motion.div>
  );
}
