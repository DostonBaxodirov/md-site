import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { SectionPage } from "@/components/layout/SectionPage";
import { Callout } from "@/components/ui/Callout";
import { Cite, H2, StatTile } from "@/components/ui/Blocks";
import { IconArrowRight, IconLock } from "@/components/ui/Icons";
import { ChapterQuiz } from "@/components/ch1/Quiz";
import { chapters } from "@/lib/content";

export const metadata: Metadata = {
  title: "I bob bo'yicha xulosalar",
};

const toc = [
  { id: "zanjir", title: "Bobning mantiqiy zanjiri" },
  { id: "xulosa-1", title: "1. Shor va klassik tizimlar" },
  { id: "xulosa-2", title: "2. Grover va simmetrik shifrlar" },
  { id: "xulosa-3", title: "3. QKD ning o'rni" },
  { id: "xulosa-4", title: "4. NIST standartlari" },
  { id: "test", title: "Test" },
  { id: "keyingi", title: "II bob" },
];

type Conclusion = {
  id: string;
  n: number;
  title: string;
  thesis: ReactNode;
  stats: { label: string; value: string; sub: string; tone: "blue" | "violet" | "aqua" | "orange" }[];
  links: { href: string; label: string }[];
};

const CONCLUSIONS: Conclusion[] = [
  {
    id: "xulosa-1",
    n: 1,
    title: "Klassik ochiq kalitli kriptografiya Shor algoritmi oldida ojiz",
    thesis: (
      <>
        Adabiyotlar tahlili ko'rsatadiki, RSA, DH va ECC ning barchasi Abel guruhlaridagi yashirin qismguruh muammosiga keltiriladi va Shor
        algoritmi ularni polinom vaqtda yechadi. Kalit qisqaroq bo'lgani uchun P-256 (2330 mantiqiy kubit) RSA-3072 dan (6146 kubit) oldinroq
        zaiflashadi. RSA-2048 uchun fizik kubit bahosi 2019–2025-yillarda 20 barobar kamaydi <Cite n={[5, 9, 11, 12]} />.
      </>
    ),
    stats: [
      { label: "P-256 uchun", value: "2330", sub: "mantiqiy kubit", tone: "blue" },
      { label: "RSA-3072 uchun", value: "6146", sub: "mantiqiy kubit", tone: "violet" },
      { label: "RSA-2048, fizik kubitlar", value: "20 mln → <1 mln", sub: "2019 → 2025-yil: 20 barobar kam", tone: "orange" },
    ],
    links: [
      { href: "/bob-1/1-1#hsp", label: "1.1 · Kvant zaifligining umumiy sababi" },
      { href: "/bob-1/1-2#resurslar", label: "1.2 · Qancha kubit kerak?" },
    ],
  },
  {
    id: "xulosa-2",
    n: 2,
    title: "Grover simmetrik kriptografiyaga cheklangan ta'sir qiladi",
    thesis: (
      <>
        Grover algoritmi simmetrik kalitlarga nazariy kvadratik tezlanish beradi, lekin MAXDEPTH cheklovi tufayli amaliy ta'siri cheklangan;
        AES-256 va SHA-384 uzoq muddatli himoya uchun yetarli <Cite n={[6, 28]} />.
      </>
    ),
    stats: [
      { label: "Grover tezlanishi", value: "√N", sub: "faqat kvadratik, eksponensial emas", tone: "aqua" },
      { label: "AES-128, MAXDEPTH = 2⁶⁴", value: "≥ 2⁹³", sub: "kvant ventil, (1.8) formula", tone: "blue" },
      { label: "Uzoq muddat uchun", value: "AES-256", sub: "va SHA-384", tone: "violet" },
    ],
    links: [
      { href: "/bob-1/1-2#grover-chegara", label: "1.2 · Groverning amaliy chegaralari" },
      { href: "/bob-1/1-4#maxdepth", label: "1.4 · MAXDEPTH" },
    ],
  },
  {
    id: "xulosa-3",
    n: 3,
    title: "QKD global tarmoqlarda postkvant KEM o'rnini bosa olmaydi",
    thesis: (
      <>
        QKD axborot-nazariy xavfsizlik bersa-da, masofa (PLOB chegarasi), ishonchli tugunlar, autentifikatsiya va narx tufayli global
        tarmoqlarda postkvant KEM o'rnini bosa olmaydi; u faqat magistral kanallarda gibrid qatlam sifatida qo'llanishi mumkin{" "}
        <Cite n={[18, 19, 21]} />.
      </>
    ),
    stats: [
      { label: "Tinglovchi aniqlanadi", value: "QBER 25%", sub: "ushlab qolib qayta yuborishda", tone: "aqua" },
      { label: "Kalit olish chegarasi", value: "QBER < ~11%", sub: "(1.4) formula", tone: "blue" },
      { label: "Tijoriy masofa", value: "80–150 km", sub: "nuqtadan-nuqtaga", tone: "orange" },
    ],
    links: [
      { href: "/bob-1/1-3#toshiqlar", label: "1.3 · QKD ning to'rtta to'sig'i" },
      { href: "/bob-1/1-3#gibrid", label: "1.3 · Gibrid yondashuv" },
    ],
  },
  {
    id: "xulosa-4",
    n: 4,
    title: "ML-KEM — asosiy standart, HQC — zaxira",
    thesis: (
      <>
        NIST jarayoni natijasida ML-KEM (FIPS 203) asosiy, HQC (FIPS 207, tayyorlanmoqda) zaxira KEM standarti bo'ldi; IND-CCA2 xavfsizlik FO
        transformatsiyasi bilan ta'minlanadi. NIST IR 8547 klassik algoritmlardan voz kechishning aniq muddatlarini (2030/2035) belgiladi{" "}
        <Cite n={[14, 25, 26, 29]} />.
      </>
    ),
    stats: [
      { label: "Asosiy KEM", value: "FIPS 203", sub: "ML-KEM, 2024-yil 13-avgust", tone: "blue" },
      { label: "Zaxira KEM", value: "HQC", sub: "FIPS 207, 2027-yilda kutilmoqda", tone: "aqua" },
      { label: "Klassik algoritmlar", value: "2030 / 2035", sub: "eskirgan / taqiqlangan", tone: "orange" },
    ],
    links: [
      { href: "/bob-1/1-4#standartlar", label: "1.4 · Standartlar va muddatlar" },
      { href: "/bob-1/1-4#fo", label: "1.4 · FO transformatsiyasi" },
    ],
  },
];

