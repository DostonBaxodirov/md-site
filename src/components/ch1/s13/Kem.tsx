"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ml_kem1024, ml_kem512, ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { x25519 } from "@noble/curves/ed25519.js";
import { sha3_256 } from "@noble/hashes/sha3.js";
import { Button, Segmented, Toggle } from "@/components/ui/Controls";
import { DemoCard } from "@/components/ui/Blocks";
import { IconArrowRight, IconCheck, IconKey, IconLock, IconPlay, IconReset, IconUnlock, IconX } from "@/components/ui/Icons";
import { fmt, toHex } from "@/lib/format";

const PARAMS = {
  512: { kem: ml_kem512, ek: 800, dk: 1632, c: 768, cat: 1 },
  768: { kem: ml_kem768, ek: 1184, dk: 2400, c: 1088, cat: 3 },
  1024: { kem: ml_kem1024, ek: 1568, dk: 3168, c: 1568, cat: 5 },
} as const;
type ParamKey = keyof typeof PARAMS;

/* ───────────────────────── KEM oqimi animatsiyasi ───────────────────────── */

const FLOW = [
  { side: "R", title: "KeyGen()", text: "Qabul qiluvchi (ek, dk) kalit juftini yaratadi.", out: "(ek, dk)" },
  { side: "→", title: "ek ni yuborish", text: "Inkapsulyatsiya kaliti ochiq kanal orqali jo'natuvchiga boradi.", out: "ek" },
  { side: "S", title: "Encaps(ek)", text: "Jo'natuvchi tasodifiy umumiy kalit K va shifrmatn c ni hosil qiladi.", out: "(K, c)" },
  { side: "←", title: "c ni qaytarish", text: "Shifrmatn qabul qiluvchiga qaytariladi. K hech qachon uzatilmaydi.", out: "c" },
  { side: "R", title: "Decaps(dk, c)", text: "Qabul qiluvchi maxfiy dk bilan xuddi shu K ni tiklaydi.", out: "K" },
  { side: "=", title: "Umumiy kalit", text: "Ikkala tomonda bir xil 32 baytli K — endi AES-256-GCM bilan ma'lumot shifrlanadi.", out: "K = K" },
];

