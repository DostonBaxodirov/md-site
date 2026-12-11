import katex from "katex";
import type { ReactNode } from "react";

/** KaTeX ifoda. `tex` — LaTeX satri (String.raw bilan yozish qulay). */
export function M({ tex, display = false, className }: { tex: string; display?: boolean; className?: string }) {
  const html = katex.renderToString(tex, {
    displayMode: display,
    throwOnError: false,
    strict: "ignore",
    output: "htmlAndMathml",
  });
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export type Symbol = { s: string; d: ReactNode };

/** Raqamlangan formula bloki va belgilar izohi. */
export function Formula({
  n,
  tex,
  title,
  symbols,
  children,
}: {
  n?: string;
  tex: string;
  title?: string;
  symbols?: Symbol[];
  children?: ReactNode;
}) {
  return (
    <figure className="my-7 overflow-hidden rounded-2xl border border-line bg-surface/80 shadow-[0_0_0_1px_rgba(51,140,237,0.04),0_20px_50px_-30px_rgba(51,140,237,0.35)]">
      {(title || n) && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2.5">
          <span className="text-[0.8rem] font-medium tracking-wide text-ink-3 uppercase">{title ?? "Formula"}</span>
          {n && (
            <span className="rounded-full border border-s1/30 bg-s1/10 px-2.5 py-0.5 font-mono text-xs text-[#8fc3ff]">
              ({n})
            </span>
          )}
        </div>
      )}
      <div className="px-5 py-5 text-center text-[1.15rem]">
        <M tex={tex} display />
      </div>
      {symbols && symbols.length > 0 && (
        <dl className="grid gap-x-6 gap-y-2 border-t border-line bg-bg-2/60 px-5 py-4 text-[0.92rem] sm:grid-cols-2">
          {symbols.map((sym, i) => (
            <div key={i} className="flex gap-3">
              <dt className="min-w-[3.2rem] shrink-0 text-right">
                <M tex={sym.s} />
              </dt>
              <dd className="text-ink-2">— {sym.d}</dd>
            </div>
          ))}
        </dl>
      )}
      {children && <figcaption className="border-t border-line px-5 py-3.5 text-[0.95rem] leading-relaxed text-ink-2">{children}</figcaption>}
    </figure>
  );
}