const CHAIN = [
  { k: "Muammo", t: "Kvant kompyuter", d: "Shor RSA/DH/ECC ni polinom vaqtda sindiradi; HNDL xavfi bugundan boshlanadi.", href: "/bob-1/1-1" },
  { k: "Ko'lam", t: "Shor ≫ Grover", d: "Ochiq kalitli tizimlar butunlay, simmetriklar esa faqat qisman zaiflashadi.", href: "/bob-1/1-2" },
  { k: "Tanlov", t: "QKD yoki KEM?", d: "Fizik yondashuv cheklangan; global yechim — matematik postkvant KEM.", href: "/bob-1/1-3" },
  { k: "Yechim", t: "ML-KEM + HQC", d: "NIST standartlari, IND-CCA2, FO transformatsiyasi va o'tish muddatlari.", href: "/bob-1/1-4" },
];

export default function ChapterOneSummary() {
  const ch2 = chapters[1];
  return (
    <SectionPage href="/bob-1/xulosa" toc={toc} readMinutes={8} demos={1} refs={[5, 6, 9, 11, 12, 14, 18, 19, 21, 25, 26, 28, 29]}>
      <p>
        I bobda kvant kompyuterlari klassik kriptografiyaga qanday tahdid solishi, bu tahdidga qarshi qanday yondashuvlar mavjudligi va
        nima uchun aynan postkvant KEM global yechim ekanligi nazariy jihatdan asoslandi. Dissertatsiya bob yakunida to'rtta asosiy xulosa
        chiqaradi.
      </p>

      <H2 id="zanjir" kicker="Umumiy manzara">
        Bobning mantiqiy zanjiri
      </H2>
      <div className="my-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CHAIN.map((c, i) => (
          <Link
            key={c.k}
            href={c.href}
            className="plain group relative rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-s1/40 hover:bg-surface-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[0.7rem] tracking-wider text-[#7db8ff] uppercase">
                {i + 1}. {c.k}
              </span>
              <IconArrowRight size={14} className="text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
            </div>
            <div className="mt-2 font-semibold text-ink">{c.t}</div>
            <p className="mt-1 text-sm leading-relaxed text-ink-2">{c.d}</p>
          </Link>
        ))}
      </div>

      {CONCLUSIONS.map((c) => (
        <section key={c.id}>
          <H2 id={c.id} kicker={`${c.n}-xulosa`}>
            {c.title}
          </H2>
          <Callout variant="thesis">{c.thesis}</Callout>
          <div className="my-5 grid gap-3 sm:grid-cols-3">
            {c.stats.map((s) => (
              <StatTile key={s.label} label={s.label} value={s.value} sub={s.sub} tone={s.tone} />
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {c.links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="plain inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink-2 transition-colors hover:border-s1/40 hover:text-ink"
              >
                {l.label} <IconArrowRight size={13} />
              </Link>
            ))}
          </div>
        </section>
      ))}

      <H2 id="test" kicker="Mustahkamlash">
        I bob bo'yicha test
      </H2>
      <p>Quyidagi savollar bobning barcha to'rt bo'limini qamraydi. Har bir javobdan keyin qisqa izoh va tegishli bo'limga havola chiqadi.</p>
      <ChapterQuiz />

      <H2 id="keyingi" kicker="Davomi">
        II bob: {ch2.title}
      </H2>
      <div className="my-6 rounded-2xl border border-dashed border-line-2 bg-surface/60 p-5">
        <div className="flex items-center gap-2 text-sm text-ink-3">
          <IconLock size={15} /> Tez orada
        </div>
        <p className="mt-2 text-ink-2">{ch2.summary}</p>
        <ul className="bare mt-4 grid gap-2 sm:grid-cols-2">
          {ch2.sections.map((s) => (
            <li key={s.id} className="flex gap-2 rounded-xl border border-line bg-bg-2 px-3 py-2 text-sm text-ink-2">
              <span className="font-mono text-ink-3">{s.num}</span>
              {s.title}
            </li>
          ))}
        </ul>
      </div>
    </SectionPage>
  );
}