export function KemFlow() {
  const [p, setP] = useState<ParamKey>(768);
  const [step, setStep] = useState(-1);
  const timer = useRef<number | null>(null);
  const P = PARAMS[p];

  function play() {
    if (timer.current) window.clearInterval(timer.current);
    setStep(0);
    let s = 0;
    timer.current = window.setInterval(() => {
      s++;
      setStep(s);
      if (s >= FLOW.length - 1 && timer.current) window.clearInterval(timer.current);
    }, 1100);
  }
  useEffect(() => () => {
    if (timer.current) window.clearInterval(timer.current);
  }, []);

  const size = (i: number) => (i === 1 ? `${fmt(P.ek)} B` : i === 3 ? `${fmt(P.c)} B` : null);

  return (
    <DemoCard
      title="KEM = (KeyGen, Encaps, Decaps)"
      subtitle="Kalit almashinuvi ikki xabardan iborat: qabul qiluvchidan ek, jo'natuvchidan c. O'lchamlar FIPS 203 bo'yicha."
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <Segmented
          label="Parametrlar to'plami"
          value={p}
          onChange={setP}
          options={[
            { value: 512, label: "ML-KEM-512" },
            { value: 768, label: "ML-KEM-768" },
            { value: 1024, label: "ML-KEM-1024" },
          ]}
        />
        <div className="flex gap-2">
          <Button size="sm" variant="primary" onClick={play}>
            <IconPlay size={14} /> Animatsiyani boshlash
          </Button>
          <Button size="sm" onClick={() => setStep((s) => Math.min(FLOW.length - 1, s + 1))}>
            Qadam <IconArrowRight size={14} />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setStep(-1)}>
            <IconReset size={14} />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_1.2fr_1fr] gap-2 rounded-xl border border-line bg-bg-2 p-4">
        <div className="text-center text-sm font-semibold text-ink">
          Qabul qiluvchi
          <div className="text-xs font-normal text-ink-3">(masalan, TLS mijozi)</div>
        </div>
        <div className="text-center text-xs text-ink-3">ochiq kanal</div>
        <div className="text-center text-sm font-semibold text-ink">
          Jo&apos;natuvchi
          <div className="text-xs font-normal text-ink-3">(masalan, TLS server)</div>
        </div>
        {FLOW.map((f, i) => {
          const on = step >= i;
          const cur = step === i;
          const box = (
            <motion.div
              animate={{ opacity: on ? 1 : 0.18, scale: cur ? 1.03 : 1 }}
              className={`rounded-lg border px-3 py-2 text-center ${cur ? "border-s1 bg-s1/15" : "border-line bg-surface"}`}
            >
              <div className="font-mono text-sm font-semibold text-ink">{f.title}</div>
              <div className="font-mono text-xs text-[#8fc3ff]">→ {f.out}</div>
            </motion.div>
          );
          if (f.side === "R")
            return (
              <div key={i} className="contents">
                {box}
                <div />
                <div />
              </div>
            );
          if (f.side === "S")
            return (
              <div key={i} className="contents">
                <div />
                <div />
                {box}
              </div>
            );
          if (f.side === "=")
            return (
              <div key={i} className="col-span-3">
                <motion.div
                  animate={{ opacity: on ? 1 : 0.18 }}
                  className={`mt-1 flex items-center justify-center gap-3 rounded-lg border px-3 py-2 ${on ? "border-good/50 bg-good/10" : "border-line"}`}
                >
                  <IconKey size={16} className="text-[#53c556]" />
                  <span className="font-mono text-sm text-ink">K (32 B) = K (32 B)</span>
                  <IconKey size={16} className="text-[#53c556]" />
                </motion.div>
              </div>
            );
          const right = f.side === "→";
          return (
            <div key={i} className="contents">
              <div />
              <div className="relative flex h-12 items-center">
                <div className="h-px w-full bg-line-2" />
                <AnimatePresence>
                  {on && (
                    <motion.div
                      key={`${i}-${p}`}
                      className="absolute top-1/2 -translate-y-1/2"
                      initial={{ left: right ? "0%" : "85%" }}
                      animate={{ left: right ? "85%" : "0%" }}
                      transition={{ duration: cur ? 0.9 : 0, ease: "easeInOut" }}
                    >
                      <span className="rounded-md border border-s1/50 bg-s1/20 px-2 py-0.5 font-mono text-xs whitespace-nowrap text-ink">
                        {f.out}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 font-mono text-[0.7rem] text-ink-3">{size(i)}</span>
                <span className={`absolute top-1/2 -translate-y-1/2 text-ink-3 ${right ? "right-0" : "left-0"}`}>{right ? "▶" : "◀"}</span>
              </div>
              <div />
            </div>
          );
        })}
      </div>
      <p className="mt-3 min-h-[2.6rem] text-sm leading-relaxed text-ink-2">
        {step >= 0 ? (
          <>
            <span className="mr-2 font-mono text-[#8fc3ff]">
              {step + 1}/{FLOW.length}
            </span>
            {FLOW[step].text}
          </>
        ) : (
          "Animatsiyani boshlang yoki qadamlab o'ting."
        )}
      </p>
      <div className="mt-2 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        {[
          ["ek", P.ek],
          ["dk (maxfiy)", P.dk],
          ["c", P.c],
          ["K", 32],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-line bg-bg-2 px-3 py-2">
            <div className="text-xs text-ink-3">{k}</div>
            <div className="tabular font-mono font-semibold text-ink">{fmt(Number(v))} B</div>
          </div>
        ))}
      </div>
    </DemoCard>
  );
}

