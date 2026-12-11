import type { Metadata } from "next";
import { chapter1 } from "@/lib/content";
import { ConceptMap } from "@/components/ch1/ConceptMap";
import { ChapterOverview } from "@/components/layout/ChapterOverview";

export const metadata: Metadata = {
  title: "I bob. Kvant xavfi va postkvant kriptografiyaning nazariy asoslari",
};

const questions: Record<string, string[]> = {
  "1-1": [
    "Nima uchun ochiq kalitli kriptografiya kerak bo'ldi?",
    "Diffie-Hellman, RSA va ECC qanday ishlaydi?",
    "Nima uchun uchalasi bitta kvant hujumiga zaif?",
    "HNDL hujumi nima uchun bugunning muammosi?",
  ],
  "1-2": [
    "Shor algoritmi faktorlashni qanday qilib davr topishga keltiradi?",
    "Kvant Furye almashtirishi va uzluksiz kasrlar nima uchun kerak?",
    "Kvant hujumi uchun qancha kubit kerak?",
    "Grover algoritmi AES ga qanchalik xavfli?",
  ],
  "1-3": [
    "BB84 protokoli tinglovchini qanday aniqlaydi?",
    "Nima uchun QKD masofasi 80–150 km bilan cheklangan?",
    "KEM qanday uch algoritmdan iborat?",
    "Gibrid kalit qachon xavfsiz qoladi?",
  ],
  "1-4": [
    "NIST tanlovi qanday bosqichlardan o'tdi?",
    "Xavfsizlik kategoriyalari va MAXDEPTH nima?",
    "Nima uchun Diffie-Hellman emas, aynan KEM?",
    "IND-CCA2 va Fujisaki–Okamoto transformatsiyasi qanday ishlaydi?",
  ],
};

export default function Chapter1Page() {
  return (
    <ChapterOverview
      chapter={chapter1}
      questions={questions}
      map={<ConceptMap />}
      intro={
        <>
          Bu bob butun dissertatsiyaning poydevori. Unda bugungi internet himoyasi qaysi matematik muammolarga tayanishi, kvant
          algoritmlari bu poydevorni qanday yemirishi, kalitni xavfsiz taqsimlashning ikki muqobil yo'li (fizik va matematik) hamda NIST
          tanlovi natijasida qabul qilingan standartlar tahlil qilinadi. II va III boblardagi ML-KEM, HQC tahlili va eksperimentlar aynan
          shu yerda qo'yilgan savollarga javob beradi.
        </>
      }
    />
  );
}
