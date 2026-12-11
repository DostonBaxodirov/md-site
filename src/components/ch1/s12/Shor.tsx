"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState, type ReactNode } from "react";
import { Button, Segmented, Select } from "@/components/ui/Controls";
import { DemoCard } from "@/components/ui/Blocks";
import { IconArrowRight, IconCheck, IconReset, IconShuffle, IconX } from "@/components/ui/Icons";
import { convergents, gcd, modPow, multiplicativeOrder } from "@/lib/math";
import { fmt } from "@/lib/format";

const NS = [15, 21, 33, 35, 39, 51, 55, 57, 65, 77, 85, 91, 119, 143];

function analyse(N: number, a: number) {
  const g = gcd(a, N);
  if (g !== 1) return { g, r: null, half: null, ok: false, p: g, q: N / g, lucky: true };
  const r = multiplicativeOrder(a, N)!;
  const half = r % 2 === 0 ? modPow(a, r / 2, N) : null;
  const ok = half !== null && half !== N - 1;
  return { g, r, half, ok, p: ok ? gcd(half! - 1, N) : null, q: ok ? gcd(half! + 1, N) : null, lucky: false };
}

function StepCard({ i, active, title, children, tone }: { i: number; active: boolean; title: string; children: ReactNode; tone?: "good" | "bad" }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      className={`relative rounded-xl border p-4 pl-14 ${
        tone === "good" ? "border-good/40 bg-good/[0.06]" : tone === "bad" ? "border-crit/40 bg-crit/[0.06]" : active ? "border-s1/40 bg-s1/[0.06]" : "border-line bg-bg-2"
      }`}
    >
      <span className="absolute top-4 left-4 flex h-7 w-7 items-center justify-center rounded-full bg-s1/20 font-mono text-sm font-semibold text-[#8fc3ff]">{i}</span>
      <div className="mb-1.5 text-sm font-semibold text-ink">{title}</div>
      <div className="text-sm leading-relaxed text-ink-2">{children}</div>
    </motion.div>
  );
}

