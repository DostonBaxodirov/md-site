import { Quiz, type QuizQuestion } from "@/components/ui/Quiz";

const QUESTIONS: QuizQuestion[] = [
  {
    q: "LWE da shovqin e = 0 bo'lsa, maxfiy s ni topish qanchalik qiyin?",
    options: [
      "Juda qiyin — eksponensial vaqt kerak",
      "Oson: chiziqli tizim Gauss usuli bilan O(n³) da yechiladi",
      "Faqat kvant kompyuterda yechiladi",
      "Yechim mavjud emas",
    ],
    correct: 1,
    why: "Qiyinlikni aynan kichik shovqin yaratadi: Gauss usulida u katta koeffitsiyentlarga ko'payib, butun yechimga tarqaladi (s′ = s + A⁻¹e).",
    href: "/bob-2/2-1#lwe",
    section: "2.1",
  },
  {
    q: "Module-LWE da (ML-KEM) xavfsizlik darajasini oshirish uchun nima o'zgaradi?",
    options: ["Halqa darajasi n = 256 dan 512 ga", "Modul q = 3329 dan kattaroqqa", "Faqat modul rangi k ∈ {2, 3, 4}", "Xesh funksiyalar"],
    correct: 2,
    why: "n = 256 va q = 3329 o'zgarmaydi, NTT bloki ham o'sha. Faqat k o'zgaradi — shuning uchun Module-LWE Ring-LWE dan moslashuvchanroq.",
    href: "/bob-2/2-1#mlwe",
    section: "2.1",
  },
  {
    q: "Kvant elaklash panjaralarga qarshi hujum eksponentasini qanchalik kamaytiradi?",
    options: ["Polinom vaqtgacha (Shor kabi)", "Ikki barobar (Grover kabi)", "0,292β dan 0,265β gacha — taxminan 9%", "Umuman kamaytirmaydi"],
    correct: 2,
    why: "Core-SVP modelida klassik narx 2^(0,292β), kvant 2^(0,265β). ML-KEM-768 uchun bu 183 → 166 bit.",
    href: "/bob-2/2-1#kvant",
    section: "2.1",
  },
  {
    q: "Nima uchun Z₃₃₂₉ da X²⁵⁶ + 1 chiziqli emas, kvadratik ko'paytuvchilarga ajraladi?",
    options: [
      "Chunki 3329 tub son emas",
      "Chunki 3328 soni 256 ga bo'linadi, lekin 512 ga bo'linmaydi — 512-darajali ildiz yo'q",
      "Chunki ζ = 17 juft son emas",
      "Chunki NTT faqat kvadratik ko'phadlar bilan ishlaydi",
    ],
    correct: 1,
    why: "Chiziqli ko'paytuvchilarga ajratish uchun 512-darajali ibtidoiy ildiz kerak bo'lardi. U yo'q, shuning uchun (2.8) da 128 ta X² − γᵢ ko'paytuvchi.",
    href: "/bob-2/2-2#ntt",
    section: "2.2",
  },
  {
    q: "NTT sohasida ikki ko'phadni ko'paytirish nechta modulli ko'paytirishni talab qiladi?",
    options: ["256", "640", "8 192", "65 536"],
    correct: 1,
    why: "128 ta chiziqli juftlik × 5 ko'paytirish = 640. Maktab usulida esa 256² = 65 536.",
    href: "/bob-2/2-2#ntt",
    section: "2.2",
  },
  {
    q: "K-PKE deshifrlashda xabar biti qachon to'g'ri tiklanadi?",
    options: ["Har doim", "|Δᵢ| < q/4 ≈ 832 bo'lsa", "Δᵢ = 0 bo'lsa", "|Δᵢ| < q/2 bo'lsa"],
    correct: 1,
    why: "w = Δ + ⌈q/2⌋·m. Shovqin q/4 dan kichik bo'lsa, wᵢ 0 yoki q/2 atrofida qoladi va bit to'g'ri aniqlanadi. Aks holda bit xato chiqadi — bu ehtimollik DFR deyiladi.",
    href: "/bob-2/2-2#decrypt",
    section: "2.2",
  },
  {
    q: "NIST BIKE ni zaxira standart sifatida nima uchun tanlamadi?",
    options: [
      "Kalitlari juda katta",
      "Shor algoritmiga zaif",
      "DFR asosan tajriba va ekstrapolyatsiya bilan baholangan; noto'g'ri baho reaksiya hujumlariga olib kelishi mumkin",
      "Juda sekin ishlaydi",
    ],
    correct: 2,
    why: "IND-CCA2 xavfsizlik uchun DFR ning ishonchli yuqori chegarasi kerak (≤ 2⁻¹²⁸). BGF dekoderida uni analitik isbotlash qiyin; HQC da esa DFR analitik.",
    href: "/bob-2/2-3#bike",
    section: "2.3",
  },
  {
    q: "Classic McEliece qaysi holatda eng mos?",
    options: [
      "Har bir TLS ulanishida yangi kalit bilan (efemer)",
      "Statik kalitli VPN va arxiv shifrlashda",
      "Faqat raqamli imzolar uchun",
      "IoT qurilmalarida, chunki kaliti eng kichik",
    ],
    correct: 1,
    why: "Ochiq kaliti 261 KB – 1 MB, lekin shifrmatni atigi 96–208 B va DFR = 0. Kalit bir marta tarqatilsa, katta hajm o'zini oqlaydi.",
    href: "/bob-2/2-3#mceliece",
    section: "2.3",
  },
  {
    q: "SIKE ni sindirishda Castryck va Decru asosan nimadan foydalandi?",
    options: [
      "Shor algoritmidan",
      "Ochiq kalitdagi raqib buralish nuqtalarining obrazlaridan (Kani teoremasi, Abel sirtlari)",
      "Kalit generatsiyasidagi dasturiy xatodan",
      "Yon kanal (vaqt) o'lchovlaridan",
    ],
    correct: 1,
    why: "pk_A = (E_A, φ_A(P_B), φ_A(Q_B)) dagi qo'shimcha nuqtalar maxfiy izogeniyani bit-bitlab tiklashga imkon berdi — klassik kompyuterda ~1 soat.",
    href: "/bob-2/2-4#hujum",
    section: "2.4",
  },
  {
    q: "CSIDH Castryck–Decru hujumiga chidamli. Uning asosiy zaifligi nimada?",
    options: [
      "Kalitlari juda katta",
      "Kommutativligi tufayli yashirin siljish masalasiga keladi — Kuperberg algoritmi subeksponensial kvant vaqtda yechadi",
      "DFR yuqori",
      "Shor algoritmi uni polinom vaqtda sindiradi",
    ],
    correct: 1,
    why: "Peikert (2020) tahliliga ko'ra CSIDH-512 1-kategoriyaga javob bermaydi; xavfsiz parametrlar bir necha ming bitli p talab qiladi.",
    href: "/bob-2/2-4#csidh",
    section: "2.4",
  },
];

export function ChapterQuiz2() {
  return <Quiz questions={QUESTIONS} chapter="II bob" />;
}