/* ───────────────────────── Haqiqiy ML-KEM brauzerda ───────────────────────── */

function HexBox({ label, data, tone, max = 40 }: { label: ReactNode; data: Uint8Array | null; tone?: "good" | "bad" | "secret"; max?: number }) {
  const color = tone === "good" ? "text-[#53c556]" : tone === "bad" ? "text-[#ff8a8b]" : tone === "secret" ? "text-[#ffb27a]" : "text-ink-2";
  return (
    <div className="min-w-0 rounded-lg border border-line bg-bg-2 px-3 py-2">
      <div className="flex items-center justify-between gap-2 text-xs text-ink-3">
        <span>{label}</span>
        {data && <span className="tabular font-mono">{fmt(data.length)} B</span>}
      </div>
      <div className={`mt-1 truncate font-mono text-xs ${color}`}>{data ? `${toHex(data, max)}${data.length > max ? "…" : ""}` : "—"}</div>
    </div>
  );
}

export function MlKemLive() {
  const [p, setP] = useState<ParamKey>(768);
  const [keys, setKeys] = useState<{ ek: Uint8Array; dk: Uint8Array; ms: number } | null>(null);
  const [enc, setEnc] = useState<{ c: Uint8Array; K: Uint8Array; ms: number } | null>(null);
  const [dec, setDec] = useState<{ K: Uint8Array; ms: number; tampered: boolean } | null>(null);
  const [tamper, setTamper] = useState(false);
  const kem = PARAMS[p].kem;

  function keygen() {
    const t = performance.now();
    const { publicKey, secretKey } = kem.keygen();
    setKeys({ ek: publicKey, dk: secretKey, ms: performance.now() - t });
    setEnc(null);
    setDec(null);
  }
  function encaps() {
    if (!keys) return;
    const t = performance.now();
    const { cipherText, sharedSecret } = kem.encapsulate(keys.ek);
    setEnc({ c: cipherText, K: sharedSecret, ms: performance.now() - t });
    setDec(null);
  }
  function decaps() {
    if (!keys || !enc) return;
    const c = enc.c.slice();
    if (tamper) c[17] ^= 0x01;
    const t = performance.now();
    const K = kem.decapsulate(c, keys.dk);
    setDec({ K, ms: performance.now() - t, tampered: tamper });
  }

  const match = dec && enc ? toHex(dec.K) === toHex(enc.K) : null;

  return (
    <DemoCard
      title="Haqiqiy ML-KEM brauzeringizda"
      badge="Jonli kriptografiya"
      subtitle="Bu demo FIPS 203 ga mos @noble/post-quantum kutubxonasi bilan haqiqiy kalitlar yaratadi. Hamma hisob faqat sizning qurilmangizda bajariladi — hech narsa tarmoqqa yuborilmaydi."
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <Segmented
          label="Parametrlar"
          value={p}
          onChange={(v) => {
            setP(v);
            setKeys(null);
            setEnc(null);
            setDec(null);
          }}
          options={[
            { value: 512, label: "ML-KEM-512" },
            { value: 768, label: "ML-KEM-768" },
            { value: 1024, label: "ML-KEM-1024" },
          ]}
        />
        <Toggle checked={tamper} onChange={(v) => { setTamper(v); setDec(null); }} tone="red" label="Hujumchi c dagi 1 bitni o'zgartiradi" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-2">
          <Button variant="primary" size="sm" onClick={keygen}>
            1. KeyGen
          </Button>
          <HexBox label="ek — inkapsulyatsiya kaliti (ochiq)" data={keys?.ek ?? null} />
          <HexBox label="dk — dekapsulyatsiya kaliti (maxfiy)" data={keys?.dk ?? null} tone="secret" />
          {keys && <div className="text-xs text-ink-3">{fmt(keys.ms, 2)} ms</div>}
        </div>
        <div className="flex flex-col gap-2">
          <Button size="sm" onClick={encaps} disabled={!keys}>
            2. Encaps(ek)
          </Button>
          <HexBox label="c — shifrmatn" data={enc?.c ?? null} />
          <HexBox label="K — jo'natuvchining umumiy kaliti" data={enc?.K ?? null} tone="good" max={32} />
          {enc && <div className="text-xs text-ink-3">{fmt(enc.ms, 2)} ms</div>}
        </div>
        <div className="flex flex-col gap-2">
          <Button size="sm" onClick={decaps} disabled={!enc}>
            3. Decaps(dk, c{tamper ? "′" : ""})
          </Button>
          <HexBox label="K′ — qabul qiluvchi tiklagan kalit" data={dec?.K ?? null} tone={match === null ? undefined : match ? "good" : "bad"} max={32} />
          {dec && <div className="text-xs text-ink-3">{fmt(dec.ms, 2)} ms</div>}
          <AnimatePresence mode="wait">
            {match !== null && (
              <motion.div
                key={String(match)}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${match ? "border-good/40 bg-good/10" : "border-crit/40 bg-crit/10"}`}
              >
                {match ? <IconCheck size={16} className="mt-0.5 shrink-0 text-good" /> : <IconX size={16} className="mt-0.5 shrink-0 text-crit" />}
                <span className="text-ink-2">
                  {match ? (
                    <>
                      <strong className="text-ink">K′ = K</strong> — umumiy kalit kelishildi.
                    </>
                  ) : (
                    <>
                      <strong className="text-ink">K′ ≠ K.</strong> Xato xabari yo&apos;q: buzilgan shifrmatn uchun psevdotasodifiy K̄ = J(z ‖ c)
                      qaytarildi (yashirin rad etish, 1.4-bo&apos;lim).
                    </>
                  )}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DemoCard>
  );
}

/* ───────────────────────── DFR shkalasi ───────────────────────── */

const DFR_MARKS = [
  { e: 20, note: "million ichida bitta", y: 40 },
  { e: 63, note: "Yer plyajlaridagi bitta qum donasini topish", y: 18 },
  { e: 128, note: "AES-128 kalitini bir urinishda topish", y: 40 },
  { e: 139, note: "ML-KEM-512", hi: true, y: 142 },
  { e: 164, note: "ML-KEM-768", hi: true, y: 164 },
  { e: 174, note: "ML-KEM-1024", hi: true, y: 186 },
];

/** SVG ichida 2^(−e) ni haqiqiy daraja ko'rinishida chizadi. */
function Pow2({ e, prefix = "" }: { e: number; prefix?: string }) {
  return (
    <>
      {prefix}2
      <tspan dy={-5} fontSize="0.75em">
        −{e}
      </tspan>
    </>
  );
}

export function DfrScale() {
  const W = 640;
  const AX = 80;
  const x = (e: number) => 24 + (e / 190) * (W - 70);
  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-line-2 bg-surface">
      <div className="px-5 pt-4">
        <div className="text-[1.02rem] font-semibold text-ink">Deshifrlash xatoligi ehtimolligi (DFR) qanchalik kichik?</div>
        <p className="mt-1 text-sm text-ink-2">Logarifmik shkala: o&apos;ngga har bir qadam ehtimollikni ikki barobar kamaytiradi.</p>
      </div>
      <div className="px-5 py-4">
        <svg viewBox={`0 0 ${W} 198`} className="w-full" role="img" aria-label="DFR logarifmik shkalasi">
          <line x1={x(0)} x2={x(190)} y1={AX} y2={AX} stroke="var(--color-axis)" strokeWidth={2} />
          {[0, 50, 100, 150].map((e) => (
            <g key={e}>
              <line x1={x(e)} x2={x(e)} y1={AX - 5} y2={AX + 5} stroke="var(--color-axis)" />
              <text x={x(e)} y={AX + 22} textAnchor="middle" className="fill-ink-3 text-[11px]">
                {e === 0 ? "1" : <Pow2 e={e} />}
              </text>
            </g>
          ))}
          {DFR_MARKS.map((m, i) => {
            const cx = x(m.e);
            const anchor = m.hi ? "end" : "middle";
            return (
              <motion.g key={m.e} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}>
                <line
                  x1={cx}
                  x2={cx}
                  y1={m.hi ? AX + 6 : m.y + 6}
                  y2={m.hi ? m.y + 2 : AX - 6}
                  stroke={m.hi ? "var(--color-s3)" : "var(--color-ink-3)"}
                  strokeWidth={1}
                  opacity={0.6}
                />
                <circle cx={cx} cy={AX} r={m.hi ? 6 : 4.5} fill={m.hi ? "var(--color-s3)" : "var(--color-ink-3)"} stroke="var(--color-surface)" strokeWidth={2} />
                <text
                  x={m.hi ? cx - 7 : cx}
                  y={m.y}
                  textAnchor={anchor}
                  className={`text-[12px] ${m.hi ? "fill-ink font-semibold" : "fill-ink-2"}`}
                >
                  {m.note}
                  {m.hi && (
                    <tspan className="fill-ink-2 font-normal">
                      {" · "}
                      <Pow2 e={m.e} />
                    </tspan>
                  )}
                </text>
                {!m.hi && (
                  <text x={cx} y={AX + 38} textAnchor="middle" className="fill-ink-3 text-[10.5px]">
                    <Pow2 e={m.e} prefix="≈" />
                  </text>
                )}
              </motion.g>
            );
          })}
          <g>
            <rect x={x(183)} y={AX - 12} width={36} height={24} rx={6} fill="rgba(10,172,35,0.15)" stroke="var(--color-good)" />
            <text x={x(183) + 18} y={AX + 4} textAnchor="middle" className="fill-ink text-[12px] font-semibold">
              0
            </text>
            <text x={x(183) + 18} y={40} textAnchor="middle" className="fill-ink-2 text-[12px]">
              McEliece
            </text>
          </g>
        </svg>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-bg-2 p-3 text-sm text-ink-2">
            <div className="text-xs text-ink-3">Agar sekundiga 10⁹ ta ML-KEM-512 almashinuvi bajarilsa</div>
            birinchi xatolikni o&apos;rtacha <strong className="text-ink">~1,1·10²⁵ yil</strong> kutish kerak — bu koinot yoshidan ~8·10¹⁴ barobar ko&apos;p.
          </div>
          <div className="rounded-xl border border-line bg-bg-2 p-3 text-sm text-ink-2">
            <div className="text-xs text-ink-3">Nima uchun DFR muhim?</div>
            Xatoliklarni kuzatish orqali maxfiy kalit haqida ma&apos;lumot olish mumkin (reaksiya hujumlari). Shuning uchun DFR kafolatlangan holda
            juda kichik bo&apos;lishi kerak.
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Gibrid kalit: X25519 + ML-KEM-768 ───────────────────────── */

function concat(...arrs: Uint8Array[]) {
  const out = new Uint8Array(arrs.reduce((s, a) => s + a.length, 0));
  let o = 0;
  for (const a of arrs) {
    out.set(a, o);
    o += a.length;
  }
  return out;
}

function KeyBox({ title, sub, data, broken, color }: { title: string; sub: string; data?: Uint8Array; broken: boolean; color: string }) {
  return (
    <motion.div
      animate={{ borderColor: broken ? "rgba(220,60,61,0.6)" : "rgba(255,255,255,0.14)" }}
      className={`min-w-0 rounded-xl border bg-bg-2 p-3 ${broken ? "bg-crit/[0.06]" : ""}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-ink">{title}</div>
          <div className="text-xs text-ink-3">{sub}</div>
        </div>
        {broken ? <IconUnlock size={18} className="text-crit" /> : <IconLock size={18} style={{ color }} />}
      </div>
      <div className={`mt-2 truncate font-mono text-xs ${broken ? "text-[#ff8a8b]" : "text-ink-2"}`}>{data ? toHex(data, 32) : "—"}</div>
      <div className="mt-1 text-[0.7rem] text-ink-3">{broken ? "hujumchiga ma'lum" : "hujumchiga noma'lum"}</div>
    </motion.div>
  );
}

export function HybridDemo() {
  const [res, setRes] = useState<{ K1: Uint8Array; K2: Uint8Array; c1: Uint8Array; c2: Uint8Array; K: Uint8Array } | null>(null);
  const [broken1, setBroken1] = useState(false);
  const [broken2, setBroken2] = useState(false);

  function run() {
    const a = x25519.keygen();
    const b = x25519.keygen();
    const K1 = x25519.getSharedSecret(a.secretKey, b.publicKey);
    const { publicKey, secretKey } = ml_kem768.keygen();
    const { cipherText, sharedSecret } = ml_kem768.encapsulate(publicKey);
    const K2 = ml_kem768.decapsulate(cipherText, secretKey);
    const ctx = new TextEncoder().encode("postkvant-demo/gibrid-v1");
    const K = sha3_256(concat(K1, K2, b.publicKey, cipherText, ctx));
    void sharedSecret;
    setRes({ K1, K2, c1: b.publicKey, c2: cipherText, K });
  }

  const both = broken1 && broken2;
  return (
    <DemoCard
      title="Gibrid kalit: K = KDF(K₁ ‖ K₂ ‖ c₁ ‖ c₂ ‖ kontekst)"
      badge="Jonli kriptografiya"
      subtitle="Haqiqiy X25519 va ML-KEM-768 bilan ikkita mustaqil kalit kelishiladi va SHA3-256 orqali birlashtiriladi. Komponentlardan birini 'sindirib' ko'ring: yakuniy kalit kamida bittasi butun qolsa xavfsiz."
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Button variant="primary" size="sm" onClick={run}>
          <IconPlay size={14} /> Gibrid kalit almashinuvini bajarish
        </Button>
        <Toggle checked={broken1} onChange={setBroken1} tone="red" label="CRQC paydo bo'ldi: X25519 sindirildi" />
        <Toggle checked={broken2} onChange={setBroken2} tone="red" label="Faraz: ML-KEM da zaiflik topildi" />
      </div>
      <div className="grid items-center gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="flex flex-col gap-3">
          <KeyBox title="K₁ — X25519 (klassik)" sub="ECDH, 32 B" data={res?.K1} broken={broken1} color="var(--color-s1)" />
          <KeyBox title="K₂ — ML-KEM-768 (postkvant)" sub="Module-LWE, 32 B" data={res?.K2} broken={broken2} color="var(--color-s3)" />
        </div>
        <div className="flex flex-col items-center gap-1 text-ink-3">
          <IconArrowRight size={22} className="hidden md:block" />
          <div className="rounded-xl border border-s7/40 bg-s7/10 px-4 py-3 text-center">
            <div className="font-mono text-sm font-semibold text-ink">KDF</div>
            <div className="text-[0.7rem] text-ink-3">SHA3-256</div>
            <div className="mt-1 text-[0.7rem] text-ink-3">+ c₁, c₂, kontekst</div>
          </div>
          <IconArrowRight size={22} className="hidden md:block" />
        </div>
        <motion.div
          animate={{ borderColor: both ? "rgba(220,60,61,0.7)" : "rgba(10,172,35,0.55)" }}
          className={`rounded-xl border p-4 ${both ? "bg-crit/[0.08]" : "bg-good/[0.07]"}`}
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            {both ? <IconUnlock size={18} className="text-crit" /> : <IconShield18 />} Yakuniy kalit K
          </div>
          <div className="mt-2 font-mono text-xs break-all text-ink-2">{res ? toHex(res.K) : "—"}</div>
          <div className={`mt-3 text-sm ${both ? "text-[#ff8a8b]" : "text-[#53c556]"}`}>
            {both
              ? "Ikkala komponent ham buzilgan — hujumchi K ni hisoblay oladi."
              : broken1 || broken2
                ? "Bitta komponent buzilgan, lekin ikkinchisi noma'lum — K hali ham xavfsiz."
                : "Ikkala komponent ham butun — K xavfsiz."}
          </div>
        </motion.div>
      </div>
      {res && (
        <p className="mt-3 text-xs text-ink-3">
          c₁ — X25519 ochiq ulushi ({res.c1.length} B), c₂ — ML-KEM shifrmatni ({fmt(res.c2.length)} B). Shifrmatnlarni KDF ga qo&apos;shish kombinatorning
          xavfsizlik isboti uchun zarur.
        </p>
      )}
    </DemoCard>
  );
}

function IconShield18() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="var(--color-good)" strokeWidth={1.8} aria-hidden>
      <path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

/* ───────────────────────── Ishonchli tugunlar ───────────────────────── */

export function TrustedNodes() {
  const nodes = ["Toshkent", "Tugun 1", "Tugun 2", "Samarqand"];
  const W = 620;
  const xs = nodes.map((_, i) => 50 + i * ((W - 100) / (nodes.length - 1)));
  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-line-2 bg-surface">
      <div className="px-5 pt-4">
        <div className="text-[1.02rem] font-semibold text-ink">Uzoq masofali QKD: ishonchli tugunlar zanjiri</div>
        <p className="mt-1 text-sm text-ink-2">
          Har bir segmentda alohida QKD kaliti olinadi. Tugunda kalit bir segmentdan keyingisiga o&apos;tkaziladi — shu paytda u ochiq ko&apos;rinishda
          bo&apos;ladi.
        </p>
      </div>
      <div className="px-5 py-4">
        <svg viewBox={`0 0 ${W} 140`} className="w-full" role="img" aria-label="Ishonchli tugunlar zanjiri">
          {xs.slice(0, -1).map((x, i) => (
            <g key={i}>
              <line x1={x} x2={xs[i + 1]} y1={60} y2={60} stroke="var(--color-s7)" strokeWidth={2} strokeDasharray="6 5" className="animate-dash" />
              <text x={(x + xs[i + 1]) / 2} y={48} textAnchor="middle" className="fill-ink-3 text-[10.5px]">
                QKD ≤ 100 km · K{["₁", "₂", "₃"][i]}
              </text>
            </g>
          ))}
          <motion.g
            animate={{ x: [xs[0], xs[3]] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear", repeatDelay: 1 }}
          >
            <circle cx={0} cy={60} r={9} fill="var(--color-s4)" />
            <text x={0} y={64} textAnchor="middle" className="fill-[#0b0b0b] text-[10px] font-bold">
              K
            </text>
          </motion.g>
          {nodes.map((n, i) => {
            const mid = i > 0 && i < nodes.length - 1;
            return (
              <g key={n}>
                <rect x={xs[i] - 38} y={78} width={76} height={36} rx={9} fill={mid ? "rgba(220,60,61,0.12)" : "var(--color-surface-2)"} stroke={mid ? "var(--color-crit)" : "var(--color-s1)"} />
                <text x={xs[i]} y={100} textAnchor="middle" className="fill-ink text-[11px] font-semibold">
                  {n}
                </text>
                <line x1={xs[i]} x2={xs[i]} y1={60} y2={78} stroke="var(--color-axis)" />
                {mid && (
                  <text x={xs[i]} y={130} textAnchor="middle" className="fill-[#ff8a8b] text-[10px]">
                    kalit ochiq ko&apos;rinadi
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