export function ShorStepper() {
  const [N, setN] = useState(15);
  const [a, setA] = useState(7);
  const [step, setStep] = useState(1);
  const A = Math.min(a, N - 2);
  const res = analyse(N, A);

  const stats = useMemo(() => {
    let tot = 0;
    let good = 0;
    for (let x = 2; x <= N - 2; x++) {
      if (gcd(x, N) !== 1) continue;
      tot++;
      if (analyse(N, x).ok) good++;
    }
    return { tot, good };
  }, [N]);

  const maxStep = res.lucky ? 1 : res.ok ? 4 : 3;
  const seq = res.r ? Array.from({ length: res.r + 1 }, (_, x) => modPow(A, x, N)) : [];

  return (
    <DemoCard
      title="Shor algoritmi bosqichma-bosqich"
      subtitle="N ni va tasodifiy a ni tanlang, so'ng qadamlarni birma-bir oching. Faqat 2-qadam (davr topish) kvant kompyuterni talab qiladi — qolganlari oddiy klassik hisob."
    >
      <div className="mb-5 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Select label="Faktorlanadigan son N" value={N} onChange={(v) => { setN(v); setStep(1); }} options={NS.map((n) => ({ value: n, label: `N = ${n}` }))} />
        <Select
          label="Tasodifiy a"
          value={A}
          onChange={(v) => { setA(v); setStep(1); }}
          options={Array.from({ length: N - 3 }, (_, i) => i + 2).map((x) => ({ value: x, label: `a = ${x}${gcd(x, N) > 1 ? " (EKUB > 1)" : ""}` }))}
        />
        <Button
          size="sm"
          onClick={() => {
            setA(2 + Math.floor(Math.random() * (N - 3)));
            setStep(1);
          }}
        >
          <IconShuffle size={14} /> Tasodifiy
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        <StepCard i={1} active={step === 1} title="a ni tanlash va EKUB(a, N) ni tekshirish" tone={res.lucky ? "good" : undefined}>
          <span className="font-mono text-ink">
            EKUB({A}, {N}) = {res.g}
          </span>
          {res.lucky ? (
            <>
              {" "}
              — omad! a ning o&apos;zi N bilan umumiy bo&apos;luvchiga ega:{" "}
              <span className="font-mono font-semibold text-ink">
                {N} = {res.p} × {res.q}
              </span>
              . Katta N da bunday omad deyarli imkonsiz.
            </>
          ) : (
            <> — a va N o&apos;zaro tub, davom etamiz.</>
          )}
        </StepCard>

        <AnimatePresence>
          {step >= 2 && !res.lucky && (
            <StepCard key="s2" i={2} active={step === 2} title="Davr r ni topish — kvant qism (QFT)">
              <div className="mb-2 flex flex-wrap gap-1.5 font-mono text-xs">
                {seq.map((v, x) => (
                  <motion.span
                    key={x}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: x * 0.06 }}
                    className={`rounded-md border px-1.5 py-0.5 ${x === res.r ? "border-s3/60 bg-s3/15 text-ink" : "border-line text-ink-2"}`}
                  >
                    {A}
                    <sup>{x}</sup>≡{v}
                  </motion.span>
                ))}
              </div>
              Eng kichik r: <span className="font-mono font-semibold text-ink">{A}</span>
              <sup>{res.r}</sup> ≡ 1 (mod {N}) ⇒ <span className="font-mono font-semibold text-ink">r = {res.r}</span>. Katta N da klassik usul bu
              ketma-ketlikni hisoblab ulgurmaydi — kvant kompyuter davrni QFT va o&apos;lchash orqali topadi.
            </StepCard>
          )}
          {step >= 3 && !res.lucky && (
            <StepCard key="s3" i={3} active={step === 3} title="Shartlarni tekshirish: r juft va a^(r/2) ≢ −1 (mod N)" tone={res.ok ? undefined : "bad"}>
              <div className="font-mono text-ink">
                r = {res.r} → {res.r! % 2 === 0 ? "juft ✓" : "toq ✗"}
                {res.half !== null && (
                  <>
                    <br />
                    {A}
                    <sup>{res.r! / 2}</sup> mod {N} = {res.half} {res.half === N - 1 ? `= N − 1 ≡ −1 ✗` : "≢ −1 ✓"}
                  </>
                )}
              </div>
              {!res.ok && (
                <div className="mt-2 flex items-center gap-2 text-[#ff8a8b]">
                  <IconX size={15} /> Bu a mos kelmadi — boshqa tasodifiy a tanlanadi. RSA moduli uchun muvaffaqiyat ehtimolligi har urinishda kamida 1/2.
                </div>
              )}
            </StepCard>
          )}
          {step >= 4 && res.ok && (
            <StepCard key="s4" i={4} active={step === 4} title="Bo'luvchilarni EKUB orqali olish" tone="good">
              <div className="font-mono leading-7 text-ink">
                ({res.half} − 1)({res.half} + 1) = {res.half! - 1} · {res.half! + 1} ≡ 0 (mod {N})
                <br />
                p = EKUB({res.half! - 1}, {N}) = <span className="font-semibold text-[#53c556]">{res.p}</span>, q = EKUB({res.half! + 1}, {N}) ={" "}
                <span className="font-semibold text-[#53c556]">{res.q}</span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-[#53c556]">
                <IconCheck size={15} /> {res.p} × {res.q} = {N} — N faktorlandi, RSA maxfiy kaliti endi hisoblanadi.
              </div>
            </StepCard>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button size="sm" variant="primary" disabled={step >= maxStep} onClick={() => setStep((s) => s + 1)}>
            Keyingi qadam <IconArrowRight size={14} />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setStep(1)}>
            <IconReset size={14} /> Boshidan
          </Button>
        </div>
        <span className="text-xs text-ink-3">
          N = {N} uchun mos a lar ulushi:{" "}
          <span className="font-mono text-ink">
            {stats.good}/{stats.tot} = {fmt((stats.good / stats.tot) * 100, 0)}%
          </span>
        </span>
      </div>
    </DemoCard>
  );
}

/* ───────────────────────── QFT spektri va uzluksiz kasrlar ───────────────────────── */

const PRESETS = [
  { N: 15, a: 7, Q: 256 },
  { N: 21, a: 2, Q: 512 },
  { N: 33, a: 5, Q: 2048 },
];

