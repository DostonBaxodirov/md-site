export type Section = {
  id: string;
  num: string;
  title: string;
  short: string;
  href: string;
  lead?: string;
};

export type Chapter = {
  id: string;
  num: string;
  title: string;
  href: string;
  available: boolean;
  summary: string;
  sections: Section[];
};

export const thesis = {
  title: "Postkvant kalit taqsimlash algoritmlarining samaradorligi va xavfsizligini tadqiq etish",
  kind: "Magistr akademik darajasini olish uchun yozilgan dissertatsiya",
  keywords: [
    "postkvant kriptografiya",
    "KEM",
    "ML-KEM",
    "Module-LWE",
    "HQC",
    "Shor algoritmi",
    "gibrid kalit almashinuvi",
    "TLS 1.3",
  ],
};

export const chapters: Chapter[] = [
  {
    id: "bob-1",
    num: "I",
    title: "Kvant xavfi va postkvant kriptografiyaning nazariy asoslari",
    href: "/bob-1",
    available: true,
    summary:
      "Nima uchun RSA, Diffie-Hellman va ECC kvant kompyuter oldida ojiz, Shor va Grover algoritmlari aslida nima qiladi, QKD va postkvant KEM qanday farqlanadi va NIST qaysi standartlarni tanladi.",
    sections: [
      {
        id: "1-1",
        num: "1.1",
        title: "Klassik asimmetrik kriptotizimlar va ularning kvant kompyuterlariga nisbatan zaifligi",
        short: "Klassik kriptotizimlar va kvant zaifligi",
        href: "/bob-1/1-1",
        lead: "Ochiq kalitli kriptografiya qanday ishlaydi, u qaysi matematik muammolarga tayanadi va nima uchun bu muammolarning barchasi bitta kvant hujumi oldida yiqiladi.",
      },
      {
        id: "1-2",
        num: "1.2",
        title: "Shor va Grover algoritmlarining ochiq kalitli kriptografiyaga ta'siri",
        short: "Shor va Grover algoritmlari",
        href: "/bob-1/1-2",
        lead: "Shor algoritmi faktorlashni davr topishga qanday keltiradi, unga qancha kubit kerak va Grover algoritmi simmetrik shifrlarga nima uchun unchalik xavfli emas.",
      },
      {
        id: "1-3",
        num: "1.3",
        title: "Kvant kalit taqsimlash (QKD) va postkvant KEM algoritmlarining qiyosiy tavsifi",
        short: "QKD va postkvant KEM",
        href: "/bob-1/1-3",
        lead: "Kalitni fizika qonunlari (QKD) yoki qiyin matematik muammolar (KEM) bilan himoyalashning ikki yo'li: ularning ishlash prinsipi, chegaralari va qiyosi.",
      },
      {
        id: "1-4",
        num: "1.4",
        title: "NIST PQC standartlashtirish jarayoni va KEM konsepsiyasi",
        short: "NIST PQC va KEM konsepsiyasi",
        href: "/bob-1/1-4",
        lead: "82 ta taklifdan FIPS 203 gacha: NIST tanlovi bosqichlari, xavfsizlik kategoriyalari, IND-CCA2 talabi va Fujisaki–Okamoto transformatsiyasi.",
      },
      {
        id: "xulosa",
        num: "✓",
        title: "I bob bo'yicha xulosalar",
        short: "Bob xulosalari va test",
        href: "/bob-1/xulosa",
        lead: "Bobning to'rtta asosiy xulosasi, ularni tasdiqlovchi raqamlar va o'zingizni tekshirish uchun test.",
      },
    ],
  },
  {
    id: "bob-2",
    num: "II",
    title: "Panjaralarga va kodlarga asoslangan kalit taqsimlash algoritmlari",
    href: "/bob-2",
    available: true,
    summary:
      "LWE, Ring-LWE va Module-LWE muammolari, ML-KEM ning ichki tuzilishi, Classic McEliece, BIKE va HQC, shuningdek sindirilgan SIKE va ko'p o'zgaruvchili sxemalar saboqlari.",
    sections: [
      {
        id: "2-1",
        num: "2.1",
        title: "Panjaralarga asoslangan matematik muammolar (LWE, Ring-LWE, Module-LWE)",
        short: "LWE, Ring-LWE, Module-LWE",
        href: "/bob-2/2-1",
        lead: "Panjara nima, nega kichik shovqin chiziqli tenglamalarni yechib bo'lmaydigan qiladi va Module-LWE nima uchun xavfsizlik, tezlik va moslashuvchanlikni eng yaxshi uyg'unlashtiradi.",
      },
      {
        id: "2-2",
        num: "2.2",
        title: "ML-KEM algoritmining ishlash mexanizmi va xavfsizlik darajalari",
        short: "ML-KEM mexanizmi",
        href: "/bob-2/2-2",
        lead: "FIPS 203 ichkarisidan: markazlashgan binomial shovqin, siqish, q = 3329 dagi NTT, K-PKE ning uch algoritmi, deshifrlash xatoligi va kirish tekshiruvlari.",
      },
      {
        id: "2-3",
        num: "2.3",
        title: "Kodlarga asoslangan KEM algoritmlari (Classic McEliece, BIKE, HQC)",
        short: "Kodli KEMlar",
        href: "/bob-2/2-3",
        lead: "Xatoni tuzatuvchi kodlar kriptografiyasi: sindromni dekodlash muammosi, Goppa kodli Classic McEliece, QC-MDPC li BIKE va nima uchun zaxira standart sifatida HQC tanlandi.",
      },
      {
        id: "2-4",
        num: "2.4",
        title: "Izogeniyaga asoslangan va ko'p o'zgaruvchili algoritmlar: zaifliklar va saboqlar",
        short: "Izogeniya va MQ saboqlari",
        href: "/bob-2/2-4",
        lead: "Eng ixcham kalitli SIKE qanday qilib bir soatda sindirildi, CSIDH nega kvant hujumga zaif va ko'p o'zgaruvchili KEMlar nima uchun NIST tanlovidan o'ta olmadi.",
      },
      {
        id: "xulosa",
        num: "✓",
        title: "II bob bo'yicha xulosalar",
        short: "Bob xulosalari va test",
        href: "/bob-2/xulosa",
        lead: "Bobning to'rtta asosiy xulosasi, ularni tasdiqlovchi raqamlar va o'zingizni tekshirish uchun test.",
      },
    ],
  },
  {
    id: "bob-3",
    num: "III",
    title: "Postkvant kalit taqsimlash algoritmlarining samaradorligi va xavfsizligini eksperimental tahlil qilish",
    href: "/bob-3",
    available: false,
    summary:
      "Kalit o'lchamlari, tezlik va xotira o'lchovlari, yon kanal hujumlari, ML-KEM ning TLS 1.3 va SSH dagi sinovlari hamda gibrid o'tish bo'yicha tavsiyalar.",
    sections: [
      { id: "3-1", num: "3.1", title: "Algoritmlarning unumdorligini baholash (kalit o'lchamlari, tezlik, xotira)", short: "Unumdorlikni baholash", href: "/bob-3/3-1" },
      { id: "3-2", num: "3.2", title: "Yon kanal va xatolik kiritish hujumlari xavfini tahlil qilish", short: "Yon kanal hujumlari", href: "/bob-3/3-2" },
      { id: "3-3", num: "3.3", title: "ML-KEM ni TLS 1.3 va SSH protokollariga integratsiyalash va sinov natijalari", short: "TLS 1.3 va SSH sinovlari", href: "/bob-3/3-3" },
      { id: "3-4", num: "3.4", title: "Gibrid (klassik + postkvant) kalit almashinuvi bo'yicha tavsiyalar", short: "Gibrid o'tish tavsiyalari", href: "/bob-3/3-4" },
    ],
  },
];

export const chapter1 = chapters[0];
export const chapter2 = chapters[1];

/** Bo'limlar orasidagi navigatsiya elementi. `num` bo'lmasa — bob sahifasiga havola. */
export type NavItem = { href: string; short: string; num?: string };

/** Manzil qaysi bobga tegishli ekanini aniqlaydi. */
export function chapterOf(href: string): Chapter {
  return chapters.find((c) => href === c.href || href.startsWith(c.href + "/")) ?? chapters[0];
}

export function sectionNeighbors(href: string) {
  const chapter = chapterOf(href);
  const ci = chapters.indexOf(chapter);
  const list = chapter.sections;
  const i = list.findIndex((s) => s.href === href);
  const nextChapter = chapters[ci + 1];
  const prev: NavItem = i > 0 ? list[i - 1] : { href: chapter.href, short: `${chapter.num} bob: umumiy ko'rinish` };
  let next: NavItem | null = null;
  if (i >= 0 && i < list.length - 1) next = list[i + 1];
  else if (nextChapter?.available) next = { href: nextChapter.href, short: `${nextChapter.num} bob: umumiy ko'rinish` };
  return { chapter, prev, next, current: list[i] };
}
