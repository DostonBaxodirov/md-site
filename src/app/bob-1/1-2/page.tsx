import type { Metadata } from "next";
import { SectionPage } from "@/components/layout/SectionPage";
import { Callout, KeyPoints } from "@/components/ui/Callout";
import { Cite, H2, H3 } from "@/components/ui/Blocks";
import { Formula, M } from "@/components/ui/Math";
import { QftSpectrum, ShorStepper } from "@/components/ch1/s12/Shor";
import { GroverDemo } from "@/components/ch1/s12/Grover";
import { ComplexityChart, PhysicalQubitsChart, QubitResourcesChart, SearchCostChart } from "@/components/ch1/s12/Charts";
import { ImpactTable } from "@/components/ch1/s12/ImpactTable";

export const metadata: Metadata = {
  title: "1.2. Shor va Grover algoritmlarining ochiq kalitli kriptografiyaga ta'siri",
};

const toc = [
  { id: "shor", title: "Shor algoritmi: g'oya" },
  { id: "shor-qadam", title: "Faktorlash bosqichma-bosqich" },
  { id: "qft", title: "QFT va uzluksiz kasrlar" },
  { id: "murakkablik", title: "Eksponensialdan polinomgacha" },
  { id: "resurslar", title: "Qancha kubit kerak?" },
  { id: "fizik", title: "Fizik kubitlar bahosi pasaymoqda" },
  { id: "grover", title: "Grover algoritmi" },
  { id: "grover-chegara", title: "Groverning amaliy chegaralari" },
  { id: "jadval", title: "1.1-jadval: primitivlarga ta'sir" },
  { id: "ikki-javob", title: "Ikki xil javob" },
];