export function QftSpectrum() {
  const [pi, setPi] = useState(1);
  const { N, a, Q } = PRESETS[pi];
  const r = multiplicativeOrder(a, N)!;
  const Mterms = Math.floor((Q - 1) / r) + 1;
  const probs = useMemo(() => {
    const out: number[] = [];
    for (let y = 0; y < Q; y++) {
      const den = Math.sin((Math.PI * r * y) / Q);
      const num = Math.sin((Math.PI * Mterms * r * y) / Q);
      const amp2 = Math.abs(den) < 1e-12 ? Mterms * Mterms : (num * num) / (den * den);
      out.push(amp2 / (Q * Mterms));
    }
    return out;
  }, [Q, r, Mterms]);
  const pmax = Math.max(...probs);
  const [measured, setMeasured] = useState<number | null>(null);

  const peaks = useMemo(() => {
    const list: number[] = [];
    for (let s = 0; s < r; s++) {
      const c = Math.round((s * Q) / r);
      let best = c;
      for (let d = -2; d <= 2; d++) {
        const y = (c + d + Q) % Q;
        if (probs[y] > probs[best]) best = y;
      }
      list.push(best);
    }
    return list;
  }, [probs, r, Q]);

  function measure() {
    let u = Math.random();
    for (let y = 0; y < Q; y++) {
      u -= probs[y];
      if (u <= 0) {
        setMeasured(y);
        return;
      }
    }
    setMeasured(Q - 1);
  }

  const W = 640;
  const H = 210;
  const pad = 30;
  const x = (y: number) => pad + (y / Q) * (W - pad - 8);
  const yv = (p: number) => H - 24 - (p / pmax) * (H - 40);
  let path = `M${x(0)},${H - 24}`;
  for (let y = 0; y < Q; y++) path += `L${x(y).toFixed(2)},${yv(probs[y]).toFixed(2)}`;
  path += `L${x(Q - 1)},${H - 24}Z`;

  let cf: { terms: number[]; candidate: number | null; s: number | null } | null = null;
  if (measured !== null) {
    const { terms, convs } = convergents(measured, Q);
    const ok = convs.filter((c) => c.q < N);
    const last = ok[ok.length - 1];
    cf = { terms, candidate: last ? last.q : null, s: last ? last.p : null };
  }

  return (
    <DemoCard
      title="QFT dan keyingi o'lchash ehtimolliklari"
      subtitle="Birinchi registr Q holatdan iborat. QFT dan so'ng o'lchash natijasi y deyarli har doim Q/r ning karralisi yaqinida chiqadi. Uzluksiz kasrlar y/Q dan s/r ni tiklaydi."
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <Segmented
          value={pi}
          onChange={(v) => {
            setPi(v);
            setMeasured(null);
          }}
          options={PRESETS.map((p, i) => ({ value: i, label: `N=${p.N}, a=${p.a}` }))}
        />
        <Button variant="primary" size="sm" onClick={measure}>
          Registrni o&apos;lchash
        </Button>
      </div>
      <div className="overflow-hidden rounded-xl border border-line bg-bg-2 p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`QFT ehtimolliklari, r = ${r}, Q = ${Q}`}>
          <line x1={pad} x2={W - 8} y1={H - 24} y2={H - 24} stroke="var(--color-axis)" />
          {peaks.map((p, i) => (
            <text key={i} x={x(p)} y={H - 8} textAnchor="middle" className="fill-ink-3 text-[9.5px]">
              {p}
            </text>
          ))}
          <motion.path key={pi} d={path} fill="var(--color-s1)" fillOpacity={0.55} stroke="var(--color-s1)" strokeWidth={1} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
          {measured !== null && (
            <motion.g key={measured} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
              <line x1={x(measured)} x2={x(measured)} y1={10} y2={H - 24} stroke="var(--color-s2)" strokeWidth={2} />
              <circle cx={x(measured)} cy={10} r={5} fill="var(--color-s2)" />
              <text x={x(measured) + (measured > Q * 0.8 ? -8 : 8)} y={14} textAnchor={measured > Q * 0.8 ? "end" : "start"} className="fill-ink text-[11px] font-semibold">
                y = {measured}
              </text>
            </motion.g>
          )}
        </svg>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-line bg-bg-2 p-3 text-sm">
          <div className="text-xs text-ink-3">Parametrlar</div>
          <div className="mt-1 font-mono text-ink-2">
            Q = 2<sup>{Math.log2(Q)}</sup> = {Q} ≥ N²
            <br />
            haqiqiy davr r = {r}
            <br />
            Q/r = {fmt(Q / r, 2)}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-bg-2 p-3 text-sm md:col-span-2">
          <div className="text-xs text-ink-3">Uzluksiz kasrlar bilan tiklash</div>
          {cf ? (
            <div className="mt-1 font-mono text-ink-2">
              y/Q = {measured}/{Q} = [{cf.terms.join("; ")}]
              <br />
              maxraji N dan kichik eng yaxshi yaqinlashish: <span className="text-ink">{cf.s}/{cf.candidate}</span>
              <br />
              {cf.candidate === r ? (
                <span className="text-[#53c556]">✓ r = {r} topildi</span>
              ) : measured === 0 ? (
                <span className="text-warn">y = 0 — foydasiz natija, qayta o&apos;lchash kerak</span>
              ) : cf.candidate && r % cf.candidate === 0 ? (
                <span className="text-warn">
                  r&apos; = {cf.candidate} — r ning bo&apos;luvchisi (s va r umumiy ko&apos;paytuvchiga ega). Bir necha o&apos;lchash natijasining EKUKi r ni beradi.
                </span>
              ) : (
                <span className="text-warn">Davr topilmadi — qayta o&apos;lchanadi</span>
              )}
            </div>
          ) : (
            <div className="mt-1 text-ink-3">&quot;Registrni o&apos;lchash&quot; tugmasini bosing.</div>
          )}
        </div>
      </div>
    </DemoCard>
  );
}
