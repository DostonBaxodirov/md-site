"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Button, Segmented, Select, Slider } from "@/components/ui/Controls";
import { DemoCard } from "@/components/ui/Blocks";
import { IconArrowLeft, IconArrowRight, IconEye, IconReset } from "@/components/ui/Icons";
import { isPrime, modPow, primitiveRoot } from "@/lib/math";
import { fmt } from "@/lib/format";

const COLORS = {
  common: "#f2c94c",
  aSecret: "#e5484d",
  bSecret: "#3e7bfa",
  aMix: "#ee8a45",
  bMix: "#5bb98c",
  final: "#8a5a3c",
};

const PAINT_STEPS = [
  "Ochiq rang (sariq) hammaga, jumladan tinglovchi Evaga ham ma'lum. Bu — ochiq parametrlar p va g.",
  "Alisa maxfiy qizil rangni, Bob maxfiy ko'k rangni tanlaydi. Bular — maxfiy a va b sonlari, ular hech qachon uzatilmaydi.",
  "Har biri ochiq rangga o'z maxfiy rangini aralashtiradi: Alisada to'q sariq (gᵃ mod p), Bobda yashil (gᵇ mod p) hosil bo'ladi.",
  "Aralashmalar ochiq kanal orqali almashinadi. Eva ularni ko'radi, lekin aralashmadan maxfiy rangni ajratib olish juda qiyin.",
  "Har biri olgan aralashmaga o'z maxfiy rangini qo'shadi. Natija bir xil jigarrang: (gᵇ)ᵃ = (gᵃ)ᵇ = gᵃᵇ mod p.",
];

function Blob({ color, label, size = 46, delay = 0 }: { color: string; label: string; size?: number; delay?: number }) {
  return (
    <motion.div
      className="flex flex-col items-center gap-1.5"
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.4 }}
      transition={{ type: "spring", stiffness: 260, damping: 20, delay }}
    >
      <span
        className="block rounded-full shadow-[inset_-6px_-8px_14px_rgba(0,0,0,0.25),0_8px_20px_-8px_rgba(0,0,0,0.6)]"
        style={{ width: size, height: size, background: color }}
      />
      <span className="text-center text-[0.72rem] leading-tight text-ink-2">{label}</span>
    </motion.div>
  );
}

function PaintAnalogy() {
  const [step, setStep] = useState(0);
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-3 rounded-2xl border border-line bg-bg-2 p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="text-sm font-semibold text-ink">Alisa</div>
          <div className="flex min-h-[190px] flex-col items-center gap-3">
            <AnimatePresence>
              {step >= 1 && <Blob key="as" color={COLORS.aSecret} label="maxfiy a" />}
              {step >= 2 && <Blob key="am" color={COLORS.aMix} label="ochiq + a" delay={0.1} />}
              {step >= 4 && <Blob key="af" color={COLORS.final} label="umumiy K" size={56} delay={0.2} />}
            </AnimatePresence>
          </div>
        </div>
        <div className="flex flex-col items-center gap-3 border-x border-dashed border-line-2 px-2">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-ink">
            Ochiq kanal <IconEye size={15} className="text-warn" />
          </div>
          <div className="flex min-h-[190px] flex-col items-center gap-3">
            <Blob color={COLORS.common} label="ochiq rang (p, g)" />
            <AnimatePresence>
              {step >= 3 && (
                <motion.div
                  key="ex"
                  className="flex items-center gap-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.div initial={{ x: -50 }} animate={{ x: 0 }} transition={{ duration: 0.8 }}>
                    <Blob color={COLORS.aMix} label="A →" size={34} />
                  </motion.div>
                  <motion.div initial={{ x: 50 }} animate={{ x: 0 }} transition={{ duration: 0.8 }}>
                    <Blob color={COLORS.bMix} label="← B" size={34} />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
            {step >= 3 && <span className="text-center text-[0.7rem] text-warn">Eva shularni ko&apos;radi</span>}
          </div>
        </div>
        <div className="flex flex-col items-center gap-3">
          <div className="text-sm font-semibold text-ink">Bob</div>
          <div className="flex min-h-[190px] flex-col items-center gap-3">
            <AnimatePresence>
              {step >= 1 && <Blob key="bs" color={COLORS.bSecret} label="maxfiy b" />}
              {step >= 2 && <Blob key="bm" color={COLORS.bMix} label="ochiq + b" delay={0.1} />}
              {step >= 4 && <Blob key="bf" color={COLORS.final} label="umumiy K" size={56} delay={0.2} />}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={step}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="min-h-[3.2rem] text-sm leading-relaxed text-ink-2"
        >
          <span className="mr-2 font-mono text-[#8fc3ff]">{step + 1}/5</span>
          {PAINT_STEPS[step]}
        </motion.p>
      </AnimatePresence>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          <IconArrowLeft size={14} /> Orqaga
        </Button>
        <Button size="sm" variant="primary" onClick={() => setStep((s) => Math.min(4, s + 1))} disabled={step === 4}>
          Keyingi qadam <IconArrowRight size={14} />
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setStep(0)}>
          <IconReset size={14} /> Boshidan
        </Button>
      </div>
    </div>
  );
}

