"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useId } from "react";

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
  hint,
}: {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => ReactNode;
  hint?: ReactNode;
}) {
  const id = useId();
  const fill = ((value - min) / (max - min || 1)) * 100;
  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm text-ink-2">
          {label}
        </label>
        <span className="tabular font-mono text-sm font-semibold text-ink">{format ? format(value) : value}</span>
      </div>
      <input
        id={id}
        type="range"
        className="slider"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ ["--fill" as string]: `${fill}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint && <div className="mt-1.5 text-xs text-ink-3">{hint}</div>}
    </div>
  );
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
  size = "md",
}: {
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label?: ReactNode;
  size?: "sm" | "md";
}) {
  return (
    <div className="min-w-0">
      {label && <div className="mb-2 text-sm text-ink-2">{label}</div>}
      <div role="radiogroup" className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-bg-2 p-1">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={String(o.value)}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.value)}
              className={`rounded-lg font-medium transition-colors ${size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"} ${
                active ? "bg-s1 text-white shadow-[0_4px_14px_-4px_rgba(51,140,237,0.7)]" : "text-ink-2 hover:bg-surface-3 hover:text-ink"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
};

export function Button({ variant = "secondary", size = "md", className = "", children, ...rest }: BtnProps) {
  const v = {
    primary: "bg-s1 text-white hover:bg-[#4a9bf0] shadow-[0_6px_20px_-8px_rgba(51,140,237,0.8)]",
    secondary: "border border-line-2 bg-surface-2 text-ink hover:bg-surface-3",
    ghost: "text-ink-2 hover:bg-surface-2 hover:text-ink",
    danger: "border border-crit/40 bg-crit/10 text-[#ff8a8b] hover:bg-crit/20",
  }[variant];
  const s = size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm";
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 ${v} ${s} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  tone = "blue",
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: ReactNode;
  tone?: "blue" | "red";
}) {
  const on = tone === "red" ? "bg-crit" : "bg-s1";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-3 rounded-xl border border-line bg-bg-2 px-3 py-2 text-left text-sm text-ink-2 transition-colors hover:border-line-2"
    >
      <span className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${checked ? on : "bg-surface-3"}`}>
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${checked ? "left-[18px]" : "left-0.5"}`}
        />
      </span>
      <span className={checked ? "text-ink" : undefined}>{label}</span>
    </button>
  );
}

export function Select<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: ReactNode;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-sm text-ink-2">
        {label}
      </label>
      <select
        id={id}
        value={String(value)}
        onChange={(e) => {
          const raw = e.target.value;
          const found = options.find((o) => String(o.value) === raw);
          if (found) onChange(found.value);
        }}
        className="w-full rounded-xl border border-line-2 bg-bg-2 px-3 py-2 font-mono text-sm text-ink outline-none focus:border-s1"
      >
        {options.map((o) => (
          <option key={String(o.value)} value={String(o.value)}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
