import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { SectionPage } from "@/components/layout/SectionPage";
import { Callout } from "@/components/ui/Callout";
import { Cite, H2, StatTile } from "@/components/ui/Blocks";
import { IconArrowRight, IconLock } from "@/components/ui/Icons";
import { ChapterQuiz2 } from "@/components/ch2/Quiz";
import { chapters } from "@/lib/content";

export const metadata: Metadata = {
  title: "II bob bo'yicha xulosalar",
};

const toc = [
  { id: "zanjir", title: "Bobning mantiqiy zanjiri" },
  { id: "xulosa-1", title: "1. Module-LWE" },
  { id: "xulosa-2", title: "2. ML-KEM samaradorligi" },
  { id: "xulosa-3", title: "3. Kodli KEMlar" },
  { id: "xulosa-4", title: "4. III bob uchun tanlov" },
  { id: "test", title: "Test" },
  { id: "keyingi", title: "III bob" },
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
    title: "Module-LWE — xavfsizlik, tezlik va moslashuvchanlikning eng yaxshi uyg'unligi",
    thesis: (
      <>
        LWE, Ring-LWE va Module-LWE ni qiyosiy tahlil qilish Module-LWE umumiy panjaralar xavfsizligi, NTT tezligi va parametr
        moslashuvchanligini eng yaxshi uyg'unlashtirishini ko'rsatadi. Real parametrlar xavfsizligi asimptotik reduksiyalar bilan emas, Core-SVP
        modeli bilan baholanadi; kvant elaklash eksponentani 0,292β dan 0,265β gacha kamaytiradi xolos <Cite n={[33, 34, 35, 38, 40]} />.
      </>
    ),
    stats: [
      { label: "Sof LWE kaliti (FrodoKEM-976)", value: "15 632 B", sub: "ML-KEM-768 dan 13 barobar katta", tone: "orange" },
      { label: "Kvant elaklash", value: "0,292 → 0,265", sub: "eksponenta atigi ~9% kamayadi", tone: "violet" },
      { label: "ML-KEM-768 (β ≈ 623)", value: "2¹⁸³ / 2¹⁶⁶", sub: "Core-SVP: klassik / kvant", tone: "blue" },
    ],
    links: [
      { href: "/bob-2/2-1#mlwe", label: "2.1 · Module-LWE" },
      { href: "/bob-2/2-1#kriptotahlil", label: "2.1 · Core-SVP kalkulyatori" },
    ],
  },
  {
    id: "xulosa-2",
    n: 2,
    title: "ML-KEM samaradorligi NTT, CBD, siqish va FO bilan ta'minlanadi",
    thesis: (
      <>
        ML-KEM ning samaradorligi q = 3329 dagi 7 qatlamli NTT, doimiy vaqtli CBD generatori, siqish funksiyalari va FO transformatsiyasi bilan
        ta'minlanadi. ML-KEM-768 (ek 1184 B, c 1088 B, 3-kategoriya, DFR 2⁻¹⁶⁴) umumiy maqsadli tarmoqlar uchun asosiy nomzod{" "}
        <Cite n={[14, 37]} />.
      </>
    ),
    stats: [
      { label: "NTT sohasida ko'paytirish", value: "640", sub: "65 536 o'rniga — ~100 barobar kam", tone: "aqua" },
      { label: "Siqish (ML-KEM-768)", value: "1536 → 1088 B", sub: "shifrmatn ~30% qisqaradi", tone: "blue" },
      { label: "ML-KEM-768 DFR", value: "2⁻¹⁶⁴", sub: "|Δ| < q/4 ≈ 832 buzilish ehtimoli", tone: "violet" },
    ],
    links: [
      { href: "/bob-2/2-2#ntt", label: "2.2 · NTT" },
      { href: "/bob-2/2-2#decrypt", label: "2.2 · Shovqin va DFR" },
    ],
  },
  {
    id: "xulosa-3",
    n: 3,
    title: "Kodli KEMlar: McEliece — konservativ, BIKE — tanlanmadi, HQC — zaxira",
    thesis: (
      <>
        Kodli KEMlar orasida Classic McEliece eng konservativ (DFR = 0), lekin katta ochiq kaliti sababli statik tizimlar uchun mos; BIKE DFR ni
        ishonchli baholash qiyinligi sababli tanlanmagan; HQC esa ochiq RMRS dekodlash va analitik DFR bahosi tufayli zaxira standart bo'ldi{" "}
        <Cite n={[25, 41, 44, 45, 47]} />.
      </>
    ),
    stats: [
      { label: "Classic McEliece", value: "261 KB – 1,3 MB", sub: "ochiq kalit; shifrmatn 96–208 B", tone: "orange" },
      { label: "BIKE talabi", value: "DFR ≤ 2⁻¹²⁸", sub: "tajribada tekshirib bo'lmaydi", tone: "violet" },
      { label: "HQC (FIPS 207)", value: "zaxira", sub: "ochiq RMRS dekoder, analitik DFR", tone: "aqua" },
    ],
    links: [
      { href: "/bob-2/2-3#mceliece", label: "2.3 · Classic McEliece" },
      { href: "/bob-2/2-3#hqc", label: "2.3 · HQC" },
    ],
  },
  {
    id: "xulosa-4",
    n: 4,
    title: "Sindirilgan oilalar III bob uchun tanlovni asoslaydi",
    thesis: (
      <>
        SIKE ning sindirilishi, CSIDH ning subeksponensial kvant hujumga zaifligi va MQ sxemalarining algebraik hujumlarga moyilligi III bobda
        eksperimental tahlil obyekti sifatida ML-KEM, HQC, Classic McEliece va gibrid sxemalarni tanlashni asoslaydi <Cite n={[49, 51, 53]} />.
      </>
    ),
    stats: [
      { label: "SIKEp434", value: "≈ 1 soat", sub: "bitta yadroda (Castryck–Decru, 2022)", tone: "orange" },
      { label: "CSIDH-512", value: "< 1-kategoriya", sub: "Kuperberg: subeksponensial kvant", tone: "violet" },
      { label: "III bob obyektlari", value: "4 ta", sub: "ML-KEM, HQC, McEliece, gibrid", tone: "blue" },
    ],
    links: [
      { href: "/bob-2/2-4#hujum", label: "2.4 · Castryck–Decru hujumi" },
      { href: "/bob-2/2-4#saboq", label: "2.4 · Asosiy saboq" },
    ],
  },
];

