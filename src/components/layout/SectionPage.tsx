import Link from "next/link";
import type { ReactNode } from "react";
import { sectionNeighbors } from "@/lib/content";
import { references } from "@/lib/references";
import { IconArrowLeft, IconArrowRight, IconClock, IconSpark } from "@/components/ui/Icons";
import { ReadingProgress } from "./ReadingProgress";
import { Toc, type TocItem } from "./Toc";

export function SectionPage({
  href,
  toc,
  refs,
  readMinutes,
  demos,
  formulas,
  children,
}: {
  href: string;
  toc: TocItem[];
  refs?: number[];
  readMinutes: number;
  demos?: number;
  formulas?: string;
  children: ReactNode;
}) {
  const { chapter, prev, next, current } = sectionNeighbors(href);
  const sortedRefs = refs ? [...new Set(refs)].sort((a, b) => a - b) : [];

  return (
    <>
      <ReadingProgress />
      <div className="mx-auto flex max-w-[86rem] gap-10 px-5 pt-8 pb-24 sm:px-8 lg:pt-12">
        <article className="min-w-0 flex-1">
          <div className="mx-auto max-w-3xl">
            {/* Sarlavha */}
            <nav aria-label="Yo'l" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-ink-3">
              <Link href="/" className="hover:text-ink-2">
                Bosh sahifa
              </Link>
              <span>/</span>
              <Link href={chapter.href} className="hover:text-ink-2">
                {chapter.num} bob
              </Link>
              <span>/</span>
              <span className="text-ink-2">{current?.num}</span>
            </nav>
            <header className="mb-10">
              <div className="mb-4 flex items-center gap-3">
                <span className="rounded-xl border border-s1/30 bg-s1/10 px-3 py-1 font-mono text-sm font-semibold text-[#8fc3ff]">
                  {current?.num === "✓" ? `${chapter.num} bob` : current?.num}
                </span>
                <span className="h-px flex-1 bg-gradient-to-r from-line-2 to-transparent" />
              </div>
              <h1 className="text-[2rem] leading-[1.15] font-semibold tracking-tight text-ink sm:text-[2.45rem]">{current?.title}</h1>
              {current?.lead && <p className="mt-4 text-lg leading-relaxed text-ink-2">{current.lead}</p>}
              <div className="mt-6 flex flex-wrap gap-2 text-xs text-ink-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1">
                  <IconClock size={13} /> ~{readMinutes} daqiqa o'qish
                </span>
                {demos ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1">
                    <IconSpark size={13} /> {demos} ta interaktiv demo
                  </span>
                ) : null}
                {formulas && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1">
                    <span className="font-serif italic">ƒ</span> formulalar {formulas}
                  </span>
                )}
              </div>
            </header>

            <div className="prose-uz">{children}</div>

            {sortedRefs.length > 0 && (
              <section className="mt-16 border-t border-line pt-8">
                <h2 className="mb-4 text-base font-semibold text-ink">Bo'limda iqtibos keltirilgan manbalar</h2>
                <ol className="flex flex-col gap-2 text-sm leading-relaxed text-ink-3">
                  {sortedRefs.map((n) => (
                    <li key={n} id={`ref-${n}`} className="flex scroll-mt-24 gap-3 rounded-lg px-2 py-1 target:bg-s1/10 target:text-ink-2">
                      <span className="w-8 shrink-0 text-right font-mono text-[#7db8ff]">[{n}]</span>
                      <span>{references[n - 1]}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Oldingi / keyingi */}
            <nav aria-label="Bo'limlar orasida" className="mt-14 grid gap-3 sm:grid-cols-2">
              {prev ? (
                <Link
                  href={prev.href}
                  className="group rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-s1/40 hover:bg-surface-2"
                >
                  <span className="flex items-center gap-1.5 text-xs text-ink-3">
                    <IconArrowLeft size={14} /> Oldingi
                  </span>
                  <span className="mt-1 block font-medium text-ink group-hover:text-white">
                    {prev.num && <span className="mr-1.5 font-mono text-[#8fc3ff]">{prev.num}</span>}
                    {prev.short}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link
                  href={next.href}
                  className="group rounded-2xl border border-line bg-surface p-4 text-right transition-colors hover:border-s1/40 hover:bg-surface-2"
                >
                  <span className="flex items-center justify-end gap-1.5 text-xs text-ink-3">
                    Keyingi <IconArrowRight size={14} />
                  </span>
                  <span className="mt-1 block font-medium text-ink group-hover:text-white">
                    {next.num && <span className="mr-1.5 font-mono text-[#8fc3ff]">{next.num}</span>}
                    {next.short}
                  </span>
                </Link>
              )}
            </nav>
          </div>
        </article>

        <aside className="hidden w-60 shrink-0 xl:block">
          <div className="scrollbar-thin sticky top-10 max-h-[calc(100vh-5rem)] overflow-y-auto pb-6">
            <Toc items={toc} />
          </div>
        </aside>
      </div>
    </>
  );
}
