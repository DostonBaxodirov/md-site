"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/Controls";
import { IconArrowRight, IconCheck, IconReset, IconX } from "@/components/ui/Icons";

export type QuizQuestion = {
  q: string;
  options: string[];
  correct: number;
  why: string;
  href: string;
  section: string;
};

export function Quiz({ questions: QUESTIONS, chapter }: { questions: QuizQuestion[]; chapter: string }) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => QUESTIONS.map(() => null));
  const [done, setDone] = useState(false);
  const reduce = useReducedMotion();

  const q = QUESTIONS[i];
  const picked = answers[i];
  const score = answers.filter((a, k) => a === QUESTIONS[k].correct).length;
  const answered = answers.filter((a) => a !== null).length;

  function pick(k: number) {
    if (picked !== null) return;
    setAnswers((a) => a.map((v, idx) => (idx === i ? k : v)));
  }
  function next() {
    if (i < QUESTIONS.length - 1) setI(i + 1);
    else setDone(true);
  }
  function restart() {
    setAnswers(QUESTIONS.map(() => null));
    setI(0);
    setDone(false);
  }

  const pct = Math.round((score / QUESTIONS.length) * 100);
  const verdict =
    pct >= 90 ? `A'lo! ${chapter} mazmunini yaxshi o'zlashtirgansiz.` : pct >= 70 ? "Yaxshi natija. Xato qilingan savollarni ko'rib chiqing." : "Bo'limlarni yana bir bor ko'rib chiqishni tavsiya qilamiz.";

  return (
    <section className="my-8 overflow-hidden rounded-2xl border border-line-2 bg-surface" aria-label={`${chapter} bo'yicha test`}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-gradient-to-r from-surface-2 to-surface px-5 py-4">
        <div>
          <h3 className="text-[1.05rem] font-semibold text-ink">O'zingizni tekshiring: {QUESTIONS.length} ta savol</h3>
          <p className="mt-0.5 text-sm text-ink-2">Javobni tanlang — darhol izoh va tegishli bo'limga havola chiqadi.</p>
        </div>
        <div className="font-mono text-sm text-ink-2">
          {done ? "Yakunlandi" : `${i + 1} / ${QUESTIONS.length}`}
        </div>
      </header>
      <div className="h-1 bg-surface-3">
        <motion.div
          className="h-full bg-s1"
          initial={false}
          animate={{ width: `${((done ? QUESTIONS.length : answered) / QUESTIONS.length) * 100}%` }}
          transition={{ duration: reduce ? 0 : 0.3 }}
        />
      </div>

      <div className="p-5">
        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: reduce ? 0 : 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: reduce ? 0 : -16 }}
              transition={{ duration: reduce ? 0 : 0.22 }}
            >
              <div className="mb-1 font-mono text-xs text-ink-3">{q.section}-bo'lim</div>
              <p className="text-[1.05rem] leading-relaxed font-medium text-ink">{q.q}</p>
              <div className="mt-4 grid gap-2" role="radiogroup" aria-label="Javob variantlari">
                {q.options.map((o, k) => {
                  const isPicked = picked === k;
                  const isCorrect = k === q.correct;
                  const show = picked !== null;
                  const state = show ? (isCorrect ? "correct" : isPicked ? "wrong" : "idle") : "open";
                  return (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={isPicked}
                      disabled={show}
                      onClick={() => pick(k)}
                      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-left text-[0.95rem] transition-colors ${
                        state === "correct"
                          ? "border-good/50 bg-good/10 text-ink"
                          : state === "wrong"
                            ? "border-crit/50 bg-crit/10 text-ink"
                            : state === "idle"
                              ? "border-line bg-bg-2 text-ink-3"
                              : "border-line bg-bg-2 text-ink-2 hover:border-s1/50 hover:bg-surface-2 hover:text-ink"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs ${
                          state === "correct"
                            ? "border-good bg-good text-white"
                            : state === "wrong"
                              ? "border-crit bg-crit text-white"
                              : "border-line-2 text-ink-3"
                        }`}
                      >
                        {state === "correct" ? <IconCheck size={13} /> : state === "wrong" ? <IconX size={13} /> : "ABCD"[k]}
                      </span>
                      <span>{o}</span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence>
                {picked !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mt-4 rounded-xl border p-4 ${picked === q.correct ? "border-good/40 bg-good/[0.07]" : "border-warn/40 bg-warn/[0.07]"}`}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                      {picked === q.correct ? <IconCheck size={16} className="text-good" /> : <IconX size={16} className="text-crit" />}
                      {picked === q.correct ? "To'g'ri!" : `Noto'g'ri. To'g'ri javob: ${"ABCD"[q.correct]}`}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{q.why}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <Link href={q.href} className="plain text-sm text-[#8fc3ff] hover:underline">
                        {q.section}-bo'limda batafsil →
                      </Link>
                      <Button variant="primary" size="sm" onClick={next}>
                        {i < QUESTIONS.length - 1 ? "Keyingi savol" : "Natijani ko'rish"} <IconArrowRight size={14} />
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="flex flex-wrap items-center gap-6">
                <ScoreRing value={score} total={QUESTIONS.length} />
                <div className="min-w-0 flex-1">
                  <div className="text-2xl font-semibold text-ink">
                    {score} / {QUESTIONS.length} to'g'ri
                  </div>
                  <p className="mt-1 text-ink-2">{verdict}</p>
                  <Button className="mt-3" size="sm" onClick={restart}>
                    <IconReset size={14} /> Qayta topshirish
                  </Button>
                </div>
              </div>
              {score < QUESTIONS.length && (
                <div className="mt-6">
                  <div className="mb-2 text-sm font-semibold text-ink">Takrorlash uchun:</div>
                  <ul className="bare space-y-1.5">
                    {QUESTIONS.map((qq, k) =>
                      answers[k] !== qq.correct ? (
                        <li key={k} className="flex flex-wrap items-baseline gap-x-2 text-sm">
                          <IconX size={13} className="shrink-0 translate-y-0.5 text-crit" />
                          <span className="text-ink-2">{qq.q}</span>
                          <Link href={qq.href} className="plain text-[#8fc3ff] hover:underline">
                            {qq.section}-bo'lim →
                          </Link>
                        </li>
                      ) : null,
                    )}
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function ScoreRing({ value, total }: { value: number; total: number }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  const frac = value / total;
  const color = frac >= 0.7 ? "var(--color-good)" : frac >= 0.4 ? "var(--color-warn)" : "var(--color-crit)";
  return (
    <svg width={110} height={110} viewBox="0 0 110 110" role="img" aria-label={`${value} / ${total}`}>
      <circle cx={55} cy={55} r={r} fill="none" stroke="var(--color-surface-3)" strokeWidth={10} />
      <motion.circle
        cx={55}
        cy={55}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={10}
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c * (1 - frac) }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        transform="rotate(-90 55 55)"
      />
      <text x={55} y={55} dy="0.35em" textAnchor="middle" className="fill-ink text-[22px] font-semibold">
        {Math.round(frac * 100)}%
      </text>
    </svg>
  );
}
