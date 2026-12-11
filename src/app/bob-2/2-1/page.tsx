import type { Metadata } from "next";
import { SectionPage } from "@/components/layout/SectionPage";
import { Callout, KeyPoints } from "@/components/ui/Callout";
import { Cite, DataTable, H2, H3 } from "@/components/ui/Blocks";
import { Formula, M } from "@/components/ui/Math";
import { CvpDemo, LatticeBasisDemo } from "@/components/ch2/s21/Lattice";
import { LweSolveDemo, ModuleStructureDemo, NegacyclicDemo } from "@/components/ch2/s21/Lwe";
import { CoreSvpCalculator, PublicKeyFamiliesChart, QuantumGapChart } from "@/components/ch2/s21/Charts";

export const metadata: Metadata = {
  title: "2.1. Panjaralarga asoslangan matematik muammolar (LWE, Ring-LWE, Module-LWE)",
};

const toc = [
  { id: "panjara", title: "Panjara nima (2.1)" },
  { id: "muammolar", title: "SVP, CVP, BDD, SIVP" },
  { id: "ajtai", title: "Eng yomon → o'rtacha holat" },
  { id: "lwe", title: "LWE muammosi (2.2)" },
  { id: "rlwe", title: "Ring-LWE (2.3)" },
  { id: "mlwe", title: "Module-LWE (2.4) va LWR" },
  { id: "qiyos", title: "2.1-jadval" },
  { id: "kriptotahlil", title: "BKZ va Core-SVP (2.5)" },
  { id: "kvant", title: "Kvant hujumlar" },
];

