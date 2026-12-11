"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState, type ReactNode } from "react";
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { DemoCard } from "@/components/ui/Blocks";
import { Button, Segmented, Slider, Toggle } from "@/components/ui/Controls";
import { IconArrowRight, IconCheck, IconLock, IconPlay, IconShuffle, IconX } from "@/components/ui/Icons";
import { fmt, toHex } from "@/lib/format";
import { modPow, mulberry32 } from "@/lib/math";

/* ───────────────────────── Shovqinli kelishuv: DH vs LWE ───────────────────────── */

const Q = 3329;
const HALF = 1665; // ⌈q/2⌋
const E_STEPS = [1, 2, 3, 5, 8, 16, 32, 64, 128, 192, 256, 320, 400];

const modq = (x: number) => ((x % Q) + Q) % Q;
const centered = (x: number) => {
  const v = modq(x);
  return v > Q / 2 ? v - Q : v;
};
const decode = (w: number) => (w > Q / 4 && w < (3 * Q) / 4 ? 1 : 0);

function smallSecret(r: () => number) {
  const opts = [-2, -1, 1, 2];
  return opts[Math.floor(r() * 4)];
}

function lweRound(seed: number, E: number) {
  const r = mulberry32(seed);
  const a = Math.floor(r() * Q);
  const sA = smallSecret(r);
  const sB = smallSecret(r);
  const uA = r() * 2 - 1;
  const uB = r() * 2 - 1;
  const eA = Math.round(uA * E);
  const eB = Math.round(uB * E);
  const tA = modq(a * sA + eA);
  const tB = modq(a * sB + eB);
  const vA = modq(sA * tB);
  const vB = modq(sB * tA);
  return { a, sA, sB, eA, eB, tA, tB, vA, vB, diff: centered(vB - vA) };
}

/** Diffie–Hellman uchun kichik o'yinchoq parametrlar. */
function dhRound(seed: number) {
  const r = mulberry32(seed * 7 + 3);
  const p = 2039;
  const g = 7;
  const a = 2 + Math.floor(r() * 1000);
  const b = 2 + Math.floor(r() * 1000);
  const A = modPow(g, a, p);
  const B = modPow(g, b, p);
  return { p, g, a, b, A, B, kA: modPow(B, a, p), kB: modPow(A, b, p) };
}

function ang(x: number) {
  return (2 * Math.PI * x) / Q - Math.PI / 2;
}

function Clock({
  points,
  regions,
  label,
}: {
  points: { x: number; color: string; name: string; ring?: boolean; label?: boolean }[];
  regions?: boolean;
  label: string;
}) {
  const S = 244;
  const c = S / 2;
  const R = 82;
  const pt = (x: number, rr = R) => [c + rr * Math.cos(ang(x)), c + rr * Math.sin(ang(x))] as const;
  const arc = (from: number, to: number, rr: number) => {
    const [x0, y0] = pt(from, rr);
    const [x1, y1] = pt(to, rr);
    const large = modq(to - from) > Q / 2 ? 1 : 0;
    return `M${x0} ${y0} A${rr} ${rr} 0 ${large} 1 ${x1} ${y1}`;
  };
  return (
    <svg viewBox={`0 0 ${S} ${S}`} className="mx-auto block w-full max-w-[250px]" role="img" aria-label={label}>
      <circle cx={c} cy={c} r={R} fill="none" stroke="var(--color-line-2)" strokeWidth={10} />
      {regions && (
        <>
          <path d={arc(Q - Math.floor(Q / 4), Math.floor(Q / 4), R)} fill="none" stroke="var(--color-s1)" strokeOpacity={0.45} strokeWidth={10} />
          <path d={arc(Math.ceil(Q / 4), Math.floor((3 * Q) / 4), R)} fill="none" stroke="var(--color-s2)" strokeOpacity={0.45} strokeWidth={10} />
          <text x={c} y={c - R - 14} textAnchor="middle" className="fill-ink-2 text-[11px] font-semibold">
            «0» hududi
          </text>
          <text x={c} y={c + R + 22} textAnchor="middle" className="fill-ink-2 text-[11px] font-semibold">
            «1» hududi
          </text>
          {[Q / 4, (3 * Q) / 4].map((b) => {
            const [x0, y0] = pt(b, R - 9);
            const [x1, y1] = pt(b, R + 9);
            return <line key={b} x1={x0} y1={y0} x2={x1} y2={y1} stroke="var(--color-ink-3)" strokeWidth={1.2} strokeDasharray="2 2" />;
          })}
        </>
      )}
      {(regions ? [Q / 4, (3 * Q) / 4] : [0, Q / 4, Q / 2, (3 * Q) / 4]).map((t) => {
        const [x, y] = pt(t, R + 20);
        return (
          <text key={t} x={x} y={y} dy="0.32em" textAnchor="middle" className="fill-ink-3 font-mono text-[9.5px]">
            {Math.round(t)}
          </text>
        );
      })}
      {points.map((p) => {
        const [x, y] = pt(p.x);
        const [lx, ly] = pt(p.x, R - 26);
        return (
          <g key={p.name}>
            {p.label && (
              <motion.text
                initial={false}
                animate={{ x: lx, y: ly }}
                transition={{ type: "spring", stiffness: 140, damping: 18 }}
                dy="0.32em"
                textAnchor="middle"
                className="fill-ink text-[11px] font-semibold"
              >
                {p.name}
              </motion.text>
            )}
            <motion.g initial={false} animate={{ x, y }} transition={{ type: "spring", stiffness: 140, damping: 18 }}>
              {p.ring && <circle r={11} fill="none" stroke={p.color} strokeWidth={1.5} opacity={0.6} />}
              <circle r={6} fill={p.color} stroke="var(--color-surface)" strokeWidth={2} />
            </motion.g>
          </g>
        );
      })}
    </svg>
  );
}

