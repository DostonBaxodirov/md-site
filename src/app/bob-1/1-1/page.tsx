import type { Metadata } from "next";
import { SectionPage } from "@/components/layout/SectionPage";
import { Callout, KeyPoints } from "@/components/ui/Callout";
import { Cite, H2, Pill } from "@/components/ui/Blocks";
import { Formula, M } from "@/components/ui/Math";
import { KeyDistributionDemo, TrapdoorDemo } from "@/components/ch1/s11/KeyDemos";
import { DiffieHellmanDemo } from "@/components/ch1/s11/DiffieHellman";
import { RsaDemo } from "@/components/ch1/s11/Rsa";
import { EllipticCurveDemo, FiniteFieldCurveDemo } from "@/components/ch1/s11/EllipticCurves";
import { KeySizeChart } from "@/components/ch1/s11/Charts";
import { InterferenceDemo, PeriodDemo } from "@/components/ch1/s11/Quantum";
import { HndlDemo } from "@/components/ch1/s11/Hndl";

export const metadata: Metadata = {
  title: "1.1. Klassik asimmetrik kriptotizimlar va kvant zaifligi",
};

const toc = [
  { id: "muammo", title: "Kalit taqsimlash muammosi" },
  { id: "tuzoq", title: "Tuzoqli bir tomonlama funksiyalar" },
  { id: "uch-muammo", title: "Uchta matematik tayanch" },
  { id: "dh", title: "Diffie-Hellman" },
  { id: "rsa", title: "RSA" },
  { id: "ecc", title: "Elliptik egri chiziqlar (ECC)" },
  { id: "klassik-hujum", title: "Klassik hujumlar va kalit uzunligi" },
  { id: "hsp", title: "Kvant zaifligining umumiy sababi" },
  { id: "hndl", title: "HNDL: xavf bugundan boshlanadi" },
];