export default function Section21() {
  return (
    <SectionPage href="/bob-2/2-1" toc={toc} readMinutes={24} demos={8} formulas="(2.1)–(2.5)" refs={[24, 32, 33, 34, 35, 36, 38, 39, 40]}>
      <p>
        I bobda kvant kompyuter faktorlash va diskret logarifmni yiqitishi, NIST esa asosiy standart sifatida <strong>ML-KEM</strong> ni
        tanlagani ko'rsatildi. Endi savol: ML-KEM qaysi matematik muammoga tayanadi va nega u Shor algoritmiga bo'ysunmaydi? Javob —{" "}
        <strong>panjaralar</strong> va ulardagi "shovqinli chiziqli tenglamalar". Bu bo'limda panjara tushunchasidan boshlab, LWE, Ring-LWE va
        Module-LWE muammolari hamda ularning amaliy xavfsizligi qanday baholanishi ko'riladi.
      </p>

      {/* ───────────── Panjara ───────────── */}
      <H2 id="panjara" kicker="Formula (2.1)">
        Panjara nima?
      </H2>
      <p>
        <M tex="\mathbb{R}^n" /> fazoda chiziqli erkli <M tex="b_1, \dots, b_n" /> vektorlarning barcha <strong>butun koeffitsiyentli</strong>{" "}
        kombinatsiyalari to'plami panjara deyiladi:
      </p>
      <Formula
        n="2.1"
        tex={String.raw`\mathcal{L}(B) = \Big\{\, Bz = \sum_{i=1}^{n} z_i\, b_i \;\Big|\; z \in \mathbb{Z}^n \Big\}`}
        symbols={[
          { s: "B", d: "bazis matritsasi: ustunlari b₁, …, bₙ" },
          { s: "z", d: "butun sonli koeffitsiyentlar vektori" },
          { s: "\\mathcal{L}(B)", d: "panjara — fazoda muntazam joylashgan nuqtalar to'plami" },
          { s: "\\det(\\mathcal{L})", d: "|det B| — fundamental soha hajmi, bazisga bog'liq emas" },
        ]}
      >
        Oddiy misol — tekislikdagi barcha butun koordinatali nuqtalar <M tex="\mathbb{Z}^2" />. Kriptografiyada esa yuzlab o'lchamli panjaralar
        ishlatiladi.
      </Formula>
      <p>
        Bitta panjara <strong>cheksiz ko'p bazisga</strong> ega: <M tex="B_2 = B_1 U" />, bunda <M tex="U" /> — determinanti ±1 ga teng butun
        sonli (unimodulyar) matritsa. Bazis o'zgarsa ham <M tex="\det(\mathcal{L}) = |\det B|" /> o'zgarmaydi. Eng qisqa nolmas vektor
        uzunligi <M tex="\lambda_1(\mathcal{L})" /> Minkowski teoremasiga ko'ra chegaralangan:{" "}
        <M tex="\lambda_1(\mathcal{L}) \le \sqrt{n}\cdot \det(\mathcal{L})^{1/n}" />.
      </p>
      <LatticeBasisDemo />
      <Callout variant="simple">
        Shahar ko'chalarini tasavvur qiling: chorrahalar — panjara nuqtalari. "Shimolga bir kvartal, sharqqa bir kvartal" degan yo'nalishlar —
        yaxshi bazis. "Shimoli-sharqqa 12 kvartal, keyin janubi-g'arbga 11" kabi yo'nalishlar bilan ham o'sha chorrahalarga yetish mumkin, lekin
        eng yaqin chorrahani topish ancha qiyin bo'ladi.
      </Callout>

      {/* ───────────── Muammolar ───────────── */}
      <H2 id="muammolar" kicker="To'rtta muammo">
        SVP, CVP, BDD va SIVP
      </H2>
      <p>Kriptografiyada panjaralar bilan bog'liq to'rtta muammo asosiy:</p>
      <div className="my-6 grid gap-3 sm:grid-cols-2">
        {[
          { k: "SVP_γ", n: "Eng qisqa vektor", d: "Uzunligi γ·λ₁ dan oshmaydigan nolmas panjara vektorini toping." },
          { k: "CVP_γ", n: "Eng yaqin vektor", d: "Berilgan t nuqtaga eng yaqin panjara nuqtasini (γ aniqlikda) toping." },
          { k: "BDD", n: "Chegaralangan masofali dekodlash", d: "t panjaraga yaqin ekani kafolatlangan holda eng yaqin nuqtani toping. LWE aynan shu ko'rinishga ega." },
          { k: "SIVP_γ", n: "Qisqa erkli vektorlar", d: "n ta chiziqli erkli, har biri γ·λₙ dan qisqa vektorni toping." },
        ].map((c) => (
          <div key={c.k} className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-lg font-semibold text-[#8fc3ff]">{c.k}</span>
              <span className="text-sm font-medium text-ink">{c.n}</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{c.d}</p>
          </div>
        ))}
      </div>
      <p>
        Kichik <M tex="\gamma" /> da SVP randomizatsiyalangan reduksiyalar ostida NP-qiyin. Kriptografiyada ishlatiladigan polinom{" "}
        <M tex="\gamma" /> uchun esa ma'lum eng yaxshi algoritmlar <strong>eksponensial vaqt</strong> talab qiladi. Quyidagi misolda yaxshi
        bazis nega "tuzoq" vazifasini bajarishini ko'ring.
      </p>
      <CvpDemo />
      <Callout variant="extra" title="Babai usuli va GGH g'oyasi">
        Demodagi yaxlitlash usulini L. Babai (1986) taklif qilgan. "Yaxshi bazis — maxfiy kalit, yomon bazis — ochiq kalit" g'oyasi birinchi
        panjarali shifrlash sxemalaridan biri GGH (1997) ning asosi bo'lgan. Zamonaviy LWE sxemalari boshqacha quriladi, lekin deshifrlash
        mohiyati o'sha: maxfiy ma'lumot yordamida shovqinli nuqtani to'g'ri panjara nuqtasiga "yaxlitlash".
      </Callout>

      {/* ───────────── Ajtai ───────────── */}
      <H2 id="ajtai" kicker="Asosiy ustunlik">
        Eng yomon holatdan o'rtacha holatga reduksiya
      </H2>
      <p>
        Panjarali kriptografiyaning o'ziga xos ustunligi — Ajtai (1996) <Cite n={32} /> isbotlagan <strong>eng yomon holatdan o'rtacha holatga
        reduksiya</strong>: <em>tasodifiy</em> tanlangan misolni yechish istalgan panjaradagi <em>eng yomon</em> holatdagi muammoni yechishdan
        oson emas.
      </p>
      <div className="my-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-warn/30 bg-warn/[0.05] p-5">
          <div className="text-xs font-semibold tracking-wide text-warn uppercase">RSA</div>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            Faktorlash "o'rtacha" qiyin deb faraz qilinadi, lekin tasodifiy tanlangan <M tex="N" /> ning qiyin bo'lishiga matematik kafolat yo'q.
            Ba'zi <M tex="N" /> lar (masalan, <M tex="p" /> va <M tex="q" /> juda yaqin bo'lsa) oson faktorlanadi.
          </p>
        </div>
        <div className="rounded-2xl border border-good/30 bg-good/[0.05] p-5">
          <div className="text-xs font-semibold tracking-wide text-[#53c556] uppercase">Panjaralar</div>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            Tasodifiy misolni yecha oladigan algoritm <strong>har qanday</strong> panjaradagi eng qiyin misolni ham yecha oladi. Demak, kalitni
            tasodifiy tanlash yetarli — "omadsiz" kalitlar yo'q.
          </p>
        </div>
      </div>

      {/* ───────────── LWE ───────────── */}
      <H2 id="lwe" kicker="Formula (2.2)">
        LWE: xatoliklar bilan o'rganish
      </H2>
      <p>
        Regev (2005) <Cite n={33} /> kiritgan <strong>Learning With Errors</strong> muammosida maxfiy <M tex="s \in \mathbb{Z}_q^n" /> uchun
        quyidagi shovqinli tenglamalar beriladi:
      </p>
      <Formula
        n="2.2"
        tex={String.raw`b = As + e \pmod q, \qquad A \leftarrow \mathbb{Z}_q^{m\times n},\;\; e \leftarrow \chi^{m}`}
        symbols={[
          { s: "A", d: "ochiq tasodifiy matritsa (m tenglama, n noma'lum)" },
          { s: "s", d: "maxfiy vektor" },
          { s: "e", d: "kichik xatolik vektori, χ taqsimotidan (masalan, −2…2)" },
          { s: "q", d: "modul (ML-KEM da 3329)" },
        ]}
      >
        <strong>Qidiruv varianti:</strong> <M tex="(A, b)" /> dan <M tex="s" /> ni toping. <strong>Qaror varianti:</strong> <M tex="(A, b)" />{" "}
        juftligini tekis tasodifiy juftlikdan ajrating. Kriptografik isbotlar odatda qaror variantiga tayanadi.
      </Formula>
      <p>
        Agar <M tex="e = 0" /> bo'lsa, tizim Gauss usuli bilan <M tex="O(n^3)" /> amalda yechiladi. Kichik shovqin esa yo'qotish jarayonida
        ko'payib, yechimni butunlay yashiradi. Geometrik jihatdan bu <M tex="q" />-ar panjaradagi BDD masalasi: <M tex="b" /> —{" "}
        <M tex="As" /> panjara nuqtasiga yaqin, lekin aynan unda emas.
      </p>
      <LweSolveDemo />
      <p>
        Regev <M tex="\alpha q \ge 2\sqrt{n}" /> shartida qaror-LWE ni yechish eng yomon holatdagi GapSVP va SIVP ni{" "}
        <strong>kvant polinom vaqtda</strong> yechishni anglatishini isbotlagan <Cite n={33} />; Peikert keyinchalik klassik reduksiyani ham
        bergan. Bu ish uchun Regev 2018-yilda Gödel mukofotiga sazovor bo'lgan.
      </p>
      <Callout variant="warning" title="Muhim izoh">
        Bu reduksiyalar <strong>asimptotik</strong>: ular real standart parametrlariga (masalan, ML-KEM dagi tor binomial shovqin)
        to'g'ridan-to'g'ri qo'llanmaydi. Shu sababli amaliy parametrlar xavfsizligi quyida ko'riladigan konkret kriptotahlil — Core-SVP modeli
        bilan baholanadi.
      </Callout>
      <p>
        Sof LWE ning kamchiligi — <M tex="A" /> matritsa uchun <M tex="O(n^2 \log q)" /> bit xotira va <M tex="O(n^2)" /> amal. Masalan,
        FrodoKEM-976 da ochiq kalit <strong>15 632 bayt</strong> <Cite n={24} /> — ML-KEM-768 dan 13 barobar katta.
      </p>

      {/* ───────────── Ring-LWE ───────────── */}
      <H2 id="rlwe" kicker="Formula (2.3)">
        Ring-LWE: matritsa o'rniga ko'phad
      </H2>
      <p>
        Lyubashevsky, Peikert va Regev <Cite n={34} /> <M tex="A" /> matritsani <M tex="R_q = \mathbb{Z}_q[X]/(X^n + 1)" /> halqaning
        bitta ko'phadi bilan almashtirdi:
      </p>
      <Formula
        n="2.3"
        tex={String.raw`b(X) = a(X)\, s(X) + e(X) \;\in\; R_q`}
        symbols={[
          { s: "R_q", d: "koeffitsiyentlari Z_q da bo'lgan, Xⁿ + 1 ga bo'lingandagi qoldiq ko'phadlar halqasi" },
          { s: "a(X)", d: "ochiq tasodifiy ko'phad (n ta koeffitsiyent)" },
          { s: "s(X),\\ e(X)", d: "kichik koeffitsiyentli maxfiy va xatolik ko'phadlari" },
          { s: "X^n = -1", d: "halqadagi asosiy qoida: darajasi n dan oshgan hadlar ishorasini almashtirib qaytadi" },
        ]}
      />
      <NegacyclicDemo />
      <p>
        Natijada kalit hajmi <M tex="O(n \log q)" /> gacha qisqaradi. <M tex="q \equiv 1 \pmod{2n}" /> bo'lganda esa ko'paytirish{" "}
        <strong>sonlar nazariyasi almashtirishi (NTT)</strong> bilan <M tex="O(n \log n)" /> da bajariladi — bu 2.2-bo'limda batafsil
        ko'riladi. Kamchiliklari:
      </p>
      <ul>
        <li>
          <M tex="n" /> ikkining darajasi bo'lishi kerak, shuning uchun xavfsizlik darajasini silliq o'zgartirib bo'lmaydi: 512 dan to'g'ridan
          1024 ga sakrash kerak.
        </li>
        <li>Algebraik struktura ko'proq — kelajakda unga qarshi maxsus hujumlar topilishi xavfi nazariy jihatdan yuqoriroq.</li>
      </ul>

      {/* ───────────── Module-LWE ───────────── */}
      <H2 id="mlwe" kicker="Formula (2.4)">
        Module-LWE: oltin o'rtalik
      </H2>
      <p>
        Langlois va Stehlé <Cite n={35} /> taklif etgan Module-LWE da halqa darajasi kichik o'zgarmas qiymatda qoladi (ML-KEM da{" "}
        <M tex="n = 256" />, <M tex="q = 3329" />), amallar esa <M tex="R_q" /> ustidagi <M tex="k" /> rangli modulda bajariladi:
      </p>
      <Formula
        n="2.4"
        tex={String.raw`t = As + e \;\in\; R_q^{k}, \qquad A \in R_q^{k\times k}`}
        symbols={[
          { s: "A", d: "k×k o'lchamli matritsa, har bir elementi — R_q dagi ko'phad" },
          { s: "s,\\ e", d: "k ta kichik ko'phaddan iborat vektorlar" },
          { s: "k", d: "modul rangi: ML-KEM-512/768/1024 da 2, 3, 4" },
          { s: "kn", d: "panjara o'lchami: 512, 768, 1024" },
        ]}
      >
        <M tex="k = 1" /> da bu Ring-LWE, <M tex="n = 1" /> da esa sof LWE. Ya'ni Module-LWE ikkalasini umumlashtiradi.
      </Formula>
      <p>
        Asosiy amaliy afzallik: xavfsizlik darajasini oshirish uchun faqat <M tex="k \in \{2, 3, 4\}" /> o'zgaradi, NTT bloki va halqa
        arifmetikasi o'zgarishsiz qoladi. Bitta apparat yoki dasturiy modul uchala darajani ham bajaradi.
      </p>
      <ModuleStructureDemo />
      <H3>Yaxlitlash bilan o'rganish (LWR)</H3>
      <p>
        LWR <Cite n={36} /> da shovqin tasodifiy tanlanmaydi, balki deterministik yaxlitlash orqali hosil qilinadi:{" "}
        <M tex="b = \lfloor (p/q)\, As \rceil" />, bunda <M tex="p < q" />. Bu SABER sxemasining asosi edi; u tasodifiy shovqin generatsiyasini
        tejaydi. Lekin NIST yakunda yaxshiroq o'rganilgan Module-LWE ni afzal ko'rdi <Cite n={24} />.
      </p>

      {/* ───────────── Qiyos ───────────── */}
      <H2 id="qiyos" kicker="Jadval">
        To'rtta muammoning qiyosi
      </H2>
      <DataTable
        caption="2.1-jadval. Panjarali muammolarning qiyosiy tavsifi"
        head={["Mezon", "Sof LWE", "Ring-LWE", "Module-LWE", "Module-LWR"]}
        highlightCol={3}
        rows={[
          [
            "Manba",
            <>
              Regev <Cite n={33} />
            </>,
            <>
              Lyubashevsky va boshq. <Cite n={34} />
            </>,
            <>
              Langlois, Stehlé <Cite n={35} />
            </>,
            <>
              Banerjee va boshq. <Cite n={36} />
            </>,
          ],
          ["Tuzilma", "Z_q^(m×n) matritsa", "R_q = Z_q[X]/(Xⁿ+1)", "R_q^k modul", "R_q^k, yaxlitlash p < q"],
          ["Ochiq kalit", "O(n² log q)", "O(n log q)", "O(kn log q)", "O(kn log p)"],
          ["Ko'paytirish", "O(n²)", "O(n log n), NTT", "O(k²n log n), NTT", "Odatda NTTsiz"],
          ["Parametr moslashuvchanligi", "Yuqori, lekin kalit katta", "Past (n = 2ᵈ)", "Yuqori (k o'zgaradi)", "Yuqori"],
          ["Vakil", "FrodoKEM", "NewHope", "ML-KEM (FIPS 203)", "SABER"],
        ]}
      />
      <PublicKeyFamiliesChart />

      {/* ───────────── Kriptotahlil ───────────── */}
      <H2 id="kriptotahlil" kicker="Formula (2.5)">
        Kriptotahlil: BKZ va Core-SVP
      </H2>
      <p>
        Eng samarali hujumlar algebraik strukturadan (halqa yoki moduldan) foydalanmaydi. Ular Module-LWE ni o'lchami{" "}
        <M tex="d = kn + m + 1" /> bo'lgan panjarada qisqa vektor qidirishga keltiradi <Cite n={38} />:
      </p>
      <ul>
        <li>
          <strong>Primal hujum</strong> — yagona qisqa vektor <M tex="(s, e, 1)" /> qidiriladi: u maxsus qurilgan panjarada g'ayrioddiy qisqa.
        </li>
        <li>
          <strong>Dual hujum</strong> — dual panjaradagi qisqa vektor yordamida LWE namunalari tasodifiydan ajratiladi.
        </li>
      </ul>
      <p>
        Ikkalasining yadrosi — <strong>BKZ-β</strong> algoritmi: u <M tex="\beta" /> o'lchamli bloklarda SVP orakulini qayta-qayta chaqirib,
        bazisni bosqichma-bosqich "yaxshilaydi". Uning sifati ildiz Hermite omili <M tex="\delta_\beta" /> bilan aniqlanadi, maxfiy vektor esa
        quyidagi shartda topiladi <Cite n={39} />:
      </p>
      <Formula
        n="2.5"
        tex={String.raw`\delta_\beta = \left(\frac{\beta}{2\pi e}\,(\pi\beta)^{1/\beta}\right)^{\frac{1}{2(\beta-1)}}, \qquad \sigma\sqrt{\beta} \;\le\; \delta_\beta^{\,2\beta-d-1}\cdot \det(\mathcal{L})^{1/d}`}
        symbols={[
          { s: "\\beta", d: "BKZ blok o'lchami — hujum narxining asosiy ko'rsatkichi" },
          { s: "\\delta_\\beta", d: "ildiz Hermite omili: β oshgani sari 1 ga yaqinlashadi (bazis sifatliroq)" },
          { s: "\\sigma", d: "maxfiy va xatolik koeffitsiyentlarining standart chetlanishi, CBD(η) da √(η/2)" },
          { s: "d", d: "hujum panjarasining o'lchami: kn + m + 1" },
          { s: "\\det(\\mathcal{L})", d: "panjara determinanti; primal hujumda qᵐ" },
        ]}
      >
        Chap tomon — maxfiy vektorning oxirgi blokka proyeksiyasi uzunligi, o'ng tomon — BKZ-β shu joyda topa oladigan eng qisqa uzunlik.
        Tengsizlik bajarilgan eng kichik <M tex="\beta" /> hujum narxini belgilaydi.
      </Formula>
      <p>
        <strong>Core-SVP</strong> modelida bitta SVP chaqiruvi narxi elaklash algoritmlari bilan baholanadi: klassik{" "}
        <M tex="2^{0{,}292\beta}" /> <Cite n={40} />, kvant <M tex="2^{0{,}265\beta}" />. Quyidagi kalkulyator (2.5) shartini aynan shu
        model bo'yicha yechadi va 2.2-jadvaldagi β ≈ 406 / 623 / 873 qiymatlarini qayta hosil qiladi.
      </p>
      <CoreSvpCalculator />
      <Callout variant="example" title="Hisob-kitob: ML-KEM-768">
        <p>
          <M tex="k = 3,\ \eta = 2 \Rightarrow \sigma = 1" />. Optimal namunalar soni <M tex="m \approx 650" />, panjara o'lchami{" "}
          <M tex="d \approx 1420" />. Shart <M tex="\beta \approx 623" /> da bajariladi, demak:
        </p>
        <p>
          klassik <M tex="0{,}292 \cdot 623 \approx 182" /> bit, kvant <M tex="0{,}265 \cdot 623 \approx 165" /> bit — 3-kategoriya talabidan
          yuqori.
        </p>
      </Callout>

      {/* ───────────── Kvant ───────────── */}
      <H2 id="kvant" kicker="Asosiy farq">
        Kvant hujumlar: atigi ~9%
      </H2>
      <p>
        Shor algoritmi RSA ni eksponensialdan polinom murakkablikka tushirgan bo'lsa, panjaralarga qarshi eng yaxshi kvant algoritmlar
        eksponentani atigi <strong>~9% ga</strong> kamaytiradi (0,292 → 0,265) va bundan tashqari katta kvant xotira (QRAM) talab qiladi. Panjara
        muammolarida Shor ishlatadigan Abel guruhidagi davriylik yo'q — shuning uchun ular 1.1-bo'limdagi yashirin qismguruh muammosiga
        keltirilmaydi.
      </p>
      <QuantumGapChart />

      <KeyPoints
        items={[
          <>
            Panjara — butun koeffitsiyentli kombinatsiyalar to'plami (2.1); bitta panjaraning cheksiz ko'p bazisi bor, determinant esa invariant.
            Yaxshi bazis — tuzoq, yomon bazis — ochiq ma'lumot.
          </>,
          <>
            <strong>Ajtai reduksiyasi</strong>: tasodifiy misol eng yomon holatdan oson emas — RSA da bunday kafolat yo'q.
          </>,
          <>
            <strong>LWE</strong> (2.2): shovqinsiz tizim O(n³) da yechiladi, kichik shovqin esa uni qiyin muammoga aylantiradi. Kamchiligi —
            O(n²) hajmli matritsa (FrodoKEM-976 da ek 15 632 B).
          </>,
          <>
            <strong>Ring-LWE</strong> (2.3) kalitni O(n) ga qisqartiradi va NTT ni ochadi, lekin n = 2ᵈ cheklovi tufayli moslashuvchan emas.{" "}
            <strong>Module-LWE</strong> (2.4) ikkala dunyoning afzalliklarini birlashtiradi: n = 256 o'zgarmas, faqat k = 2, 3, 4 o'zgaradi.
          </>,
          <>
            Amaliy xavfsizlik <strong>Core-SVP</strong> bilan baholanadi: (2.5) sharti bo'yicha ML-KEM-768 uchun β ≈ 623, ya'ni klassik 2¹⁸³ va
            kvant 2¹⁶⁶. Kvant elaklash eksponentani atigi ~9% ga kamaytiradi.
          </>,
        ]}
      />
    </SectionPage>
  );
}
