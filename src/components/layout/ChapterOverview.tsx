import Link from "next/link";
import type { ReactNode } from "react";
import type { Chapter } from "@/lib/content";
import { Reveal } from "@/components/ui/Reveal";
import { IconArrowRight } from "@/components/ui/Icons";
import { ReadingProgress } from "./ReadingProgress";

/** Bob sahifasi: sarlavha, kirish matni, mantiqiy xarita va bo'limlar ro'yxati. */
export function ChapterOverview({
  chapter,
  intro,
  map,
  questions,
  children,
}: {
  chapter: Chapter;
  intro: ReactNode;
  map: ReactNode;
  questions: Record<string, string[]>;
  children?: ReactNode;
}) {
  return (
    <>
      <ReadingProgress />
      <main className="mx-auto max-w-5xl px-5 pt-8 pb-24 sm:px-8 lg:pt-12">
        <nav aria-label="Yo'l" className="mb-6 flex items-center gap-1.5 text-xs text-ink-3">
          <Link href="/" className="hover:text-ink-2">
            Bosh sahifa
          </Link>
          <span>/</span>
          <span className="text-ink-2">{chapter.num} bob</span>
        </nav>

        <Reveal>
          <header>
            <span className="font-mono text-sm font-semibold tracking-[0.2em] text-[#8fc3ff] uppercase">{chapter.num} bob</span>
            <h1 className="mt-3 text-[2.1rem] leading-[1.12] font-semibold tracking-tight text-ink sm:text-[2.8rem]">{chapter.title}</h1>
            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-ink-2">{intro}</p>
          </header>
        </Reveal>

        <section className="mt-12">
          <h2 className="mb-2 text-xl font-semibold text-ink">Bobning mantiqiy xaritasi</h2>
          <p className="mb-5 text-sm text-ink-2">Har bir blokni bosib, tegishli bo'limga o'tishingiz mumkin.</p>
          {map}
        </section>

        {children}

        <section className="mt-14">
          <h2 className="mb-5 text-xl font-semibold text-ink">Bo'limlar</h2>
          <div className="grid gap-4">
            {chapter.sections.map((s, i) => (
              <Reveal key={s.id} delay={i * 0.05}>
                <Link
                  href={s.href}
                  className="group grid gap-4 rounded-2xl border border-line bg-surface/80 p-5 transition-colors hover:border-s1/40 hover:bg-surface-2 md:grid-cols-[4.5rem_1fr_auto]"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-s1/30 bg-s1/10 font-mono text-lg font-semibold text-[#8fc3ff]">
                    {s.num}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-lg leading-snug font-semibold text-ink group-hover:text-white">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{s.lead}</p>
                    {questions[s.id] && (
                      <ul className="mt-3 grid gap-x-6 gap-y-1 text-[0.82rem] text-ink-3 sm:grid-cols-2">
                        {questions[s.id].map((q) => (
                          <li key={q} className="flex gap-2">
                            <span className="text-[#7db8ff]">?</span>
                            {q}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <span className="hidden items-center text-ink-3 transition-transform group-hover:translate-x-1 group-hover:text-ink md:flex">
                    <IconArrowRight size={20} />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