export default function Section11() {
  return (
    <SectionPage href="/bob-1/1-1" toc={toc} readMinutes={22} demos={10} formulas="(1.1)–(1.2)" refs={[1, 2, 3, 4, 7, 13, 58]}>
      <p>
        Internetdagi deyarli har bir xavfsiz ulanish — brauzerdagi qulf belgisi, bank ilovasi, VPN yoki SSH — ikki bosqichda ishlaydi.
        Avval tomonlar <strong>umumiy maxfiy kalitni kelishib oladi</strong>, so'ng shu kalit bilan ma'lumotni tez simmetrik shifr (masalan,
        AES) yordamida shifrlaydi. Ushbu bo'lim birinchi bosqichga — kalitni kelishib olishga bag'ishlangan: u qanday matematik
        muammolarga tayanadi va nima uchun kvant kompyuter aynan shu poydevorni yemiradi.
      </p>

      <H2 id="muammo" kicker="1-qadam">
        Kalit taqsimlash muammosi
      </H2>
      <p>
        Simmetrik shifrlashda shifrlash va deshifrlash uchun bitta kalit ishlatiladi. Muammo shundaki, bu kalitni oldindan, xavfsiz yo'l
        bilan har bir juftlikka yetkazish kerak. <M tex="n" /> ta abonent bir-biri bilan maxfiy yozishmoqchi bo'lsa, har bir juftlik uchun
        alohida kalit kerak:
      </p>
      <Formula tex={String.raw`\binom{n}{2} = \frac{n(n-1)}{2}`} title="Simmetrik kalitlar soni">
        Bu kvadratik o'sish: 1000 nafar xodimli tashkilot uchun 499 500 ta kalit kerak va ularning har biri kurer yoki shaxsiy uchrashuv
        orqali yetkazilishi lozim. Internet miqyosida bu umuman imkonsiz.
      </Formula>
      <p>
        1976-yilda Uitfild Diffi va Martin Xellman bu muammoni <strong>ochiq kalitli kriptografiya</strong> konsepsiyasi bilan hal qildi
        <Cite n={1} />. Har bir abonent bitta kalit juftiga ega bo'ladi: <em>ochiq kalit</em> hammaga e'lon qilinadi, <em>maxfiy kalit</em>{" "}
        esa faqat egasida qoladi. Endi kalitlar soni <M tex="n" /> ga teng va oldindan maxfiy kanal kerak emas.
      </p>
      <KeyDistributionDemo />

      <H2 id="tuzoq" kicker="2-qadam">
        Tuzoqli bir tomonlama funksiyalar
      </H2>
      <p>
        Ochiq kalitli kriptografiyaning matematik yuragi — <strong>tuzoqli bir tomonlama funksiyalar</strong> (trapdoor one-way functions).
        Dissertatsiyadagi ta'rifga ko'ra, <M tex="y = f(x)" /> ni hisoblash polinom vaqtda bajariladi, teskari <M tex="f^{-1}(y)" /> ni topish
        esa maxfiy tuzoq <M tex="t" /> ma'lum bo'lmaganda hech qanday ehtimoliy polinom algoritm bilan e'tiborli ehtimollikda bajarilmaydi.
      </p>
      <ul>
        <li>
          <strong>Bir tomonlama:</strong> to'g'ri yo'nalish oson (masalan, ikki tub sonni ko'paytirish), teskari yo'nalish amalda imkonsiz
          (ko'paytmani tub ko'paytuvchilarga ajratish).
        </li>
        <li>
          <strong>Tuzoqli:</strong> maxfiy qo'shimcha ma'lumot — tuzoq — ma'lum bo'lsa, teskari yo'nalish ham oson bo'ladi. Tuzoq maxfiy
          kalit vazifasini bajaradi.
        </li>
        <li>
          <strong>"Polinom vaqt"</strong> — kirish uzunligi <M tex="n" /> bit bo'lsa, amallar soni <M tex="n^2" />, <M tex="n^3" /> kabi
          o'sadi. <strong>"E'tiborli ehtimollik"</strong> — hujumchining omadi <M tex="1/\text{poly}(n)" /> dan katta bo'lishi. Xavfsiz
          tizimda bu ehtimollik har qanday polinomga teskari qiymatdan ham tezroq kamayadi.
        </li>
      </ul>
      <Callout variant="simple">
        Pochta qutisini tasavvur qiling: xat tashlash uchun teshik hammaga ochiq (ochiq kalit), lekin qutini ochish uchun kalit faqat
        egasida (tuzoq). Xat tashlash oson, ichidagisini olish esa kalitsiz qiyin.
      </Callout>
      <TrapdoorDemo />

      <H2 id="uch-muammo" kicker="3-qadam">
        Uchta matematik tayanch
      </H2>
      <p>Bugun amalda ishlatilayotgan barcha asimmetrik tizimlar atigi uchta matematik muammoga tayanadi:</p>
      <div className="not-prose my-6 grid gap-3 md:grid-cols-3">
        {[
          {
            k: "DLP",
            n: "Chekli maydonda diskret logarifm",
            f: String.raw`g^x \bmod p \;\to\; x`,
            u: "Diffie-Hellman, DSA, O'z DSt 1092:2009",
          },
          { k: "IFP", n: "Butun sonlarni faktorlash", f: String.raw`N = p\cdot q \;\to\; p,\,q`, u: "RSA (shifrlash, imzo, kalit transporti)" },
          {
            k: "ECDLP",
            n: "Elliptik egri chiziqda diskret logarifm",
            f: String.raw`Q = k\cdot P \;\to\; k`,
            u: "ECDH, ECDSA, EdDSA, X25519",
          },
        ].map((c) => (
          <div key={c.k} className="rounded-2xl border border-line bg-surface p-4">
            <div className="font-mono text-lg font-semibold text-[#8fc3ff]">{c.k}</div>
            <div className="mt-1 text-sm font-medium text-ink">{c.n}</div>
            <div className="my-3 rounded-lg bg-bg-2 px-3 py-2 text-center">
              <M tex={c.f} />
            </div>
            <div className="text-xs leading-relaxed text-ink-2">{c.u}</div>
          </div>
        ))}
      </div>
      <p>
        E'tibor bering: O'zbekistonning milliy elektron raqamli imzo standarti O'z DSt 1092:2009 ham diskret logarifm muammosiga asoslangan
        <Cite n={58} />. Demak, kvant tahdidi milliy axborot tizimlariga ham bevosita taalluqli.
      </p>

      <H2 id="dh" kicker="1976">
        Diffie-Hellman kalit almashinuvi
      </H2>
      <p>
        Ochiq parametrlar — xavfsiz tub son <M tex="p" /> va <M tex="q" /> tartibli generator <M tex="g" />. Alisa maxfiy <M tex="a" /> ni,
        Bob maxfiy <M tex="b" /> ni tanlaydi. Ular ochiq kanal orqali <M tex="A = g^a \bmod p" /> va <M tex="B = g^b \bmod p" /> ni almashadi
        va har biri umumiy kalitni hisoblaydi:
      </p>
      <Formula
        n="1.1"
        tex={String.raw`K = \left(g^{b}\right)^{a} \bmod p = \left(g^{a}\right)^{b} \bmod p = g^{ab} \bmod p`}
        symbols={[
          { s: "p", d: "katta xavfsiz tub son (amalda 2048–3072 bit)" },
          { s: "g", d: "guruh generatori, ochiq" },
          { s: "a,\\ b", d: "Alisa va Bobning maxfiy sonlari" },
          { s: "K", d: "umumiy maxfiy kalit — hech qachon uzatilmaydi" },
        ]}
      >
        Tenglik darajaga ko'tarishning kommutativligidan kelib chiqadi: <M tex="(g^b)^a = g^{ba} = g^{ab} = (g^a)^b" />. Aynan shu{" "}
        <strong>aniq kommutativ ayniyat</strong> postkvant sxemalarda yo'qoladi (1.4-bo'limga qarang).
      </Formula>
      <p>
        Tinglovchi (an'anaviy nomi — Eva) <M tex="g^a" /> va <M tex="g^b" /> ni ko'radi. Ulardan <M tex="K" /> ni topish uchun u{" "}
        <strong>hisoblash Diffie-Hellman muammosini (CDH)</strong>, umumiy holda esa diskret logarifm muammosini yechishi kerak.
      </p>
      <DiffieHellmanDemo />

      <H2 id="rsa" kicker="1978">
        RSA
      </H2>
      <p>
        Rivest, Shamir va Adleman tizimi <Cite n={2} /> faktorlash muammosiga tayanadi. Ikki katta tub son <M tex="p" /> va <M tex="q" />{" "}
        tanlanadi, ochiq eksponenta odatda <M tex="e = 65537" />:
      </p>
      <Formula
        title="RSA asosiy munosabatlari"
        tex={String.raw`\begin{aligned} N &= p\cdot q, \qquad \varphi(N) = (p-1)(q-1), \qquad d = e^{-1} \bmod \varphi(N) \\ C &= M^{e} \bmod N, \qquad M = C^{d} \bmod N \end{aligned}`}
        symbols={[
          { s: "(N,\\ e)", d: "ochiq kalit" },
          { s: "d", d: "maxfiy kalit (tuzoq)" },
          { s: "\\varphi(N)", d: "Eyler funksiyasi — faqat p, q ni bilgan hisoblay oladi" },
          { s: "M,\\ C", d: "ochiq matn va shifrmatn" },
        ]}
      />
      <p>
        Dissertatsiya muhim kuzatishni ta'kidlaydi: <strong>N ni faktorlagan tahlilchi d ni darhol hisoblaydi</strong>. Ya'ni RSA ning
        butun xavfsizligi bitta muammoga bog'liq. Quyidagi misolda buni o'zingiz tekshiring.
      </p>
      <RsaDemo />

      <H2 id="ecc" kicker="1985–1987">
        Elliptik egri chiziqli kriptografiya (ECC)
      </H2>
      <p>
        Miller va Koblitz <Cite n={[3, 4]} /> chekli maydon <M tex="GF(p)" /> ustidagi elliptik egri chiziq nuqtalaridan foydalanishni
        taklif qildi:
      </p>
      <Formula
        n="1.2"
        tex={String.raw`E:\; y^{2} \equiv x^{3} + ax + b \pmod{p}, \qquad 4a^{3} + 27b^{2} \not\equiv 0 \pmod{p}`}
        symbols={[
          { s: "a,\\ b", d: "egri chiziq koeffitsiyentlari" },
          { s: "p", d: "maydon xarakteristikasi (tub son)" },
          { s: "4a^3+27b^2", d: "diskriminant: nolga teng bo'lmasligi egri chiziqning silliqligini (singulyar emasligini) kafolatlaydi" },
        ]}
      >
        Nuqtalar cheksizlikdagi <M tex="\mathcal{O}" /> nuqta bilan birga <strong>Abel guruhini</strong> tashkil etadi: ikki nuqtani
        "qo'shish" mumkin va natija yana egri chiziqda yotadi.
      </Formula>
      <p>
        Guruhdagi asosiy amal — <strong>skalyar ko'paytirish</strong> <M tex="Q = k\cdot P" />, ya'ni <M tex="P" /> ni o'ziga{" "}
        <M tex="k" /> marta qo'shish. "Ikkilantirish va qo'shish" usuli bilan u <M tex="O(\log k)" /> qadamda bajariladi. Teskari muammo —
        ma'lum <M tex="P" /> va <M tex="Q" /> dan <M tex="k" /> ni topish (ECDLP) — uchun esa umumiy egri chiziqlarda subeksponensial hujum
        ma'lum emas.
      </p>
      <EllipticCurveDemo />
      <p>
        Kriptografiyada haqiqiy sonlar emas, chekli maydon ishlatiladi. U yerda "egri chiziq" nuqtalar to'plamiga aylanadi va{" "}
        <M tex="k\cdot G" /> nuqtalari tartibsiz sochilib ketadi — bu ECDLP qiyinligining vizual ko'rinishi.
      </p>
      <FiniteFieldCurveDemo />

      <H2 id="klassik-hujum" kicker="Klassik kriptotahlil">
        Klassik hujumlar va kalit uzunligi
      </H2>
      <p>Klassik kompyuterda ma'lum eng kuchli hujumlar ikki xil murakkablikka ega:</p>
      <Formula
        title="Eng yaxshi klassik hujumlar murakkabligi"
        tex={String.raw`\underbrace{L_N\!\left[\tfrac13;\,1{,}923\right] = e^{(1{,}923+o(1))\,(\ln N)^{1/3}(\ln\ln N)^{2/3}}}_{\text{GNFS: IFP va DLP uchun}} \qquad \underbrace{O\!\left(2^{b/2}\right)}_{\text{Pollard }\rho\text{: ECDLP uchun}}`}
      >
        Sonlar maydoni g'alviri (GNFS) <strong>subeksponensial</strong> — u to'liq tanlashdan ancha tez, shuning uchun RSA va DH da modul
        juda uzun bo'lishi kerak. ECDLP uchun Pollard <M tex="\rho" /> algoritmi esa <strong>to'liq eksponensial</strong>: <M tex="b" />{" "}
        bitli kalit uchun <M tex="2^{b/2}" /> qadam.
      </Formula>
      <p>
        Natijada 128 bitli xavfsizlik uchun RSA va DH da <strong>3072 bitli modul</strong>, ECC da esa atigi{" "}
        <strong>256 bitli kalit</strong> kerak <Cite n={13} />. Bu farq 1.2-bo'limda muhim rol o'ynaydi: qisqa kalit kvant hujumi uchun
        kamroq kubit talab qiladi.
      </p>
      <KeySizeChart />

      <H2 id="hsp" kicker="Asosiy g'oya">
        Kvant zaifligining umumiy sababi
      </H2>
      <p>
        IFP, DLP va ECDLP turli ko'rinsa-da, algebraik jihatdan <strong>bitta sinfga</strong> mansub: ularning barchasi chekli Abel
        guruhlaridagi <strong>yashirin qismguruh muammosiga (HSP)</strong> keltiriladi. Masalan, RSA uchun quyidagi funksiyaning davrini
        topish yetarli:
      </p>
      <Formula
        title="Davr topish masalasi"
        tex={String.raw`f(x) = a^{x} \bmod N, \qquad f(x + r) = f(x) \;\; \text{barcha } x \text{ uchun}`}
        symbols={[
          { s: "a", d: "N bilan o'zaro tub tasodifiy son" },
          { s: "r", d: "f ning davri — a ning N modul bo'yicha tartibi" },
        ]}
      />
      <PeriodDemo />
      <p>
        Klassik kompyuter katta <M tex="N" /> uchun davrni topa olmaydi — buning uchun juda ko'p qiymatni hisoblash kerak. Kvant kompyuter
        esa Abel guruhlaridagi HSP ni <strong>kvant Furye almashtirishi (QFT)</strong> yordamida polinom vaqtda yechadi.
      </p>
      <Callout variant="warning" title="Keng tarqalgan noto'g'ri tasavvur">
        <p>
          Kvant kompyuter "barcha qiymatlarni bir vaqtda hisoblab, to'g'risini tanlaydi" degan gap noto'g'ri: superpozitsiyadagi holatni
          o'lchaganda <strong>faqat bitta tasodifiy natija</strong> olinadi. Dissertatsiyada ta'kidlanganidek, tezlanish manbai —{" "}
          <strong>interferensiya</strong>: davrga mos holatlar amplitudasi kuchayadi, qolganlari bir-birini so'ndiradi.
        </p>
      </Callout>
      <InterferenceDemo />

      <H2 id="hndl" kicker="Amaliy xavf">
        HNDL: xavf bugundan boshlanadi
      </H2>
      <p>
        Kriptografik ahamiyatga ega kvant kompyuter (CRQC) hali yo'q. Lekin dissertatsiya ta'kidlaydiki, amaliy xavf{" "}
        <strong>bugunning o'zida mavjud</strong> <Cite n={7} />: hujumchi TLS yoki VPN orqali kelishilgan efemer kalitlar va shifrlangan
        trafikni hozir yozib olib, CRQC paydo bo'lgach ochishi mumkin. Bu hujum <strong>Harvest Now, Decrypt Later</strong> (HNDL) — "hozir
        yig'ib ol, keyin deshifrla" deb ataladi.
      </p>
      <Callout variant="example" title="Kimlar uchun xavf eng yuqori?">
        Tibbiy yozuvlar, davlat siri, diplomatik yozishmalar, bank va soliq ma'lumotlari, intellektual mulk — ya'ni 10–30 yil davomida maxfiy
        qolishi kerak bo'lgan har qanday ma'lumot. Bugun ECDHE bilan himoyalangan trafik kelajakda Shor algoritmi bilan ochilishi mumkin.
      </Callout>
      <HndlDemo />
      <p>
        Shuning uchun dissertatsiya xulosasiga ko'ra, uzoq muddat maxfiy bo'lishi kerak bo'lgan ma'lumotlar uchun{" "}
        <strong>kalit almashinuvini postkvant algoritmlarga o'tkazish birinchi navbatdagi vazifa</strong>. E'tibor bering: imzolarni almashtirish
        unchalik shoshilinch emas — imzoni soxtalashtirish uchun hujumchiga kvant kompyuter imzo tekshirilayotgan paytda kerak, kalit
        almashinuvini ochish uchun esa istalgan vaqtda.
      </p>
      <div className="my-6 flex flex-wrap gap-2">
        <Pill tone="crit">Kalit almashinuvi — HNDL ga zaif, birinchi navbatda</Pill>
        <Pill tone="warn">Raqamli imzo — CRQC paydo bo'lgandan keyin xavfli</Pill>
      </div>

      <KeyPoints
        items={[
          <>
            Ochiq kalitli kriptografiya <strong>n(n − 1)/2</strong> ta oldindan taqsimlangan kalit muammosini hal qiladi va tuzoqli bir
            tomonlama funksiyalarga tayanadi.
          </>,
          <>
            Amaldagi barcha asimmetrik tizimlar uchta muammoga asoslangan: <strong>DLP</strong> (DH, DSA, O'z DSt 1092:2009),{" "}
            <strong>IFP</strong> (RSA) va <strong>ECDLP</strong> (ECDH, ECDSA, EdDSA).
          </>,
          <>
            Klassik hujumlar tufayli 128 bitli xavfsizlik uchun RSA/DH da <strong>3072 bit</strong>, ECC da <strong>256 bit</strong> kalit
            kerak.
          </>,
          <>
            Uchala muammo ham Abel guruhlaridagi <strong>yashirin qismguruh muammosiga</strong> keltiriladi — kvant kompyuter uni QFT va
            interferensiya yordamida polinom vaqtda yechadi.
          </>,
          <>
            <strong>HNDL hujumi</strong> xavfni bugunga ko'chiradi: uzoq muddatli maxfiy ma'lumotlar uchun kalit almashinuvini postkvant
            algoritmlarga o'tkazish birinchi navbatdagi vazifa.
          </>,
        ]}
      />
    </SectionPage>
  );
}
