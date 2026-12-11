import { Quiz, type QuizQuestion } from "@/components/ui/Quiz";

const QUESTIONS: QuizQuestion[] = [
  {
    q: "RSA, Diffie–Hellman va ECC ning kvant zaifligi qaysi umumiy matematik muammoga keltiriladi?",
    options: [
      "Abel guruhlaridagi yashirin qismguruh muammosi (HSP)",
      "Panjaradagi eng qisqa vektor muammosi (SVP)",
      "Xesh funksiya kolliziyasini topish",
      "Kvadratik tenglamalar tizimini yechish (MQ)",
    ],
    correct: 0,
    why: "Faktorlash ham, diskret logarifm ham Abel guruhidagi davr/qismguruhni topishga keladi — Shor algoritmi aynan shu masalani polinom vaqtda yechadi.",
    href: "/bob-1/1-1#hsp",
    section: "1.1",
  },
  {
    q: "Shor algoritmi butun sonni faktorlashni qaysi masalaga keltiradi?",
    options: [
      "Saralash masalasiga",
      "f(x) = aˣ mod N funksiyasining davri r ni topishga",
      "Grafdagi eng qisqa yo'lni topishga",
      "Chiziqli tenglamalar tizimini yechishga",
    ],
    correct: 1,
    why: "Davr r juft va a^(r/2) ≢ −1 (mod N) bo'lsa, gcd(a^(r/2) ± 1, N) N ning bo'luvchilarini beradi. Davrni kvant Furye almashtirishi topadi.",
    href: "/bob-1/1-2#shor-qadam",
    section: "1.2",
  },
  {
    q: "Nima uchun P-256 egri chizig'i RSA-3072 dan oldinroq zaiflashadi?",
    options: [
      "ECC kvant xatolariga sezgirroq",
      "P-256 ga Grover algoritmi ham qo'llanadi",
      "Kaliti qisqaroq: Shor uchun kamroq mantiqiy kubit kerak (≈ 2330 ga qarshi ≈ 6146)",
      "RSA-3072 kvant hujumlariga chidamli",
    ],
    correct: 2,
    why: "Klassik hujumlarga qarshi qisqa kalit afzallik edi, kvant hujumda esa aksincha: P-256 uchun 2330, RSA-3072 uchun 6146 mantiqiy kubit kerak.",
    href: "/bob-1/1-2#resurslar",
    section: "1.2",
  },
  {
    q: "Grover algoritmi AES-256 ga qanday ta'sir qiladi?",
    options: [
      "Uni polinom vaqtda sindiradi",
      "Nazariy jihatdan 2²⁵⁶ → 2¹²⁸ iteratsiya; MAXDEPTH tufayli amalda bundan ham qimmat — AES-256 yetarli",
      "Hech qanday ta'sir qilmaydi",
      "Xavfsizlikni 2⁶⁴ gacha tushiradi",
    ],
    correct: 1,
    why: "Grover faqat kvadratik tezlanish beradi va yaxshi parallellashmaydi (G ≈ 2ᵏ/D). Shuning uchun AES-256 uzoq muddatli himoya uchun yetarli.",
    href: "/bob-1/1-2#grover-chegara",
    section: "1.2",
  },
  {
    q: "BB84 da Eva \"ushlab qolib qayta yuborish\" hujumini qilsa, qancha bit xatoligi (QBER) paydo bo'ladi?",
    options: ["0%", "≈ 11%", "25%", "50%"],
    correct: 2,
    why: "Eva bazisni 1/2 ehtimollik bilan noto'g'ri tanlaydi va bunday holda Bob 1/2 ehtimollik bilan xato bit oladi: 1/2 · 1/2 = 1/4.",
    href: "/bob-1/1-3#qber",
    section: "1.3",
  },
  {
    q: "Quyidagilardan qaysi biri QKD ning global internetda postkvant KEM o'rnini bosa olmasligining sababi EMAS?",
    options: [
      "Masofa cheklovi (PLOB chegarasi)",
      "Uzoq masofada ishonchli tugunlar kerakligi",
      "Kvant mexanikasi QKD xavfsizligini asoslay olmasligi",
      "Autentifikatsiya uchun baribir oldindan taqsimlangan kalit yoki imzo kerakligi",
    ],
    correct: 2,
    why: "QKD ning nazariy xavfsizligi fizika qonunlariga asoslangan — muammo amaliyotda: masofa, ishonchli tugunlar, autentifikatsiya va narx.",
    href: "/bob-1/1-3#toshiqlar",
    section: "1.3",
  },
  {
    q: "NIST 2025-yil martida qaysi KEM ni zaxira standart sifatida tanladi?",
    options: ["SIKE", "Classic McEliece", "BIKE", "HQC"],
    correct: 3,
    why: "4-bosqich yakunida kodlarga asoslangan HQC tanlandi; u FIPS 207 sifatida standartlashtirilmoqda. SIKE esa 2022-yilda sindirilgan.",
    href: "/bob-1/1-4#bosqichlar",
    section: "1.4",
  },
  {
    q: "MAXDEPTH = 2⁶⁴ bo'lganda AES-128 ga kvant hujum kamida nechta ventil talab qiladi?",
    options: ["2⁶⁴", "2⁹³", "2¹²⁸", "2¹⁵⁷"],
    correct: 1,
    why: "G ≈ 2¹⁵⁷ / MAXDEPTH = 2¹⁵⁷⁻⁶⁴ = 2⁹³ — (1.8) formula.",
    href: "/bob-1/1-4#maxdepth",
    section: "1.4",
  },
  {
    q: "ML-KEM buzilgan (o'zgartirilgan) shifrmatnga qanday javob beradi?",
    options: [
      "\"Shifrmatn noto'g'ri\" degan xato qaytaradi",
      "Psevdotasodifiy kalit K̄ = J(z ‖ c) qaytaradi — yashirin rad etish",
      "Ulanishni uzib, sababini xabar qiladi",
      "Yangi dk kalitini generatsiya qiladi",
    ],
    correct: 1,
    why: "FO transformatsiyasida qayta shifrlash mos kelmasa, hujumchiga hech qanday signal bermaslik uchun tasodifiy ko'rinadigan K̄ qaytariladi.",
    href: "/bob-1/1-4#fo",
    section: "1.4",
  },
  {
    q: "\"Hozir yig', keyin deshifrla\" (HNDL) tahdidining mohiyati nimada?",
    options: [
      "Hujumchi bugun shifrlangan trafikni saqlab qo'yadi va kvant kompyuter paydo bo'lgach deshifrlaydi",
      "Kvant kompyuter ma'lumotni tezroq yig'adi",
      "Shifrlangan ma'lumot vaqt o'tishi bilan o'z-o'zidan ochiladi",
      "Bu faqat imzolarga tegishli tahdid",
    ],
    correct: 0,
    why: "Shuning uchun uzoq vaqt sir saqlanishi kerak bo'lgan ma'lumotlar uchun postkvant KEM ga o'tish bugundan zarur (Mosca tengsizligi).",
    href: "/bob-1/1-1#hndl",
    section: "1.1",
  },
];

export function ChapterQuiz() {
  return <Quiz questions={QUESTIONS} chapter="I bob" />;
}
