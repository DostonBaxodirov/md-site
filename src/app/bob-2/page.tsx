import type { Metadata } from "next";
import { chapter2 } from "@/lib/content";
import { ConceptMap2 } from "@/components/ch2/ConceptMap";
import { ChapterOverview } from "@/components/layout/ChapterOverview";
import { StatTile } from "@/components/ui/Blocks";

export const metadata: Metadata = {
  title: "II bob. Panjaralarga va kodlarga asoslangan kalit taqsimlash algoritmlari",
};

const questions: Record<string, string[]> = {
  "2-1": [
    "Panjara nima va nega uning bazisi “tuzoq” bo'la oladi?",
    "Kichik shovqin chiziqli tizimni qanday qiyinlashtiradi?",
    "Ring-LWE va Module-LWE nimasi bilan farq qiladi?",
    "Amaliy xavfsizlik qanday baholanadi (Core-SVP)?",
  ],
  "2-2": [
    "ML-KEM qanday ikki qatlamdan iborat?",
    "CBD, siqish va NTT nima uchun kerak?",
    "Deshifrlash qachon xato beradi (DFR)?",
    "Nega amalda aynan ML-KEM-768 tanlanadi?",
  ],
  "2-3": [
    "Sindromni dekodlash muammosi nima?",
    "Classic McEliece kaliti nega bunchalik katta?",
    "BIKE nima uchun tanlanmadi?",
    "HQC qanday qilib zaxira standart bo'ldi?",
  ],
  "2-4": [
    "Izogeniya yo'lini topish nega qiyin edi?",
    "SIKE qanday qilib bir soatda sindirildi?",
    "CSIDH nega kvant hujumga zaif?",
    "MQ asosidagi KEMlar nima uchun yiqildi?",
  ],
};

export default function Chapter2Page() {
  return (
    <ChapterOverview
      chapter={chapter2}
      questions={questions}
      map={<ConceptMap2 />}
      intro={
        <>
          I bobda kvant xavfi va NIST tanlovi ko'rildi. Bu bob tanlangan algoritmlarning <strong className="text-ink">ichiga</strong> kiradi: ML-KEM
          tayanadigan panjara muammolari, algoritmning FIPS 203 dagi har bir qadami, zaxira sifatida taklif qilingan kodli KEMlar va sindirilgan
          oilalardan olingan saboqlar. Bob oxirida III bobdagi eksperimentlar uchun algoritmlar tanlovi asoslanadi.
        </>
      }
    >
      <section className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="ML-KEM-768, Core-SVP" value="2¹⁸³ / 2¹⁶⁶" sub="klassik / kvant (2.2-jadval)" tone="blue" />
        <StatTile label="NTT bilan ko'paytirish" value="640" sub="65 536 o'rniga modulli ko'paytirish" tone="aqua" />
        <StatTile label="Classic McEliece ek" value="0,26–1,3 MB" sub="shifrmatn esa 96–208 B" tone="orange" />
        <StatTile label="SIKEp434" value="≈ 1 soat" sub="bitta yadroda sindirildi (2022)" tone="violet" />
      </section>
    </ChapterOverview>
  );
}