const SAFE_PRIMES = (() => {
  const out: number[] = [];
  for (let p = 11; p < 5000; p++) if (isPrime(p) && isPrime((p - 1) / 2)) out.push(p);
  return out.filter((p) => [23, 47, 107, 227, 467, 983, 1907, 2879, 4919].includes(p));
})();

function NumericDH() {
  const [p, setP] = useState(23);
  const g = useMemo(() => primitiveRoot(p), [p]);
  const [a, setA] = useState(6);
  const [b, setB] = useState(15);
  const [eve, setEve] = useState<{ x: number; tries: number } | null>(null);
  const aa = Math.min(a, p - 2);
  const bb = Math.min(b, p - 2);
  const A = modPow(g, aa, p);
  const B = modPow(g, bb, p);
  const KA = modPow(B, aa, p);
  const KB = modPow(A, bb, p);

  function brute() {
    let x = 1;
    let v = g % p;
    while (v !== A && x < p) {
      v = (v * g) % p;
      x++;
    }
    setEve({ x, tries: x });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Select
          label="Xavfsiz tub son p"
          value={p}
          onChange={(v) => {
            setP(v);
            setEve(null);
          }}
          options={SAFE_PRIMES.map((x) => ({ value: x, label: `p = ${x}` }))}
        />
        <Slider label="Alisaning maxfiy a" value={aa} min={2} max={p - 2} onChange={(v) => { setA(v); setEve(null); }} />
        <Slider label="Bobning maxfiy b" value={bb} min={2} max={p - 2} onChange={setB} />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-crit/25 bg-bg-2 p-4">
          <div className="text-xs font-semibold text-ink">Alisa</div>
          <div className="mt-2 font-mono text-sm leading-7 text-ink-2">
            A = {g}
            <sup>{aa}</sup> mod {p} = <span className="font-semibold text-ink">{A}</span>
            <br />K = B<sup>a</sup> = {B}
            <sup>{aa}</sup> mod {p} = <span className="font-semibold text-[#53c556]">{KA}</span>
          </div>
        </div>
        <div className="rounded-xl border border-warn/25 bg-bg-2 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
            Ochiq kanal <IconEye size={13} className="text-warn" />
          </div>
          <div className="mt-2 font-mono text-sm leading-7 text-ink-2">
            p = {p}, g = {g}
            <br />A = {A}, B = {B}
          </div>
        </div>
        <div className="rounded-xl border border-s1/25 bg-bg-2 p-4">
          <div className="text-xs font-semibold text-ink">Bob</div>
          <div className="mt-2 font-mono text-sm leading-7 text-ink-2">
            B = {g}
            <sup>{bb}</sup> mod {p} = <span className="font-semibold text-ink">{B}</span>
            <br />K = A<sup>b</sup> = {A}
            <sup>{bb}</sup> mod {p} = <span className="font-semibold text-[#53c556]">{KB}</span>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-bg-2 p-4">
        <Button size="sm" variant="danger" onClick={brute}>
          <IconEye size={14} /> Eva: A = gˣ mod p dan x ni qidirish
        </Button>
        {eve ? (
          <span className="text-sm text-ink-2">
            {fmt(eve.tries)} ta urinishda <span className="font-mono text-ink">x = {eve.x}</span> topildi, demak{" "}
            <span className="font-mono text-ink">
              K = B<sup>x</sup> mod p = {modPow(B, eve.x, p)}
            </span>
            . Kichik p da bu oson — real tizimlarda p ≈ 2³⁰⁷² va bunday qidiruv imkonsiz.
          </span>
        ) : (
          <span className="text-sm text-ink-3">Diskret logarifmni to&apos;liq tanlash usulida topishga urinib ko&apos;ring.</span>
        )}
      </div>
    </div>
  );
}

export function DiffieHellmanDemo() {
  const [tab, setTab] = useState<"paint" | "num">("paint");
  return (
    <DemoCard
      title="Diffie-Hellman kalit almashinuvi"
      subtitle="Avval bo'yoq analogiyasi orqali g'oyani ko'ring, so'ng haqiqiy modulli arifmetika bilan sonlarni o'zgartirib sinab ko'ring."
    >
      <div className="mb-5">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: "paint", label: "Bo'yoq analogiyasi" },
            { value: "num", label: "Raqamli misol" },
          ]}
        />
      </div>
      {tab === "paint" ? <PaintAnalogy /> : <NumericDH />}
    </DemoCard>
  );
}
