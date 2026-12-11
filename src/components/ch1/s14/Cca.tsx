"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState, type ReactNode } from "react";
import { ml_kem512, ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { sha3_256, sha3_512, shake256 } from "@noble/hashes/sha3.js";
import { DemoCard } from "@/components/ui/Blocks";
import { Button, Toggle } from "@/components/ui/Controls";
import { IconCheck, IconPlay, IconReset, IconShuffle, IconX } from "@/components/ui/Icons";
import { fmt, toHex } from "@/lib/format";
import { mulberry32 } from "@/lib/math";

const rand = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const eq = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((x, i) => x === b[i]);
const cat = (...arrs: Uint8Array[]) => {
  const out = new Uint8Array(arrs.reduce((s, a) => s + a.length, 0));
  let o = 0;
  for (const a of arrs) {
    out.set(a, o);
    o += a.length;
  }
  return out;
};
const short = (a: Uint8Array, n = 8) => toHex(a, n) + "…";

/* ───────────────────────── IND-CCA2 o'yini ───────────────────────── */

type Round = {
  dk: Uint8Array;
  cStar: Uint8Array;
  Kb: Uint8Array;
  b: 0 | 1;
};
type Query = { id: number; what: string; c: string; out: string; forbidden?: boolean };

export function IndCcaGame() {
  const [round, setRound] = useState<Round | null>(null);
  const [queries, setQueries] = useState<Query[]>([]);
  const [guess, setGuess] = useState<{ g: 0 | 1; ok: boolean } | null>(null);
  const [tally, setTally] = useState({ n: 0, wins: 0 });
  const [auto, setAuto] = useState<{ n: number; wins: number } | null>(null);
  const [flipBit, setFlipBit] = useState(0);

  function newRound() {
    const { publicKey, secretKey } = ml_kem512.keygen();
    const { cipherText, sharedSecret } = ml_kem512.encapsulate(publicKey);
    const b: 0 | 1 = rand(1)[0] & 1 ? 1 : 0;
    const Kb = b === 0 ? sharedSecret : rand(32);
    setRound({ dk: secretKey, cStar: cipherText, Kb, b });
    setQueries([]);
    setGuess(null);
    setFlipBit(0);
  }

  function ask(kind: "same" | "flip" | "random") {
    if (!round || guess) return;
    const id = queries.length + 1;
    if (kind === "same") {
      setQueries((q) => [...q, { id, what: "c*", c: short(round.cStar), out: "Taqiqlangan: c* ni so'rash mumkin emas", forbidden: true }]);
      return;
    }
    let c: Uint8Array;
    let what: string;
    if (kind === "flip") {
      c = round.cStar.slice();
      const bit = flipBit % (c.length * 8);
      c[bit >> 3] ^= 1 << (bit & 7);
      what = `c* (${bit}-bit o'zgartirilgan)`;
      setFlipBit((f) => f + 97);
    } else {
      c = rand(round.cStar.length);
      what = "tasodifiy c";
    }
    const K = ml_kem512.decapsulate(c, round.dk);
    setQueries((q) => [...q, { id, what, c: short(c), out: short(K, 12) }]);
  }

  function doGuess(g: 0 | 1) {
    if (!round || guess) return;
    const ok = g === round.b;
    setGuess({ g, ok });
    setTally((t) => ({ n: t.n + 1, wins: t.wins + (ok ? 1 : 0) }));
  }

  function autoPlay() {
    // Strategiya: c* ni buzib orakuldan so'raymiz, javob K_b ga "o'xshash"mi (birinchi bayt yaqinmi) deb taxmin qilamiz.
    const { publicKey, secretKey } = ml_kem512.keygen();
    let wins = 0;
    const n = 400;
    for (let i = 0; i < n; i++) {
      const { cipherText, sharedSecret } = ml_kem512.encapsulate(publicKey);
      const b = rand(1)[0] & 1;
      const Kb = b === 0 ? sharedSecret : rand(32);
      const c2 = cipherText.slice();
      c2[i % c2.length] ^= 1;
      const Kq = ml_kem512.decapsulate(c2, secretKey);
      const close = Math.abs(Kq[0] - Kb[0]) < 64 ? 0 : 1;
      if (close === b) wins++;
    }
    setAuto({ n, wins });
  }

  const p = tally.n ? tally.wins / tally.n : 0;
  const ap = auto ? auto.wins / auto.n : 0;
  const se = auto ? 0.5 / Math.sqrt(auto.n) : 0;

  return (
    <DemoCard
      title="IND-CCA2 o'yini: haqiqiy kalitni tasodifiydan ajrata olasizmi?"
      badge="Jonli kriptografiya"
      subtitle="Hakam haqiqiy ML-KEM-512 bilan (K₀, c*) = Encaps(ek) ni hisoblaydi, tanga tashlab b ni tanlaydi va sizga c* hamda K_b ni beradi (b = 0 — haqiqiy kalit, b = 1 — tasodifiy). Siz dekapsulyatsiya orakulidan c* dan boshqa istalgan shifrmatnni so'rashingiz mumkin."
    >
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" size="sm" onClick={newRound}>
          <IconPlay size={14} /> {round ? "Yangi raund" : "Raundni boshlash"}
        </Button>
        {tally.n > 0 && (
          <Button size="sm" variant="ghost" onClick={() => setTally({ n: 0, wins: 0 })}>
            <IconReset size={14} /> Hisobni tozalash
          </Button>
        )}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-line bg-bg-2 p-4">
          <div className="text-xs font-semibold tracking-wide text-ink-3 uppercase">Hakam beradi</div>
          {round ? (
            <div className="mt-2 space-y-1.5 font-mono text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-ink-3">c*</span>
                <span className="truncate text-ink-2">
                  {short(round.cStar, 10)} ({fmt(round.cStar.length)} B)
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-3">K_b</span>
                <span className="truncate text-ink">{short(round.Kb, 12)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-3">b</span>
                <span className="text-ink-2">{guess ? `${round.b} (${round.b === 0 ? "haqiqiy" : "tasodifiy"})` : "yashirin"}</span>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-sm text-ink-3">Raundni boshlang.</p>
          )}
        </div>

        <div className="min-w-0 rounded-xl border border-line bg-bg-2 p-4">
          <div className="text-xs font-semibold tracking-wide text-ink-3 uppercase">Dekapsulyatsiya orakuli</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Button size="sm" onClick={() => ask("flip")} disabled={!round || !!guess}>
              c* ni 1 bitga buzib so'rash
            </Button>
            <Button size="sm" onClick={() => ask("random")} disabled={!round || !!guess}>
              Tasodifiy c
            </Button>
            <Button size="sm" variant="danger" onClick={() => ask("same")} disabled={!round || !!guess}>
              c* ning o'zi
            </Button>
          </div>
          <div className="scrollbar-thin mt-2 max-h-40 space-y-1 overflow-y-auto">
            <AnimatePresence initial={false}>
              {queries
                .slice()
                .reverse()
                .map((q) => (
                  <motion.div
                    key={q.id}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-lg border px-2 py-1 font-mono text-[0.7rem] ${q.forbidden ? "border-crit/40 bg-crit/10 text-[#ff8a8b]" : "border-line bg-surface text-ink-2"}`}
                  >
                    <div className="truncate text-ink-3">
                      #{q.id} {q.what}
                    </div>
                    <div className="truncate">→ {q.out}</div>
                  </motion.div>
                ))}
            </AnimatePresence>
          </div>
          {queries.some((q) => !q.forbidden) && (
            <p className="mt-2 text-[0.7rem] leading-relaxed text-ink-3">
              Har bir javob K_b ga ham, bir-biriga ham o'xshamaydi: buzilgan shifrmatn uchun ML-KEM K̄ = J(z ‖ c) psevdotasodifiy kalitni
              qaytaradi (yashirin rad etish).
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-sm text-ink-2">Sizning taxminingiz b′:</span>
        <Button size="sm" onClick={() => doGuess(0)} disabled={!round || !!guess}>
          b′ = 0 — K_b haqiqiy
        </Button>
        <Button size="sm" onClick={() => doGuess(1)} disabled={!round || !!guess}>
          b′ = 1 — K_b tasodifiy
        </Button>
        <AnimatePresence>
          {guess && (
            <motion.span
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-sm ${guess.ok ? "border-good/40 bg-good/10 text-[#53c556]" : "border-crit/40 bg-crit/10 text-[#ff8a8b]"}`}
            >
              {guess.ok ? <IconCheck size={14} /> : <IconX size={14} />} {guess.ok ? "To'g'ri" : "Noto'g'ri"}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-bg-2 p-3">
          <div className="text-xs text-ink-3">Sizning natijangiz</div>
          <div className="mt-1 font-mono text-sm text-ink">
            {tally.n ? (
              <>
                {tally.wins} / {tally.n} to'g'ri · Pr[b′ = b] = {fmt(p, 2)} · Adv = |{fmt(p, 2)} − 0,5| = {fmt(Math.abs(p - 0.5), 2)}
              </>
            ) : (
              "hali raund o'ynalmadi"
            )}
          </div>
          <div className="mt-1 text-[0.7rem] text-ink-3">Bir necha raund o'ynang: natija 0,5 atrofida tebranadi.</div>
        </div>
        <div className="rounded-xl border border-line bg-bg-2 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-ink-3">Avtomatik hujumchi (400 raund, orakulga so'rov bilan)</div>
            <Button size="sm" onClick={autoPlay} className="whitespace-nowrap">
              <IconShuffle size={14} /> Ishga tushirish
            </Button>
          </div>
          <div className="mt-1 font-mono text-sm text-ink">
            {auto ? (
              <>
                Pr[b′ = b] = {fmt(ap, 3)} · Adv = {fmt(Math.abs(ap - 0.5), 3)} (statistik xato ±{fmt(se, 3)})
              </>
            ) : (
              "—"
            )}
          </div>
          <div className="mt-1 text-[0.7rem] text-ink-3">Hujumchi orakul javobini K_b bilan solishtirib taxmin qiladi — ustunlik statistik shovqin darajasida.</div>
        </div>
      </div>
    </DemoCard>
  );
}

/* ───────────────────────── Fujisaki–Okamoto (1.10) ───────────────────────── */

function seedBytes(seed: number, n: number) {
  const r = mulberry32(seed);
  return Uint8Array.from({ length: n }, () => Math.floor(r() * 256));
}

type FoState = { ek: Uint8Array; dk: Uint8Array; m: Uint8Array };

function initialFo(): FoState {
  const { publicKey, secretKey } = ml_kem768.keygen(seedBytes(2024, 64));
  return { ek: publicKey, dk: secretKey, m: seedBytes(813, 32) };
}

export function FoDemo() {
  const [s, setS] = useState<FoState>(initialFo);
  const [tamper, setTamper] = useState(false);

  const calc = useMemo(() => {
    const { ek, dk, m } = s;
    const h = sha3_256(ek);
    const g = sha3_512(cat(m, h));
    const Kf = g.slice(0, 32);
    const r = g.slice(32);
    const enc = ml_kem768.encapsulate(ek, m);
    const c = enc.cipherText;
    const cIn = c.slice();
    if (tamper) cIn[100] ^= 0x04;
    const Klib = ml_kem768.decapsulate(cIn, dk);
    const z = dk.slice(-32);
    const Kbar = shake256(cat(z, cIn), { dkLen: 32 });
    const accepted = eq(Klib, Kf);
    return { h, Kf, r, c, cIn, Klib, z, Kbar, encOk: eq(enc.sharedSecret, Kf), accepted, rejectOk: eq(Klib, Kbar) };
  }, [s, tamper]);

  function fresh() {
    const { publicKey, secretKey } = ml_kem768.keygen();
    setS({ ek: publicKey, dk: secretKey, m: rand(32) });
  }

  const dkParts = [
    { name: "dk_PKE", size: 1152, color: "var(--color-s7)" },
    { name: "ek", size: 1184, color: "var(--color-s1)" },
    { name: "H(ek)", size: 32, color: "var(--color-s3)" },
    { name: "z", size: 32, color: "var(--color-s4)" },
  ];

  return (
    <DemoCard
      title="FO transformatsiyasi ichidan: (1.10) ni kutubxona natijasiga qarshi tekshiramiz"
      badge="Jonli kriptografiya"
      subtitle="Quyidagi xeshlar brauzerda SHA3 bilan alohida hisoblanadi va @noble/post-quantum dagi FIPS 203 ML-KEM-768 natijasi bilan solishtiriladi."
    >
      <div className="mb-2 text-xs font-semibold tracking-wide text-ink-3 uppercase">ML-KEM-768 dekapsulyatsiya kaliti tuzilishi (2400 B)</div>
      <div className="flex h-9 w-full overflow-hidden rounded-lg border border-line text-[0.68rem] font-medium">
        {dkParts.map((p) => (
          <div
            key={p.name}
            className="flex min-w-[3.2rem] items-center justify-center border-r border-surface px-1 text-white last:border-r-0"
            style={{ flexGrow: p.size, flexBasis: 0, background: p.color }}
            title={`${p.name}: ${p.size} B`}
          >
            <span className="truncate">
              {p.name} · {fmt(p.size)}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-1.5 text-xs text-ink-3">
        dk = (dk_PKE ‖ ek ‖ H(ek) ‖ z): dekapsulyatsiyada qayta shifrlash uchun ek va H(ek) kerak, z esa rad etish urug'i.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button size="sm" onClick={fresh}>
          <IconShuffle size={14} /> Yangi kalitlar va m
        </Button>
        <Toggle checked={tamper} onChange={setTamper} tone="red" label="Hujumchi c dagi 1 bitni o'zgartiradi" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-line bg-bg-2 p-4">
          <div className="mb-3 text-sm font-semibold text-ink">Encaps(ek) — jo'natuvchi</div>
          <Step n={1} title="m ← tasodifiy 32 bayt" value={short(s.m, 16)} />
          <Step n={2} title="h = H(ek) = SHA3-256(ek)" value={short(calc.h, 16)} />
          <Step n={3} title="(K, r) = G(m ‖ h) = SHA3-512" value={`K = ${short(calc.Kf, 10)}  r = ${short(calc.r, 6)}`} />
          <Step n={4} title="c = K-PKE.Encrypt(ek, m; r)" value={`${short(calc.c, 12)} (${fmt(calc.c.length)} B)`} />
          <Verdict ok={calc.encOk} text={calc.encOk ? "Hisoblangan K kutubxonaning Encaps natijasi bilan bayt-ma-bayt mos" : "Mos kelmadi"} />
        </div>

        <div className="min-w-0 rounded-xl border border-line bg-bg-2 p-4">
          <div className="mb-3 text-sm font-semibold text-ink">Decaps(dk, c) — qabul qiluvchi</div>
          <Step n={1} title="m′ = K-PKE.Decrypt(dk_PKE, c)" value={tamper ? "c buzilgan → m′ boshqacha bo'ladi" : "m′ = m"} dim />
          <Step n={2} title="(K′, r′) = G(m′ ‖ h)" value={tamper ? "K′, r′ — boshqa qiymatlar" : `K′ = ${short(calc.Kf, 10)}`} dim />
          <Step n={3} title="c′ = K-PKE.Encrypt(ek, m′; r′)" value={tamper ? "c′ ≠ c (qayta shifrlash mos kelmaydi)" : "c′ = c"} dim />
          <div className="mt-2 rounded-lg border border-line bg-surface p-2.5 text-xs">
            <div className="mb-1.5 text-ink-3">4. c′ = c ? (doimiy vaqtli taqqoslash)</div>
            <Branch active={!tamper} label="ha → K′ qaytariladi" value={!tamper ? short(calc.Klib, 10) : "—"} good />
            <Branch active={tamper} label="yo'q → K̄ = J(z ‖ c) = SHAKE256" value={short(calc.Kbar, 10)} />
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={String(tamper) + toHex(calc.Klib, 4)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {tamper ? (
                <Verdict
                  ok={calc.rejectOk}
                  text={calc.rejectOk ? "Kutubxona qaytargan kalit = J(z ‖ c) — rad etish tarmog'i ishladi; hujumchi xato haqida hech narsa bilmaydi" : "Mos kelmadi"}
                />
              ) : (
                <Verdict ok={calc.accepted} text={calc.accepted ? "Kutubxona Decaps natijasi = K: ikki tomonda bir xil kalit" : "Mos kelmadi"} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-ink-3">
        K-PKE ning ichki qiymatlari (m′, c′) kutubxona tomonidan tashqariga chiqarilmaydi — 1–3-qadamlar sxema bo'yicha tavsiflangan; K, K′ va K̄
        esa haqiqiy hisoblangan.
      </p>
    </DemoCard>
  );
}

function Step({ n, title, value, dim }: { n: number; title: ReactNode; value: string; dim?: boolean }) {
  return (
    <div className="mb-2 flex gap-2.5">
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-s1/15 font-mono text-[0.68rem] font-semibold text-[#8fc3ff]">
        {n}
      </span>
      <div className="min-w-0">
        <div className="text-xs text-ink-2">{title}</div>
        <div className={`truncate font-mono text-[0.72rem] ${dim ? "text-ink-3" : "text-ink"}`}>{value}</div>
      </div>
    </div>
  );
}

function Branch({ active, label, value, good }: { active: boolean; label: string; value: string; good?: boolean }) {
  return (
    <motion.div
      animate={{ opacity: active ? 1 : 0.4 }}
      className={`mb-1 flex items-center justify-between gap-2 rounded-md border px-2 py-1 ${
        active ? (good ? "border-good/40 bg-good/10" : "border-warn/40 bg-warn/10") : "border-transparent"
      }`}
    >
      <span className="text-ink-2">{label}</span>
      <span className="truncate font-mono text-ink">{value}</span>
    </motion.div>
  );
}

function Verdict({ ok, text }: { ok: boolean; text: string }) {
  return (
    <div
      className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs leading-relaxed ${
        ok ? "border-good/40 bg-good/10 text-[#8fe39a]" : "border-crit/40 bg-crit/10 text-[#ff8a8b]"
      }`}
    >
      {ok ? <IconCheck size={14} className="mt-px shrink-0" /> : <IconX size={14} className="mt-px shrink-0" />}
      {text}
    </div>
  );
}