export function NoisyAgreementDemo() {
  const [seed, setSeed] = useState(11);
  const [ei, setEi] = useState(1);
  const [bit, setBit] = useState<0 | 1>(1);
  const [trial, setTrial] = useState<{ E: number; fails: number; n: number } | null>(null);
  const E = E_STEPS[ei];

  const L = useMemo(() => lweRound(seed, E), [seed, E]);
  const DH = useMemo(() => dhRound(seed), [seed]);
  const c = modq(L.vB + bit * HALF);
  const w = modq(c - L.vA);
  const got = decode(w);
  const ok = got === bit;

  function runTrials() {
    let fails = 0;
    const n = 10000;
    for (let i = 0; i < n; i++) {
      const s = (Math.random() * 2 ** 31) | 0;
      const R = lweRound(s, E);
      const m = Math.random() < 0.5 ? 0 : 1;
      const ww = modq(modq(R.vB + m * HALF) - R.vA);
      if (decode(ww) !== m) fails++;
    }
    setTrial({ E, fails, n });
  }

  return (
    <DemoCard
      title="Nega panjarali sxemada «Diffie–Hellman» chiqmaydi?"
      subtitle="O'yinchoq bir o'lchamli LWE (q = 3329, ML-KEM dagi modul). Ochiq kalit t = a·s + e shovqin bilan niqoblangan, shuning uchun ikki tomonning qiymatlari faqat taxminan teng. Bob shifrmatn orqali bitni kodlab yuboradi, Alisa esa yaxlitlab tiklaydi."
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <div className="rounded-xl border border-line bg-bg-2 p-4">
          <div className="text-xs font-semibold tracking-wide text-ink-3 uppercase">Diffie–Hellman (aniq)</div>
          <div className="mt-2 space-y-1.5 font-mono text-[0.8rem] text-ink-2">
            <div>
              p = {DH.p}, g = {DH.g}
            </div>
            <div>
              Alisa: B<sup>a</sup> mod p = <span className="text-ink">{DH.kA}</span>
            </div>
            <div>
              Bob: A<sup>b</sup> mod p = <span className="text-ink">{DH.kB}</span>
            </div>
          </div>
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-good/40 bg-good/10 px-2.5 py-1 text-xs text-[#53c556]">
            <IconCheck size={13} /> Aynan teng: g<sup>ab</sup> = g<sup>ba</sup>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-3">
            Kommutativlik tufayli ikki tomon hech qanday qo'shimcha ma'lumotsiz bir xil sonni oladi.
          </p>
        </div>

        <div className="min-w-0 rounded-xl border border-line bg-bg-2 p-4">
          <div className="text-xs font-semibold tracking-wide text-ink-3 uppercase">LWE (shovqinli)</div>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div>
              <Clock
                label="Alisa va Bob hisoblagan qiymatlar Z_q soatida"
                points={[
                  { x: L.vA, color: "var(--color-s1)", name: "v_A" },
                  { x: L.vB, color: "var(--color-s2)", name: "v_B" },
                ]}
              />
              <div className="mt-1 space-y-0.5 text-center font-mono text-[0.78rem] text-ink-2">
                <div>
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-s1" />
                  v_A = s_A·t_B = <span className="text-ink">{L.vA}</span>
                </div>
                <div>
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-s2" />
                  v_B = s_B·t_A = <span className="text-ink">{L.vB}</span>
                </div>
                <div className={L.diff === 0 ? "text-[#53c556]" : "text-warn"}>farq = {L.diff > 0 ? "+" : ""}{L.diff}</div>
              </div>
            </div>
            <div>
              <Clock
                regions
                label="Alisaning dekodlash soati"
                points={[{ x: w, color: ok ? "var(--color-good)" : "var(--color-crit)", name: "w", ring: true, label: true }]}
              />
              <div className="mt-1 space-y-0.5 text-center font-mono text-[0.78rem] text-ink-2">
                <div>
                  c = v_B + {bit}·1665 = <span className="text-ink">{c}</span>
                </div>
                <div>
                  w = c − v_A = <span className="text-ink">{w}</span>
                </div>
                <div className={ok ? "text-[#53c556]" : "text-[#ff8a8b]"}>
                  {ok ? <IconCheck size={12} className="inline" /> : <IconX size={12} className="inline" />} dekodlandi: {got}{" "}
                  {ok ? "(to'g'ri)" : "(xato!)"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <Slider
          label="Xatolik amplitudasi |e| ≤ E"
          min={0}
          max={E_STEPS.length - 1}
          value={ei}
          onChange={(v) => {
            setEi(v);
            setTrial(null);
          }}
          format={() => `E = ${E}`}
          hint="Maxfiy s ∈ {−2, −1, 1, 2}. Farq s_B·e_A − s_A·e_B; |farq| > q/4 ≈ 832 bo'lsa, bit noto'g'ri tiklanadi."
        />
        <div className="flex flex-wrap items-end gap-2">
          <Segmented
            label="Bob yuboradigan bit"
            value={bit}
            onChange={setBit}
            options={[
              { value: 0, label: "0" },
              { value: 1, label: "1" },
            ]}
          />
          <Button size="sm" onClick={() => setSeed((s) => s + 1)}>
            <IconShuffle size={14} /> Yangi kalitlar
          </Button>
          <Button size="sm" variant="primary" onClick={runTrials}>
            <IconPlay size={14} /> 10 000 sinov
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {trial && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mt-4 rounded-xl border p-3 text-sm ${trial.fails ? "border-warn/40 bg-warn/[0.07]" : "border-good/40 bg-good/[0.07]"}`}
          >
            E = {trial.E} da {fmt(trial.n)} ta tasodifiy almashinuvdan{" "}
            <strong className="text-ink">{fmt(trial.fails)}</strong> tasida bit noto'g'ri tiklandi (
            {fmt((trial.fails / trial.n) * 100, 2)}%).{" "}
            {trial.fails === 0
              ? "Shovqin dekodlash chegarasidan uzoqda — kelishuv ishonchli."
              : "Bu deshifrlash xatoligi (DFR): shovqin q/4 chegarasidan oshib ketdi."}
          </motion.div>
        )}
      </AnimatePresence>
      <p className="mt-3 text-xs leading-relaxed text-ink-3">
        Haqiqiy ML-KEM da qiymatlar 256 koeffitsiyentli ko'phadlar vektorlari; parametrlar shunday tanlanganki, DFR 2⁻¹³⁹ dan kichik (1.3-bo'lim). Bu
        o'yinchoq model faqat to'g'rilik mexanizmini ko'rsatadi, xavfsiz emas.
      </p>
    </DemoCard>
  );
}

/* ───────────────────────── KEM/DEM: ML-KEM-768 + AES-256-GCM ───────────────────────── */

type KemDemState = {
  sk: Uint8Array;
  ekLen: number;
  c: Uint8Array;
  K: Uint8Array;
  iv: Uint8Array;
  ct: Uint8Array;
};

async function aesKey(K: Uint8Array, usage: "encrypt" | "decrypt") {
  return crypto.subtle.importKey("raw", K as Uint8Array<ArrayBuffer>, { name: "AES-GCM" }, false, [usage]);
}

export function KemDemDemo() {
  const [msg, setMsg] = useState("Salom! Bu xabar postkvant kalit bilan shifrlangan.");
  const [st, setSt] = useState<KemDemState | null>(null);
  const [tamper, setTamper] = useState(false);
  const [out, setOut] = useState<{ ok: boolean; text: string; K2?: Uint8Array } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function decryptWith(s: KemDemState, t: boolean) {
    const K2 = ml_kem768.decapsulate(s.c, s.sk);
    try {
      const key = await aesKey(K2, "decrypt");
      const ct = s.ct.slice();
      if (t) ct[Math.min(3, ct.length - 1)] ^= 0x40;
      const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: s.iv as Uint8Array<ArrayBuffer> }, key, ct);
      setOut({ ok: true, text: new TextDecoder().decode(pt), K2 });
    } catch {
      setOut({ ok: false, text: "Autentifikatsiya tegi mos kelmadi — xabar rad etildi.", K2 });
    }
  }

  async function run() {
    setErr(null);
    if (typeof crypto === "undefined" || !crypto.subtle) {
      setErr("Brauzer WebCrypto (crypto.subtle) ni bermayapti — sahifani https yoki localhost orqali oching.");
      return;
    }
    const { publicKey, secretKey } = ml_kem768.keygen();
    const { cipherText, sharedSecret } = ml_kem768.encapsulate(publicKey);
    const key = await aesKey(sharedSecret, "encrypt");
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(msg)));
    const s: KemDemState = { sk: secretKey, ekLen: publicKey.length, c: cipherText, K: sharedSecret, iv, ct };
    setSt(s);
    await decryptWith(s, tamper);
  }

  const msgBytes = new TextEncoder().encode(msg).length;

  return (
    <DemoCard
      title="KEM + DEM: postkvant kalit bilan istalgan xabarni shifrlash"
      badge="Jonli kriptografiya"
      subtitle="KEM faqat 32 baytli tasodifiy kalit K beradi. Xabarning o'zini autentifikatsiyalangan simmetrik shifr (AES-256-GCM, brauzerning WebCrypto API si) shifrlaydi."
    >
      <label className="mb-2 block text-sm text-ink-2" htmlFor="kemdem-msg">
        Xabar ({fmt(msgBytes)} bayt)
      </label>
      <textarea
        id="kemdem-msg"
        value={msg}
        maxLength={400}
        onChange={(e) => setMsg(e.target.value)}
        rows={2}
        className="w-full resize-none rounded-xl border border-line-2 bg-bg-2 px-3 py-2 text-sm text-ink outline-none focus:border-s1"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button variant="primary" size="sm" onClick={run} disabled={!msg}>
          <IconLock size={14} /> Shifrlash va yuborish
        </Button>
        <Toggle
          checked={tamper}
          tone="red"
          onChange={(v) => {
            setTamper(v);
            if (st) void decryptWith(st, v);
          }}
          label="Hujumchi shifrlangan xabarning 1 bitini o'zgartiradi"
        />
      </div>
      {err && <p className="mt-3 text-sm text-[#ff8a8b]">{err}</p>}

      <div className="mt-5 grid items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)]">
        <Stage title="1. KEM (ML-KEM-768)" tone="var(--color-s1)">
          <Row k="ek (qabul qiluvchidan)" v={st ? `${fmt(st.ekLen)} B` : "—"} />
          <Row k="c — Encaps(ek)" v={st ? `${fmt(st.c.length)} B` : "—"} />
          <Row k="K" v={st ? toHex(st.K, 8) + "…" : "—"} mono />
        </Stage>
        <Arrow />
        <Stage title="2. DEM (AES-256-GCM)" tone="var(--color-s3)">
          <Row k="IV" v={st ? `${st.iv.length} B` : "—"} />
          <Row k="Shifrmatn + teg" v={st ? `${fmt(st.ct.length)} B` : "—"} />
          <Row k="Boshi" v={st ? toHex(st.ct, 8) + "…" : "—"} mono />
        </Stage>
        <Arrow />
        <Stage title="3. Qabul qiluvchi" tone={out ? (out.ok ? "var(--color-good)" : "var(--color-crit)") : "var(--color-ink-3)"}>
          <Row k="Decaps(dk, c) = K" v={out?.K2 ? (toHex(out.K2, 8) + "…") : "—"} mono />
          <AnimatePresence mode="wait">
            {out && (
              <motion.div
                key={String(out.ok) + out.text}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`mt-2 rounded-lg border px-2.5 py-2 text-sm ${out.ok ? "border-good/40 bg-good/10 text-ink" : "border-crit/40 bg-crit/10 text-[#ff8a8b]"}`}
              >
                <span className="mr-1 inline-flex align-[-2px]">{out.ok ? <IconCheck size={14} className="text-good" /> : <IconX size={14} />}</span>
                {out.text}
              </motion.div>
            )}
          </AnimatePresence>
        </Stage>
      </div>
      {st && (
        <p className="mt-3 text-xs leading-relaxed text-ink-3">
          Qo'shimcha trafik: c ({fmt(st.c.length)} B) + IV (12 B) + GCM tegi (16 B) = {fmt(st.c.length + 28)} B. Xabar uzunligidan qat'i nazar, kalit
          almashinuvi narxi o'zgarmaydi.
        </p>
      )}
    </DemoCard>
  );
}

function Stage({ title, tone, children }: { title: string; tone: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-line bg-bg-2 p-3" style={{ borderTop: `2px solid ${tone}` }}>
      <div className="mb-2 text-sm font-semibold text-ink">{title}</div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function Row({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-2 text-xs">
      <span className="text-ink-3">{k}</span>
      <span className={`truncate text-ink-2 ${mono ? "font-mono" : ""}`}>{v}</span>
    </div>
  );
}

function Arrow() {
  return (
    <div className="hidden items-center text-ink-3 md:flex">
      <IconArrowRight size={18} />
    </div>
  );
}