const CHAIN = [
  { k: "Asos", t: "Module-LWE", d: "Shovqinli chiziqli tenglamalar; Core-SVP bilan baholanadigan xavfsizlik.", href: "/bob-2/2-1" },
  { k: "Algoritm", t: "ML-KEM", d: "NTT, CBD, siqish va FO: kichik kalit, yuqori tezlik, DFR 2⁻¹⁶⁴.", href: "/bob-2/2-2" },
  { k: "Zaxira", t: "HQC · McEliece", d: "Boshqa matematika: sindromni dekodlash. BIKE — DFR tufayli yo'q.", href: "/bob-2/2-3" },
  { k: "Saboq", t: "SIKE · MQ", d: "Kalitni kichraytirish uchun qo'shilgan tuzilma hujumga yo'l ochadi.", href: "/bob-2/2-4" },
];

export default function ChapterTwoSummary() {
  const ch3 = chapters[2];
  return (
    <SectionPage href="/bob-2/xulosa" toc={toc} readMinutes={8} demos={1} refs={[14, 25, 33, 34, 35, 37, 38, 40, 41, 44, 45, 47, 49, 51, 53]}>
      <p>
        II bobda postkvant KEMlarning matematik asoslari va ichki tuzilishi tahlil qilindi: panjara muammolaridan ML-KEM ning har bir qadamigacha,
        kodli zaxira algoritmlardan sindirilgan oilalar saboqlarigacha. Dissertatsiya bob yakunida to'rtta asosiy xulosa chiqaradi.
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
        II bob bo'yicha test
      </H2>
      <p>Quyidagi savollar bobning barcha to'rt bo'limini qamraydi. Har bir javobdan keyin qisqa izoh va tegishli bo'limga havola chiqadi.</p>
      <ChapterQuiz2 />

      <H2 id="keyingi" kicker="Davomi">
        III bob: {ch3.title}
      </H2>
      <div className="my-6 rounded-2xl border border-dashed border-line-2 bg-surface/60 p-5">
        <div className="flex items-center gap-2 text-sm text-ink-3">
          <IconLock size={15} /> Tez orada
        </div>
        <p className="mt-2 text-ink-2">{ch3.summary}</p>
        <ul className="bare mt-4 grid gap-2 sm:grid-cols-2">
          {ch3.sections.map((s) => (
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