export default function Section12() {
  return (
    <SectionPage href="/bob-1/1-2" toc={toc} readMinutes={20} demos={8} formulas="(1.3)" refs={[5, 6, 9, 10, 11, 12, 28]}>
      <p>
        1.1-bo'limda RSA, Diffie-Hellman va ECC ning barchasi bitta umumiy muammoga — Abel guruhlarida davr topishga keltirilishini ko'rdik.
        Bu bo'limda shu muammoni yechadigan <strong>Shor algoritmi</strong> va simmetrik shifrlarga ta'sir qiladigan{" "}
        <strong>Grover algoritmi</strong> batafsil ko'rib chiqiladi: ular aslida nima qiladi, qancha kvant resursi talab qiladi va nima uchun
        ularning kriptografiyaga ta'siri tubdan farq qiladi.
      </p>

      <H2 id="shor" kicker="1994">
        Shor algoritmi: g'oya
      </H2>
      <p>
        Piter Shor algoritmi <Cite n={5} /> <M tex="b" /> bitli sonni faktorlash va diskret logarifmni <strong>O(b³) vaqtda</strong> va{" "}
        <strong>O(b) kubit</strong> bilan yechadi. Bu — eksponensial (aniqrog'i, subeksponensial) klassik murakkablikdan polinom
        murakkablikka sakrash. Algoritmning asosiy hiylasi: faktorlash masalasi <strong>davr topish masalasiga</strong> keltiriladi.
      </p>
      <p>
        Tasodifiy <M tex="a" /> (bunda <M tex="\gcd(a, N) = 1" />) uchun <M tex="a^r \equiv 1 \pmod N" /> shartini qanoatlantiruvchi eng
        kichik <M tex="r" /> kvant usulda topiladi. Agar <M tex="r" /> juft va <M tex="a^{r/2} \not\equiv -1 \pmod N" /> bo'lsa (RSA moduli
        uchun buning ehtimolligi kamida 1/2), u holda:
      </p>
      <Formula
        n="1.3"
        tex={String.raw`\left(a^{r/2} - 1\right)\left(a^{r/2} + 1\right) \equiv 0 \pmod{N}`}
        symbols={[
          { s: "a", d: "N bilan o'zaro tub tasodifiy asos" },
          { s: "r", d: "a ning N modul bo'yicha tartibi (davri)" },
          { s: "N", d: "faktorlanadigan son (RSA moduli p·q)" },
        ]}
      >
        Bu tenglik <M tex="a^r - 1 \equiv 0" /> ni kvadratlar ayirmasi ko'rinishida yozishdan kelib chiqadi. N ikki qavsning birortasini ham
        to'liq bo'lmaydi, lekin ularning ko'paytmasini bo'ladi — demak, <M tex="\gcd(a^{r/2} \pm 1,\; N)" /> orqali <M tex="p" /> va{" "}
        <M tex="q" /> topiladi. EKUB ni Evklid algoritmi klassik kompyuterda bir zumda hisoblaydi.
      </Formula>

      <H2 id="shor-qadam" kicker="Interaktiv">
        Faktorlash bosqichma-bosqich
      </H2>
      <p>
        Quyidagi demoda algoritmning to'liq sxemasini kichik sonlarda sinab ko'ring. E'tibor bering, kvant kompyuter faqat ikkinchi qadamda
        kerak bo'ladi; qolgan qismlar — EKUB hisoblash va shartlarni tekshirish — oddiy klassik hisob.
      </p>
      <ShorStepper />
      <Callout variant="example" title="Qo'lda hisoblangan misol: N = 15, a = 7">
        <p>
          7 ning darajalari mod 15: 7¹ ≡ 7, 7² ≡ 4, 7³ ≡ 13, 7⁴ ≡ 1. Demak <strong>r = 4</strong> (juft). <M tex="7^{2} \bmod 15 = 4 \neq 14" />
          , shart bajarildi. <M tex="\gcd(4 - 1, 15) = 3" />, <M tex="\gcd(4 + 1, 15) = 5" />. Natija: <strong>15 = 3 × 5</strong>.
        </p>
      </Callout>

      <H2 id="qft" kicker="Kvant qism">
        Kvant Furye almashtirishi va uzluksiz kasrlar
      </H2>
      <p>Dissertatsiyaga ko'ra, davr ikki registrli sxemada QFT va o'lchash natijasini uzluksiz kasrlarga yoyish orqali aniqlanadi:</p>
      <ol>
        <li>
          Birinchi registr <M tex="Q = 2^q \geq N^2" /> ta holatning teng superpozitsiyasiga keltiriladi: <M tex="\frac{1}{\sqrt Q}\sum_x |x\rangle" />.
        </li>
        <li>
          Ikkinchi registrga <M tex="f(x) = a^x \bmod N" /> hisoblanadi: <M tex="\frac{1}{\sqrt Q}\sum_x |x\rangle|a^x \bmod N\rangle" />. Bu
          bosqich modulli darajaga ko'tarish sxemasi bo'lib, algoritmning eng "qimmat" qismi.
        </li>
        <li>
          Ikkinchi registr o'lchanadi. Birinchi registrda faqat <M tex="x_0, x_0 + r, x_0 + 2r, \ldots" /> qoladi — davriy holat.
        </li>
        <li>
          Birinchi registrga <strong>QFT</strong> qo'llanadi. Interferensiya tufayli amplitudalar <M tex="Q/r" /> ning karralilarida
          to'planadi.
        </li>
        <li>
          O'lchash natijasi <M tex="y \approx s\cdot Q/r" />. <M tex="y/Q" /> kasrini uzluksiz kasrga yoyib, maxraji <M tex="N" /> dan kichik
          eng yaxshi yaqinlashish <M tex="s/r" /> topiladi.
        </li>
      </ol>
      <QftSpectrum />
      <p>
        DLP va ECDLP uchun ham xuddi shu g'oya ishlaydi, faqat <strong>ikki o'lchovli QFT</strong> qo'llaniladi va maxfiy <M tex="k" />{" "}
        chiziqli modulli bog'lanishdan topiladi. Shuning uchun Shor algoritmi RSA, DH va ECC ni bir yo'la "yopadi".
      </p>

      <H2 id="murakkablik" kicker="Taqqoslash">
        Eksponensialdan polinomgacha
      </H2>
      <p>
        Shor algoritmining kriptografiyaga ta'sirini to'liq his qilish uchun klassik va kvant murakkablikni bitta grafikda solishtiraylik.
        Klassik hujum (GNFS) uchun modul uzunligini ikki barobar oshirish ishni astronomik darajada ko'paytiradi; Shor uchun esa atigi
        sakkiz barobar (<M tex="2^3" />).
      </p>
      <ComplexityChart />
      <Callout variant="idea">
        Shuning uchun RSA va ECC da kalitni uzaytirish kvant hujumidan himoya qilmaydi: 2048 bitdan 15 360 bitga o'tish klassik hujumchi
        uchun ishni <M tex="2^{144}" /> barobar oshiradi, Shor uchun esa bor-yo'g'i bir necha yuz barobar.
      </Callout>

      <H2 id="resurslar" kicker="Resurslar">
        Kvant resurslari: qancha kubit kerak?
      </H2>
      <p>
        Dissertatsiyada keltirilgan baholar <strong>ECC ning RSA dan oldinroq zaiflashishini</strong> ko'rsatadi, chunki ECC kaliti
        qisqaroq. Ikkita asosiy natija:
      </p>
      <div className="my-6 grid gap-4 md:grid-cols-2">
        <Formula
          title="ECC: Roetteler va boshq. [9]"
          tex={String.raw`9n + 2\lceil \log_2 n \rceil + 10`}
          symbols={[{ s: "n", d: "egri chiziq o'lchami, bit" }]}
        >
          P-256 uchun <strong>2330 mantiqiy kubit</strong> va taxminan <M tex="1{,}26\cdot 10^{11}" /> Toffoli ventili.
        </Formula>
        <Formula title="RSA: Häner va boshq. [10]" tex={String.raw`2n + 2`} symbols={[{ s: "n", d: "modul uzunligi, bit" }]}>
          RSA-2048 ga <strong>4098</strong>, RSA-3072 ga <strong>6146</strong> mantiqiy kubit.
        </Formula>
      </div>
      <QubitResourcesChart />
      <Callout variant="simple" title="Mantiqiy va fizik kubit farqi">
        <strong>Mantiqiy kubit</strong> — xatosiz ishlaydigan ideal kubit. Real (fizik) kubitlar shovqinli, shuning uchun bitta mantiqiy
        kubitni ko'plab fizik kubitlardan xatolarni tuzatish kodi (masalan, sirt kodi) yordamida "yig'ish" kerak. Shu sababli fizik kubitlar
        soni mantiqiylardan bir necha yuz barobar ko'p.
      </Callout>

      <H2 id="fizik" kicker="Tendensiya">
        Fizik kubitlar bahosi pasaymoqda
      </H2>
      <p>
        0,1% ventil xatoligi va sirt kodi farazida RSA-2048 ni faktorlash bahosi <strong>2019-yildagi 20 million kubit va 8 soatdan</strong>{" "}
        <Cite n={11} /> <strong>2025-yilda 1 milliondan kam kubit va bir haftadan kam vaqtgacha</strong> pasaydi <Cite n={12} />. Algoritmik
        yaxshilanishlar kubitlarni vaqt evaziga tejadi: kubitlar 20 barobar kamaydi, hisoblash vaqti esa uzaydi.
      </p>
      <PhysicalQubitsChart />
      <Callout variant="warning">
        Dissertatsiya ta'kidlaydi: bular <strong>baholar</strong> bo'lib, bugungi kvant kompyuterlari bu darajadan ancha uzoq. Lekin
        pasayish tendensiyasi o'tishni kechiktirmaslik kerakligini ko'rsatadi — ayniqsa HNDL hujumini hisobga olganda.
      </Callout>

      <H2 id="grover" kicker="1996">
        Grover algoritmi
      </H2>
      <p>
        Grover algoritmi <Cite n={6} /> strukturasiz <M tex="N = 2^n" /> o'lchamli fazoda qidiruvni taxminan quyidagi sonli iteratsiyada
        bajaradi:
      </p>
      <Formula
        title="Grover iteratsiyalari soni"
        tex={String.raw`k_{\text{opt}} \approx \frac{\pi}{4}\sqrt{N} = \frac{\pi}{4}\, 2^{n/2}`}
        symbols={[
          { s: "N", d: "qidiruv fazosi hajmi (masalan, barcha mumkin bo'lgan kalitlar)" },
          { s: "n", d: "kalit uzunligi, bit" },
        ]}
      >
        Bu <strong>kvadratik tezlanish</strong>: klassik qidiruv o'rtacha <M tex="N/2" /> qadam talab qiladi. Nazariy jihatdan bu{" "}
        <M tex="n" /> bitli kalit xavfsizligini <M tex="n/2" /> bitga tushiradi.
      </Formula>
      <GroverDemo />
      <SearchCostChart />

      <H2 id="grover-chegara" kicker="Amaliyot">
        Groverning amaliy chegaralari
      </H2>
      <p>Nazariy kvadratik tezlanish amalda ancha zaif. Dissertatsiya buning sabablarini quyidagicha ko'rsatadi:</p>
      <ul>
        <li>
          <strong>Ketma-ketlik.</strong> Grover iteratsiyalari birin-ketin bajarilishi kerak — har bir iteratsiya oldingisining natijasiga
          bog'liq. <M tex="2^{64}" /> ta ketma-ket iteratsiya, har biri to'liq AES sxemasini o'z ichiga olganda, astronomik vaqt talab qiladi.
        </li>
        <li>
          <strong>Yomon parallellashuv.</strong> Zalka isbotlaganidek <Cite n={28} />, qidiruvni <M tex="P" /> ta kompyuterga bo'lish
          umumiy ishni <M tex="\sqrt P" /> barobar <em>oshiradi</em>. Shu sababli amalda AES-128 ni sindirish narxi <M tex="2^{64}" /> dan
          ancha yuqori va NIST AES-128 ni 1-kategoriya etaloni sifatida saqlab qolgan (1.4-bo'lim).
        </li>
        <li>
          <strong>Postkvant KEMlarga ta'siri.</strong> Grover maxfiy urug' yoki xatolik vektorini qidirish bosqichini kvadratik tezlashtirishi
          mumkin, lekin muammo baribir eksponensial murakkabligicha qoladi.
        </li>
      </ul>
      <H3>Amaliy xulosa</H3>
      <p>
        Uzoq muddatli himoya uchun <strong>AES-256</strong> va <strong>SHA-384</strong> yetarli: Grover bilan ham ular mos ravishda ~128 va
        ~192 bitli xavfsizlikni saqlaydi.
      </p>

      <H2 id="jadval" kicker="Umumlashtirish">
        1.1-jadval: primitivlarga ta'sir
      </H2>
      <p>Dissertatsiyaning 1.1-jadvali barcha asosiy primitivlar uchun kvant hujumi ta'sirini umumlashtiradi:</p>
      <ImpactTable />

      <H2 id="ikki-javob" kicker="Xulosa">
        Simmetrik va asimmetrik: ikki xil javob
      </H2>
      <div className="my-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-warn/30 bg-warn/[0.05] p-5">
          <div className="text-sm font-semibold text-ink">Simmetrik primitivlar (AES, SHA)</div>
          <div className="mt-1 text-xs text-ink-3">Grover — kvadratik tezlanish</div>
          <p className="mt-3 text-sm leading-relaxed text-ink-2">
            Kalit yoki xesh uzunligini oshirish bilan himoyalanadi: AES-128 → AES-256, SHA-256 → SHA-384. Infratuzilmani o'zgartirish shart
            emas.
          </p>
        </div>
        <div className="rounded-2xl border border-crit/30 bg-crit/[0.05] p-5">
          <div className="text-sm font-semibold text-ink">Asimmetrik kalit almashinuvi (RSA, DH, ECC)</div>
          <div className="mt-1 text-xs text-ink-3">Shor — polinom vaqtda sindiradi</div>
          <p className="mt-3 text-sm leading-relaxed text-ink-2">
            Butunlay boshqa mexanizmga o'tishni talab qiladi: <strong className="text-ink">fizik (QKD)</strong> yoki{" "}
            <strong className="text-ink">matematik (postkvant KEM)</strong> yondashuv. Ular 1.3-bo'limda qiyoslanadi.
          </p>
        </div>
      </div>

      <KeyPoints
        items={[
          <>
            Shor algoritmi faktorlashni <strong>davr topishga</strong> keltiradi va uni QFT bilan O(b³) vaqtda yechadi; (1.3) ayniyat orqali{" "}
            <M tex="\gcd(a^{r/2}\pm1, N)" /> bo'luvchilarni beradi.
          </>,
          <>
            ECC RSA dan oldinroq zaiflashadi: P-256 uchun <strong>2330</strong>, RSA-2048 uchun <strong>4098</strong>, RSA-3072 uchun{" "}
            <strong>6146</strong> mantiqiy kubit kerak.
          </>,
          <>
            RSA-2048 uchun fizik kubitlar bahosi 2019–2025-yillarda <strong>20 milliondan 1 milliondan kamgacha</strong> — 20 barobar kamaydi.
          </>,
          <>
            Grover faqat <strong>kvadratik</strong> tezlanish beradi, ketma-ketlik va yomon parallellashuv tufayli amaliy ta'siri cheklangan;
            AES-256 va SHA-384 uzoq muddat uchun yetarli.
          </>,
          <>Simmetrik primitivlar kalitni uzaytirish bilan himoyalanadi, asimmetrik kalit almashinuvi esa yangi mexanizmni talab qiladi.</>,
        ]}
      />
    </SectionPage>
  );
}
