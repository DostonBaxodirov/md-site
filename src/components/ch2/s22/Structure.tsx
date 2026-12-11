"use client";

import { useState, type ReactNode } from "react";
import { ml_kem1024, ml_kem512, ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { sha3_256 } from "@noble/hashes/sha3.js";
import { DemoCard } from "@/components/ui/Blocks";
import { Button, Segmented } from "@/components/ui/Controls";
import { IconCheck, IconKey, IconPlay, IconX } from "@/components/ui/Icons";
import { fmt, toHex } from "@/lib/format";

const KEMS = {
  512: { kem: ml_kem512, k: 2, du: 10, dv: 4 },
  768: { kem: ml_kem768, k: 3, du: 10, dv: 4 },
  1024: { kem: ml_kem1024, k: 4, du: 11, dv: 5 },
} as const;
type P = keyof typeof KEMS;

type Seg = { name: ReactNode; bytes: number; color: string; note: string; data?: Uint8Array };

function ByteBar({ title, segs }: { title: string; segs: Seg[] }) {
  const total = segs.reduce((s, x) => s + x.bytes, 0);
  return (
    <div className="rounded-xl border border-line bg-bg-2 p-3">
      <div className="mb-2 flex items-baseline justify-between text-sm">
        <span className="font-mono font-semibold text-ink">{title}</span>
        <span className="tabular font-mono text-xs text-ink-3">{fmt(total)} B</span>
      </div>
      <div className="flex h-7 w-full overflow-hidden rounded-md">
        {segs.map((s, i) => (
          <div
            key={i}
            className="h-full border-r border-bg-2 last:border-0"
            style={{ width: `${(s.bytes / total) * 100}%`, minWidth: 6, background: s.color }}
            title={`${s.note}: ${s.bytes} B`}
          />
        ))}
      </div>
      <div className="mt-2 grid gap-1.5">
        {segs.map((s, i) => (
          <div key={i} className="grid grid-cols-[0.75rem_minmax(0,1fr)_auto] items-center gap-2 text-xs">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />
            <span className="min-w-0 truncate text-ink-2">
              <span className="font-mono text-ink">{s.name}</span> — {s.note}
              {s.data && <span className="ml-2 font-mono text-ink-3">{toHex(s.data, 10)}…</span>}
            </span>
            <span className="tabular font-mono text-ink-3">{fmt(s.bytes)} B</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** ByteDecode₁₂: har 3 bayt → 2 ta 12 bitli koeffitsiyent. */
function decode12(bytes: Uint8Array, count: number) {
  const out: number[] = [];
  for (let i = 0; out.length < count; i += 3) {
    out.push(bytes[i] | ((bytes[i + 1] & 0x0f) << 8));
    out.push((bytes[i + 1] >> 4) | (bytes[i + 2] << 4));
  }
  return out.slice(0, count);
}

export function MlKemAnatomy() {
  const [p, setP] = useState<P>(768);
  const [st, setSt] = useState<{ p: P; ek: Uint8Array; dk: Uint8Array; c: Uint8Array } | null>(null);
  const { kem, k, du, dv } = KEMS[p];

  function run() {
    const { publicKey, secretKey } = kem.keygen();
    const { cipherText } = kem.encapsulate(publicKey);
    setSt({ p, ek: publicKey, dk: secretKey, c: cipherText });
  }

  const cur = st && st.p === p ? st : null;
  const t = 384 * k;
  const ekSegs: Seg[] = [
    { name: "t̂", bytes: t, color: "var(--color-s1)", note: "Encode₁₂(t̂): 256k koeffitsiyent × 12 bit", data: cur?.ek.slice(0, t) },
    { name: "ρ", bytes: 32, color: "var(--color-s4)", note: "Â ni generatsiya qiluvchi urug'", data: cur?.ek.slice(t) },
  ];
  const dkSegs: Seg[] = [
    { name: "dk_PKE", bytes: t, color: "var(--color-s2)", note: "Encode₁₂(ŝ) — maxfiy", data: cur?.dk.slice(0, t) },
    { name: "ek", bytes: t + 32, color: "var(--color-s1)", note: "ochiq kalit nusxasi", data: cur?.dk.slice(t, 2 * t + 32) },
    { name: "H(ek)", bytes: 32, color: "var(--color-s7)", note: "SHA3-256(ek)", data: cur?.dk.slice(2 * t + 32, 2 * t + 64) },
    { name: "z", bytes: 32, color: "var(--color-s5)", note: "yashirin rad etish urug'i", data: cur?.dk.slice(2 * t + 64) },
  ];
  const c1 = 32 * du * k;
  const cSegs: Seg[] = [
    { name: "c₁", bytes: c1, color: "var(--color-s3)", note: `Compress_${du}(u): ${k}·256·${du} bit`, data: cur?.c.slice(0, c1) },
    { name: "c₂", bytes: 32 * dv, color: "var(--color-s4)", note: `Compress_${dv}(v): 256·${dv} bit`, data: cur?.c.slice(c1) },
  ];

  const hashOk = cur ? toHex(sha3_256(cur.ek)) === toHex(cur.dk.slice(2 * t + 32, 2 * t + 64)) : null;
  const embedOk = cur ? toHex(cur.ek) === toHex(cur.dk.slice(t, 2 * t + 32)) : null;
  const coeffs = cur ? decode12(cur.ek, 8) : null;

  return (
    <DemoCard
      title="Haqiqiy ML-KEM kalitlari ichida nima bor?"
      badge="Jonli kriptografiya"
      subtitle="@noble/post-quantum (FIPS 203) bilan kalit yaratiladi va baytlar standartdagi tuzilma bo'yicha qismlarga ajratiladi. H(ek) ni qayta hisoblab, dk ichidagi nusxa bilan solishtiramiz."
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <Segmented
          label="Parametrlar"
          value={p}
          onChange={setP}
          options={[
            { value: 512, label: "ML-KEM-512" },
            { value: 768, label: "ML-KEM-768" },
            { value: 1024, label: "ML-KEM-1024" },
          ]}
        />
        <Button variant="primary" size="sm" onClick={run}>
          <IconKey size={14} /> Kalit yaratish va inkapsulyatsiya
        </Button>
      </div>
      <div className="grid gap-3">
        <ByteBar title="ek (inkapsulyatsiya kaliti)" segs={ekSegs} />
        <ByteBar title="dk (dekapsulyatsiya kaliti)" segs={dkSegs} />
        <ByteBar title="c (shifrmatn)" segs={cSegs} />
      </div>
      {cur ? (
        <div className="mt-4 grid gap-3 text-sm md:grid-cols-3">
          <Check ok={!!hashOk} title="SHA3-256(ek) = dk dagi H(ek)" />
          <Check ok={!!embedOk} title="dk ichidagi ek nusxasi = ek" />
          <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
            <div className="text-xs text-ink-3">t̂ ning dastlabki koeffitsiyentlari (ByteDecode₁₂)</div>
            <div className="tabular font-mono text-xs text-ink">{coeffs?.join(", ")} …</div>
            <div className="text-[0.7rem] text-ink-3">barchasi &lt; q = 3329</div>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm text-ink-3">Tugmani bosing: o'lchamlar standart bo'yicha ko'rsatilgan, baytlar esa kalit yaratilgach paydo bo'ladi.</p>
      )}
    </DemoCard>
  );
}

function Check({ ok, title }: { ok: boolean; title: string }) {
  return (
    <div className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${ok ? "border-good/40 bg-good/[0.06]" : "border-crit/40 bg-crit/[0.06]"}`}>
      {ok ? <IconCheck size={16} className="text-[#53c556]" /> : <IconX size={16} className="text-[#ff8a8b]" />}
      <span className="text-ink">{title}</span>
    </div>
  );
}

/* ───────────────────────── Kirish tekshiruvlari ───────────────────────── */

type Case = "ok" | "modulus" | "short" | "hash" | "clen";

const CASES: { value: Case; label: string; what: string; where: "encaps" | "decaps" }[] = [
  { value: "ok", label: "To'g'ri kalitlar", what: "Hech narsa o'zgartirilmaydi.", where: "encaps" },
  { value: "modulus", label: "Koeffitsiyent ≥ q", what: "ek dagi birinchi 12 bitli koeffitsiyent 4095 ga almashtiriladi (q = 3329 dan katta).", where: "encaps" },
  { value: "short", label: "ek qisqa", what: "ek ning oxirgi 10 bayti kesib tashlanadi: uzunlik 384k + 32 ga teng emas.", where: "encaps" },
  { value: "hash", label: "dk dagi H(ek) buzilgan", what: "dk ichidagi H(ek) ning bitta biti o'zgartiriladi.", where: "decaps" },
  { value: "clen", label: "c uzunligi noto'g'ri", what: "Shifrmatnga bitta ortiqcha bayt qo'shiladi.", where: "decaps" },
];

export function InputChecksDemo() {
  const [cs, setCs] = useState<Case>("modulus");
  const [out, setOut] = useState<{ cs: Case; ok: boolean; msg: string } | null>(null);
  const info = CASES.find((c) => c.value === cs)!;

  function run() {
    const kem = ml_kem768;
    const { publicKey, secretKey } = kem.keygen();
    try {
      if (info.where === "encaps") {
        let ek = publicKey.slice();
        if (cs === "modulus") {
          ek[0] = 0xff;
          ek[1] |= 0x0f;
        }
        if (cs === "short") ek = ek.slice(0, ek.length - 10);
        const { cipherText, sharedSecret } = kem.encapsulate(ek);
        const back = kem.decapsulate(cipherText, secretKey);
        setOut({ cs, ok: true, msg: `Qabul qilindi. Umumiy kalit ${toHex(sharedSecret, 8)}… ikkala tomonda ${toHex(back) === toHex(sharedSecret) ? "bir xil" : "har xil"}.` });
      } else {
        const { cipherText } = kem.encapsulate(publicKey);
        let c = cipherText.slice();
        const dk = secretKey.slice();
        if (cs === "hash") dk[2 * 1152 + 32 + 5] ^= 0x01;
        if (cs === "clen") {
          const ext = new Uint8Array(c.length + 1);
          ext.set(c);
          c = ext;
        }
        kem.decapsulate(c, dk);
        setOut({ cs, ok: true, msg: "Qabul qilindi." });
      }
    } catch (e) {
      setOut({ cs, ok: false, msg: e instanceof Error ? e.message : String(e) });
    }
  }

  const res = out && out.cs === cs ? out : null;
  return (
    <DemoCard
      title="FIPS 203 kirish tekshiruvlari: buzilgan kalitni sinab ko'ring"
      badge="Jonli kriptografiya"
      subtitle="ML-KEM-768 kalitlari yaratiladi, so'ng tanlangan buzilish kiritiladi. Standartga mos kutubxona noto'g'ri kirishni ishlatishdan oldin rad etishi kerak."
    >
      <Segmented value={cs} onChange={(v) => setCs(v)} size="sm" options={CASES.map((c) => ({ value: c.value, label: c.label }))} />
      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
        <p className="text-sm leading-relaxed text-ink-2">
          <span className="mr-2 rounded-md border border-line bg-bg-2 px-1.5 py-0.5 font-mono text-xs text-ink-3">{info.where === "encaps" ? "Encaps" : "Decaps"}</span>
          {info.what}
        </p>
        <Button size="sm" variant="primary" onClick={run}>
          <IconPlay size={14} /> Sinash
        </Button>
      </div>
      {res && (
        <div className={`mt-4 rounded-xl border p-4 ${res.ok ? "border-good/40 bg-good/[0.06]" : "border-crit/40 bg-crit/[0.06]"}`}>
          <div className="flex items-center gap-2 font-semibold text-ink">
            {res.ok ? <IconCheck size={16} className="text-[#53c556]" /> : <IconX size={16} className="text-[#ff8a8b]" />}
            {res.ok ? "Qabul qilindi" : "Rad etildi"}
          </div>
          <div className="mt-1 font-mono text-xs break-words text-ink-2">{res.msg}</div>
          {!res.ok && (
            <p className="mt-2 text-sm text-ink-2">
              {res.cs === "modulus"
                ? "Modul tekshiruvi: Encode₁₂(Decode₁₂(ek)) = ek sharti buzildi. Bunday kalit bilan ishlash yon kanal va kalitni noto'g'ri talqin qilish xavfini tug'diradi."
                : res.cs === "hash"
                  ? "Yaxlitlik tekshiruvi: dk ichidagi H(ek) qayta hisoblangan SHA3-256(ek) ga mos kelmadi — dk buzilgan yoki almashtirilgan."
                  : "Uzunlik tekshiruvi: kirish standartdagi aniq o'lchamga teng emas."}
            </p>
          )}
        </div>
      )}
    </DemoCard>
  );
}
