import Image from "next/image";
import type { ReactNode } from "react";
import { IconSpark } from "./Icons";

/** Interaktiv demo konteyneri. */
export function DemoCard({
  title,
  subtitle,
  children,
  badge = "Interaktiv",
  id,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  badge?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className="my-8 overflow-hidden rounded-2xl border border-line-2 bg-surface shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)]"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-gradient-to-r from-surface-2 to-surface px-5 py-4">
        <div className="min-w-[14rem] flex-1">
          <h3 className="text-[1.05rem] font-semibold text-ink">{title}</h3>
          {subtitle && <p className="mt-1 text-sm leading-relaxed text-ink-2">{subtitle}</p>}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-s3/30 bg-s3/10 px-2.5 py-1 text-xs font-medium text-[#3fd4b0]">
          <IconSpark size={13} />
          {badge}
        </span>
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function H2({ id, children, kicker }: { id: string; children: ReactNode; kicker?: string }) {
  return (
    <h2 id={id} className="group mt-16 mb-5 scroll-mt-24 text-[1.6rem] leading-tight font-semibold tracking-tight text-ink">
      {kicker && <span className="mb-2 block font-mono text-xs font-medium tracking-[0.18em] text-[#7db8ff] uppercase">{kicker}</span>}
      <a href={`#${id}`} className="plain hover:text-white">
        {children}
      </a>
    </h2>
  );
}

export function H3({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h3 id={id} className="mt-9 mb-3 scroll-mt-24 text-[1.18rem] font-semibold text-ink">
      {children}
    </h3>
  );
}

export function Cite({ n }: { n: number | number[] }) {
  const list = Array.isArray(n) ? n : [n];
  return (
    <span className="cite">
      [
      {list.map((x, i) => (
        <span key={x}>
          <a href={`#ref-${x}`} className="plain hover:underline">
            {x}
          </a>
          {i < list.length - 1 ? ", " : ""}
        </span>
      ))}
      ]
    </span>
  );
}

export function DataTable({
  caption,
  head,
  rows,
  note,
  highlightCol,
}: {
  caption?: ReactNode;
  head: ReactNode[];
  rows: ReactNode[][];
  note?: ReactNode;
  highlightCol?: number;
}) {
  return (
    <figure className="my-7">
      {caption && <figcaption className="mb-3 text-sm font-medium text-ink">{caption}</figcaption>}
      <div className="scrollbar-thin overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full min-w-[640px] border-collapse text-left text-[0.92rem]">
          <thead>
            <tr className="border-b border-line-2 bg-surface-2">
              {head.map((h, i) => (
                <th
                  key={i}
                  className={`px-4 py-3 text-xs font-semibold tracking-wide text-ink-2 uppercase ${i === highlightCol ? "text-[#8fc3ff]" : ""}`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-line transition-colors last:border-0 hover:bg-surface-2/70">
                {r.map((c, j) => (
                  <td
                    key={j}
                    className={`px-4 py-3 align-top leading-relaxed ${j === 0 ? "font-medium text-ink" : "text-ink-2"} ${j === highlightCol ? "bg-s1/[0.05]" : ""}`}
                  >
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && <p className="mt-2 text-xs leading-relaxed text-ink-3">{note}</p>}
    </figure>
  );
}

export function ThesisFigure({
  src,
  alt,
  caption,
  width,
  height,
}: {
  src: string;
  alt: string;
  caption: ReactNode;
  width: number;
  height: number;
}) {
  return (
    <figure className="my-8">
      <div className="overflow-hidden rounded-2xl border border-line bg-white p-3">
        <Image src={src} alt={alt} width={width} height={height} className="h-auto w-full" />
      </div>
      <figcaption className="mt-3 text-center text-sm text-ink-2">{caption}</figcaption>
    </figure>
  );
}

export function StatTile({ label, value, sub, tone = "blue" }: { label: string; value: ReactNode; sub?: ReactNode; tone?: "blue" | "violet" | "aqua" | "orange" }) {
  const t = {
    blue: "from-s1/15",
    violet: "from-s7/15",
    aqua: "from-s3/15",
    orange: "from-s2/15",
  }[tone];
  return (
    <div className={`rounded-2xl border border-line bg-gradient-to-br ${t} to-surface p-4`}>
      <div className="text-xs font-medium text-ink-2">{label}</div>
      <div className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">{value}</div>
      {sub && <div className="mt-1 text-xs leading-relaxed text-ink-3">{sub}</div>}
    </div>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "crit" | "warn" | "blue" }) {
  const t = {
    neutral: "border-line-2 bg-surface-2 text-ink-2",
    good: "border-good/40 bg-good/10 text-[#53c556]",
    crit: "border-crit/40 bg-crit/10 text-[#ff8a8b]",
    warn: "border-warn/40 bg-warn/10 text-warn",
    blue: "border-s1/40 bg-s1/10 text-[#8fc3ff]",
  }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${t}`}>{children}</span>;
}
