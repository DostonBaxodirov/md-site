"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState, type ReactNode } from "react";
import { Button, Select, Slider } from "@/components/ui/Controls";
import { DemoCard } from "@/components/ui/Blocks";
import { IconKey, IconLock, IconUnlock } from "@/components/ui/Icons";
import { gcd, modInverse, modPow, primesBetween } from "@/lib/math";
import { fmt } from "@/lib/format";

const PRIMES = primesBetween(11, 127);
const E_CANDIDATES = [3, 5, 7, 11, 13, 17, 257, 65537];

function Row({ label, value, tone }: { label: ReactNode; value: ReactNode; tone?: "pub" | "sec" }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line py-1.5 last:border-0">
      <span className="text-ink-2">{label}</span>
      <span className={`font-mono font-semibold ${tone === "sec" ? "text-[#ff8a8b]" : tone === "pub" ? "text-[#53c556]" : "text-ink"}`}>{value}</span>
    </div>
  );
}

export function RsaDemo() {
  const [p, setP] = useState(61);
  const [q, setQ] = useState(53);
  const [eRaw, setE] = useState(17);
  const [m, setM] = useState(65);
  const [attack, setAttack] = useState(false);

  const N = p * q;
  const phi = (p - 1) * (q - 1);
  const eOptions = useMemo(() => E_CANDIDATES.filter((e) => e < phi && gcd(e, phi) === 1), [phi]);
  const e = eOptions.includes(eRaw) ? eRaw : eOptions[0];
  const d = modInverse(e, phi) ?? 0;
  const M = Math.min(m, N - 1);
  const C = modPow(M, e, N);
  const M2 = modPow(C, d, N);

  // hujumchi: faktorlash
  let f = 0;
  for (let k = 2; k * k <= N; k++)
    if (N % k === 0) {
      f = k;
      break;
    }
  const phiA = (f - 1) * (N / f - 1);
  const dA = modInverse(e, phiA) ?? 0;

  return (
    <DemoCard
      title="RSA: kichik sonlardagi to'liq misol"
      subtitle="Tub sonlar p, q va ochiq eksponenta e ni tanlang. Kalit generatsiyasi, shifrlash va deshifrlash bosqichma-bosqich hisoblanadi. So'ng hujumchi N ni faktorlasa nima bo'lishini ko'ring."
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <Select label="Tub son p" value={p} onChange={(v) => { setP(v); setAttack(false); }} options={PRIMES.filter((x) => x !== q).map((x) => ({ value: x, label: String(x) }))} />
        <Select label="Tub son q" value={q} onChange={(v) => { setQ(v); setAttack(false); }} options={PRIMES.filter((x) => x !== p).map((x) => ({ value: x, label: String(x) }))} />
        <Select label="Ochiq eksponenta e" value={e} onChange={setE} options={eOptions.map((x) => ({ value: x, label: String(x) }))} />
        <Slider label="Xabar M" value={M} min={2} max={N - 1} onChange={setM} />
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-3">
        <div className="rounded-xl border border-line bg-bg-2 p-4 text-sm">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-ink">
            <IconKey size={14} className="text-[#8fc3ff]" /> 1. Kalit generatsiyasi
          </div>
          <Row label="N = p · q" value={fmt(N)} tone="pub" />
          <Row label="φ(N) = (p−1)(q−1)" value={fmt(phi)} tone="sec" />
          <Row label="e" value={e} tone="pub" />
          <Row label={<>d = e⁻¹ mod φ(N)</>} value={fmt(d)} tone="sec" />
          <div className="mt-2 text-xs text-ink-3">
            Tekshiruv: e·d mod φ = {(e * d) % phi}. Ochiq kalit <span className="text-[#53c556]">(N, e)</span>, maxfiy{" "}
            <span className="text-[#ff8a8b]">d</span>.
          </div>
        </div>
        <div className="rounded-xl border border-line bg-bg-2 p-4 text-sm">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-ink">
            <IconLock size={14} className="text-[#8fc3ff]" /> 2. Shifrlash (ochiq kalit bilan)
          </div>
          <div className="font-mono leading-7 text-ink-2">
            C = M<sup>e</sup> mod N
            <br />= {M}
            <sup>{e}</sup> mod {fmt(N)}
            <br />= <span className="text-lg font-semibold text-ink">{fmt(C)}</span>
          </div>
        </div>
        <div className="rounded-xl border border-line bg-bg-2 p-4 text-sm">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-ink">
            <IconUnlock size={14} className="text-[#8fc3ff]" /> 3. Deshifrlash (maxfiy d bilan)
          </div>
          <div className="font-mono leading-7 text-ink-2">
            M = C<sup>d</sup> mod N
            <br />= {fmt(C)}
            <sup>{fmt(d)}</sup> mod {fmt(N)}
            <br />= <span className={`text-lg font-semibold ${M2 === M ? "text-[#53c556]" : "text-[#ff8a8b]"}`}>{fmt(M2)}</span>
            {M2 === M && <span className="ml-2 text-xs text-[#53c556]">✓ asl xabar</span>}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-crit/30 bg-crit/[0.05] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" variant="danger" onClick={() => setAttack(true)} disabled={attack}>
            Hujumchi N = {fmt(N)} ni faktorlaydi
          </Button>
          <span className="text-xs text-ink-3">Hujumchi faqat ochiq (N, e) va C ni biladi.</span>
        </div>
        <AnimatePresence>
          {attack && (
            <motion.ol
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 flex flex-col gap-1.5 font-mono text-sm text-ink-2"
            >
              {[
                <>N = {f} × {N / f} (faktorlash)</>,
                <>φ(N) = ({f}−1)({N / f}−1) = {fmt(phiA)}</>,
                <>d = {e}⁻¹ mod {fmt(phiA)} = {fmt(dA)}</>,
                <>
                  M = {fmt(C)}
                  <sup>{fmt(dA)}</sup> mod {fmt(N)} = <span className="font-semibold text-[#ff8a8b]">{fmt(modPow(C, dA, N))}</span> — xabar ochildi!
                </>,
              ].map((line, i) => (
                <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 * i }}>
                  <span className="mr-2 text-[#ff8a8b]">{i + 1}.</span>
                  {line}
                </motion.li>
              ))}
            </motion.ol>
          )}
        </AnimatePresence>
        <p className="mt-3 text-sm leading-relaxed text-ink-2">
          RSA ning butun xavfsizligi bitta qadamga — N ni faktorlashga bog&apos;liq. Shor algoritmi aynan shu qadamni kvant kompyuterda
          polinom vaqtda bajaradi (1.2-bo&apos;lim).
        </p>
      </div>
    </DemoCard>
  );
}
