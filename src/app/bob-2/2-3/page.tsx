import type { Metadata } from "next";
import { SectionPage } from "@/components/layout/SectionPage";
import { Callout, KeyPoints } from "@/components/ui/Callout";
import { Cite, DataTable, H2, H3, Pill } from "@/components/ui/Blocks";
import { Formula, M } from "@/components/ui/Math";
import { CirculantDemo, HammingDemo, IsdChart } from "@/components/ch2/s23/Codes";
import { BitFlippingDemo, DfrExperimentChart } from "@/components/ch2/s23/Bike";
import { HqcToyDemo } from "@/components/ch2/s23/Hqc";
import { KemSizesChart, TrafficChart } from "@/components/ch2/s23/Charts";

export const metadata: Metadata = {
  title: "2.3. Kodlarga asoslangan KEM algoritmlari (Classic McEliece, BIKE, HQC)",
};

const toc = [
  { id: "nega", title: "Nega zaxira kerak" },
  { id: "kodlar", title: "Chiziqli kodlar va sindrom" },
  { id: "sd", title: "Sindromni dekodlash (2.12)" },
  { id: "isd", title: "ISD hujumlari" },
  { id: "mceliece", title: "Classic McEliece (2.13)" },
  { id: "bike", title: "BIKE (2.14)" },
  { id: "hqc", title: "HQC (2.15)–(2.16)" },
  { id: "qiyos", title: "2.3-jadval" },
  { id: "tanlov", title: "Qaysi biri qachon" },
];

export default function Section23() {
  return (
    <SectionPage href="/bob-2/2-3" toc={toc} readMinutes={22} demos={8} formulas="(2.12)–(2.16)" refs={[8, 25, 41, 42, 43, 44, 45, 46, 47]}>
      <p>
        ML-KEM puxta o'rganilgan, lekin u bitta matematik oilaga — panjaralarga — tayanadi. Agar ertaga panjaralarga qarshi kutilmagan hujum
        topilsa-chi? Shu sababli NIST kriptografik xilma-xillik uchun panjaralarga bog'liq bo'lmagan <strong>zaxira KEM</strong> ni ham
        standartlashtirdi <Cite n={25} />. Bu bo'limda uchta kodli nomzod — Classic McEliece, BIKE va HQC — va nima uchun aynan HQC tanlangani
        ko'riladi.
      </p>

      {/* ───────────── Nega ───────────── */}
      <H2 id="nega" kicker="Kriptografik xilma-xillik">
        Nega zaxira algoritm kerak?
      </H2>
      <div className="my-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-s1/30 bg-s1/[0.06] p-5">
          <div className="text-xs font-semibold tracking-wide text-[#8fc3ff] uppercase">Panjarali (ML-KEM)</div>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">Qiyinlik — shovqinli chiziqli tenglamalar (Module-LWE). Kichik kalit, eng tez.</p>
        </div>
        <div className="rounded-2xl border border-s3/30 bg-s3/[0.06] p-5">
          <div className="text-xs font-semibold tracking-wide text-[#3fd4b0] uppercase">Kodli (HQC, McEliece)</div>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            Qiyinlik — tasodifiy chiziqli kodni dekodlash. Butunlay boshqa matematika: panjaralarga qarshi hujum unga ta'sir qilmaydi.
          </p>
        </div>
      </div>
      <Callout variant="idea">
        I bobdagi "portfel" tamoyili (1.4-bo'lim) shu yerda amalga oshadi: ikki xil qiyin muammoga tayangan ikkita standart bir vaqtda sindirilishi
        ehtimoli juda kichik.
      </Callout>

      {/* ───────────── Kodlar ───────────── */}
      <H2 id="kodlar" kicker="Asoslar">
        Chiziqli kodlar va xatolik sindromi
      </H2>
      <p>
        Kodli kriptografiya <M tex="\mathbb{F}_2" /> ustidagi <M tex="[n, k]" /> chiziqli kodga asoslanadi: <M tex="k" /> bitli xabar{" "}
        <M tex="n" /> bitli kod so'ziga aylantiriladi, ortiqcha <M tex="n - k" /> bit esa xatolarni tuzatishga imkon beradi.
      </p>
      <ul>
        <li>
          <M tex="G" /> — <strong>generatsiya matritsasi</strong>: kod so'zi <M tex="c = mG" />.
        </li>
        <li>
          <M tex="H" /> — <strong>tekshiruv matritsasi</strong>: har bir kod so'zi uchun <M tex="Hc^T = 0" />.
        </li>
        <li>
          <M tex="s = He^T" /> — <strong>xatolik sindromi</strong>: qabul qilingan <M tex="r = c + e" /> uchun{" "}
          <M tex="Hr^T = Hc^T + He^T = He^T" />, ya'ni sindrom faqat xatoga bog'liq.
        </li>
      </ul>
      <HammingDemo />

      {/* ───────────── SD ───────────── */}
      <H2 id="sd" kicker="Formula (2.12)">
        Sindromni dekodlash muammosi
      </H2>
      <p>Sindromni dekodlash muammosi (SD) NP-to'liq ekanligi 1978-yilda isbotlangan <Cite n={42} />:</p>
      <Formula
        n="2.12"
        tex={String.raw`\text{berilgan } H \in \mathbb{F}_2^{(n-k)\times n},\; s:\qquad He^{T} = s^{T},\;\; \mathrm{wt}(e) \le t \;\text{ bo'lgan } e \text{ ni toping}`}
        symbols={[
          { s: "H", d: "tasodifiy ko'rinishdagi tekshiruv matritsasi (ochiq kalit)" },
          { s: "s", d: "sindrom (shifrmatn)" },
          { s: "e", d: "maxfiy xato vektori" },
          { s: "\\mathrm{wt}(e)", d: "Hamming vazni — e dagi birlar soni" },
          { s: "t", d: "xatolar soni (kod tuzata oladigan miqdor)" },
        ]}
      >
        Kriptografik g'oya: maxfiy kalit egasi samarali dekoderi bor <strong>tuzilmali</strong> kodni biladi, hammaga esa u tasodifiy kodga
        o'xshab ko'rinadi.
      </Formula>
      <p>
        Kalit hajmini kamaytirish uchun BIKE va HQC <strong>kvazi-siklik</strong> (QCSD) variantidan foydalanadi: <M tex="H" /> siklik
        bloklardan iborat va har bir blok bitta satr bilan beriladi.
      </p>
      <CirculantDemo />

      {/* ───────────── ISD ───────────── */}
      <H2 id="isd" kicker="Kriptotahlil">
        ISD hujumlari: eksponensial qoladi
      </H2>
      <p>
        Eng kuchli hujumlar — <strong>axborot to'plami bo'yicha dekodlash</strong> (ISD: Prange, Stern, BJMM <Cite n={46} />) — eksponensial
        murakkablikda qoladi. Ularning g'oyasi: xatolar tushmagan ustunlar to'plamini taxmin qilish, so'ng chiziqli algebra bilan qolgan
        noma'lumlarni topish. Grover faqat qidiruv qismini kvadratik tezlashtiradi, Shor esa umuman ta'sir qilmaydi <Cite n={8} /> — kodlarda
        Abel guruhidagi davriylik yo'q.
      </p>
      <IsdChart />

      {/* ───────────── McEliece ───────────── */}
      <H2 id="mceliece" kicker="Formula (2.13)">
        Classic McEliece: 45 yillik ishonch
      </H2>
      <p>
        McEliece (1978) <Cite n={41} /> va Niederreiter (1986) <Cite n={43} /> sxemalari asosida qurilgan; 45 yildan ortiq tahlilda asosiy
        tuzilmasiga samarali hujum topilmagan. Maxfiy kalit — ikkilik <strong>Goppa kodi</strong> <M tex="(L, g)" />; ochiq kalit — sistematik
        tekshiruv matritsasi <M tex="H = [I \mid T]" /> ning <M tex="T" /> qismi. Inkapsulyatsiyada vazni <M tex="t" /> bo'lgan{" "}
        <M tex="e" /> tanlanadi:
      </p>
      <Formula
        n="2.13"
        tex={String.raw`C = He^{T} = \left[\, I_{mt} \mid T \,\right] e^{T}, \qquad K = \text{SHAKE256}(1, e, C)`}
        symbols={[
          { s: "T", d: "ochiq kalit: mt × (n − mt) o'lchamli ikkilik matritsa" },
          { s: "e", d: "tasodifiy, vazni aynan t bo'lgan n bitli vektor" },
          { s: "C", d: "shifrmatn — e ning sindromi (mt bit)" },
          { s: "K", d: "umumiy kalit: e va C dan xeshlanadi" },
        ]}
      >
        Qabul qiluvchi Goppa kodi uchun Patterson yoki Berlekamp–Massey dekoderi bilan <M tex="e" /> ni <strong>xatosiz</strong> tiklaydi (DFR
        = 0); muvaffaqiyatsizlikda yashirin rad etish kaliti qaytariladi.
      </Formula>
      <div className="my-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-good/30 bg-good/[0.05] p-5">
          <div className="text-xs font-semibold tracking-wide text-[#53c556] uppercase">Afzalliklari</div>
          <ul className="mt-3 text-sm">
            <li>eng kichik shifrmatn: 96–208 B;</li>
            <li>tez Encaps va Decaps;</li>
            <li>DFR = 0 va eng konservativ xavfsizlik farazi.</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-crit/30 bg-crit/[0.05] p-5">
          <div className="text-xs font-semibold tracking-wide text-[#ff8a8b] uppercase">Kamchiliklari</div>
          <ul className="mt-3 text-sm">
            <li>ochiq kalit 261 KB dan 1,3 MB gacha;</li>
            <li>sekin kalit generatsiyasi;</li>
            <li>efemer TLS uchun noqulay.</li>
          </ul>
        </div>
      </div>
      <p>
        Shuning uchun Classic McEliece statik kalitli VPN va arxiv shifrlash uchun mos; NIST uni tanlamagan bo'lsa-da, Germaniya BSI tavsiya
        etadi. Quyidagi grafikda katta kalit qachon o'zini oqlashini ko'ring:
      </p>
      <TrafficChart />

      {/* ───────────── BIKE ───────────── */}
      <H2 id="bike" kicker="Formula (2.14)">
        BIKE: ixcham, lekin DFR muammosi
      </H2>
      <p>
        BIKE QC-MDPC (o'rtacha zichlikdagi tekshiruv matritsali kvazi-siklik) kodlariga asoslangan <Cite n={44} />. Maxfiy kalit — kichik vaznli{" "}
        <M tex="h_0, h_1 \in R = \mathbb{F}_2[X]/(X^r - 1)" />; ochiq kalit <M tex="h = h_1 h_0^{-1}" />. Shifrlash va sindrom:
      </p>
      <Formula
        n="2.14"
        tex={String.raw`c_0 = e_0 + e_1 h, \qquad c_1 = m \oplus L(e_0, e_1), \qquad s = c_0 h_0 = e_0 h_0 + e_1 h_1`}
        symbols={[
          { s: "h_0,\\ h_1", d: "maxfiy siyrak ko'phadlar (tuzoq)" },
          { s: "h", d: "ochiq kalit — zich, tasodifiy ko'rinadi" },
          { s: "(e_0, e_1)", d: "jami vazni t bo'lgan maxfiy xato juftligi" },
          { s: "L", d: "xato vektoridan xesh (m ni niqoblash uchun)" },
          { s: "s", d: "sindrom: h₀ ga ko'paytirilganda h₀⁻¹ qisqaradi va faqat siyrak hadlar qoladi" },
        ]}
      >
        <M tex="(e_0, e_1)" /> iterativ <strong>Black-Gray-Flip</strong> (BGF) dekoderi bilan tiklanadi.
      </Formula>
      <BitFlippingDemo />
      <p>
        Kalit va shifrmatn ixcham (1,5–5,2 KB), lekin NIST BIKE ni tanlamadi <Cite n={25} />: BGF dekoderining DFR i asosan{" "}
        <strong>eksperimental ekstrapolyatsiya</strong> bilan baholangan, MDPC kodlarida esa DFR ning noto'g'ri baholanishi reaksiya hujumlariga
        olib kelishi mumkin <Cite n={47} />.
      </p>
      <DfrExperimentChart />
      <Callout variant="extra" title="Reaksiya hujumi qanday ishlaydi">
        Guo, Johansson va Stankovski (2016) <Cite n={47} /> ko'rsatdiki, deshifrlash xatoligi ehtimoli xato vektoridagi bitlar orasidagi
        masofalarga va maxfiy <M tex="h_0" /> tuzilmasiga bog'liq. Hujumchi minglab shifrmatn yuborib, qaysilarida xato bo'lganini kuzatsa,{" "}
        <M tex="h_0" /> ning "masofalar spektri"ni tiklaydi va undan maxfiy kalitni topadi. Shuning uchun IND-CCA2 xavfsizlik DFR ning ishonchli
        yuqori chegarasini talab qiladi.
      </Callout>

      {/* ───────────── HQC ───────────── */}
      <H2 id="hqc" kicker="Formulalar (2.15)–(2.16)">
        HQC: xavfsizlikni dekodlashdan ajratish
      </H2>
      <p>
        HQC 2025-yilda zaxira standart sifatida tanlangan <Cite n={[25, 45]} />. Asosiy g'oya — <strong>xavfsizlikni dekodlashdan ajratish</strong>:
        yashirin tuzoq kod yo'q, xavfsizlik tasodifiy QCSD ga, dekodlash esa hammaga ochiq kaskadli Reed–Muller/Reed–Solomon (RMRS) kodiga
        tayanadi. <M tex="R = \mathbb{F}_2[X]/(X^n - 1)" /> da:
      </p>
      <Formula
        n="2.15"
        tex={String.raw`s = x + hy, \qquad u = r_1 + h r_2, \qquad v = mG + s r_2 + e`}
        symbols={[
          { s: "h", d: "ochiq tasodifiy ko'phad" },
          { s: "x,\\ y", d: "maxfiy siyrak ko'phadlar (vazni ω); ochiq kalit — (h, s)" },
          { s: "r_1,\\ r_2,\\ e", d: "shifrlashdagi siyrak tasodifiy ko'phadlar (vazni ω_r, ω_e)" },
          { s: "G", d: "ochiq RMRS kodining generatsiya matritsasi" },
        ]}
      />
      <Formula
        n="2.16"
        tex={String.raw`v - uy = mG + \left(x r_2 - r_1 y + e\right)`}
        symbols={[
          { s: "x r_2 - r_1 y + e", d: "deshifrlashdagi shovqin: vazni 2ωω_r + ω_e dan oshmaydi" },
          { s: "mG", d: "kodlangan xabar — RMRS dekoderi uni shovqindan tozalaydi" },
        ]}
      >
        <M tex="h r_2 y" /> hadlari qisqaradi (halqa kommutativ). Shovqin vazni <M tex="2\omega\omega_r + \omega_e" /> dan oshmaydi va RMRS
        dekoderi <M tex="m" /> ni tiklaydi.
      </Formula>
      <HqcToyDemo />
      <p>
        HQC ning DFR tahlili mustaqillik faraziga asoslangan <strong>analitik baho</strong> bo'lib, BIKE nikidan ishonchliroq hisoblangan. 2025-yilda
        spetsifikatsiya FO transformatsiyasi va kalitni bog'lash bo'yicha FIPS 203 ga moslashtirildi; yakuniy o'lchamlar FIPS 207 da aniqlanadi.
      </p>

      {/* ───────────── Qiyos ───────────── */}
      <H2 id="qiyos" kicker="Jadval">
        Asosiy KEMlarning qiyosi
      </H2>
      <DataTable
        caption="2.3-jadval. Asosiy KEM algoritmlarining qiyosiy ko'rsatkichlari (kategoriya 1 / 3 / 5)"
        head={["Algoritm", "Muammo", "ek, B", "c, B", "DFR", "Maqomi (2026)"]}
        rows={[
          ["ML-KEM", "Module-LWE", "800 / 1184 / 1568", "768 / 1088 / 1568", "2⁻¹³⁹ … 2⁻¹⁷⁴", <Pill key="a" tone="good">FIPS 203 (asosiy)</Pill>],
          ["HQC", "QCSD + RMRS", "2249 / 4522 / 7245", "4433 / 8978 / 14 421", "~2⁻¹²⁸ … 2⁻²⁵⁶ (analitik)", <Pill key="b" tone="blue">FIPS 207 tayyorlanmoqda</Pill>],
          ["BIKE", "QC-MDPC", "1541 / 3083 / 5122", "1573 / 3115 / 5154", "~2⁻¹²⁸ (evristik)", <Pill key="c" tone="crit">Tanlanmadi</Pill>],
          ["Classic McEliece", "Goppa, SD", "261 120 / 524 160 / 1 044 992", "96 / 156 / 208", "0", <Pill key="d" tone="warn">NIST tanlamadi; BSI tavsiyasi</Pill>],
          ["FrodoKEM", "Sof LWE", "9616 / 15 632 / 21 520", "9720 / 15 744 / 21 632", "~2⁻¹³⁸ … 2⁻²⁵²", <Pill key="e" tone="warn">BSI, ANSSI tavsiyasi</Pill>],
          ["NTRU-HPS", "NTRU", "699 / 930 / 1230", "699 / 930 / 1230", "0", <Pill key="f">3-bosqich finalisti</Pill>],
        ]}
        note="HQC o'lchamlari 4-bosqich spetsifikatsiyasi bo'yicha; Classic McEliece uchun 348864, 460896 va 6688128 parametrlari keltirilgan."
      />
      <KemSizesChart />

      {/* ───────────── Tanlov ───────────── */}
      <H2 id="tanlov" kicker="Amaliy xulosa">
        Qaysi kodli KEM qachon?
      </H2>
      <div className="my-6 grid gap-3 md:grid-cols-3">
        {[
          {
            n: "HQC",
            t: "Zaxira standart",
            d: "Umumiy maqsadli zaxira: ochiq dekoder, analitik DFR. Kalit va shifrmatn ML-KEM dan 4–8 barobar katta, lekin tarmoqda ishlatsa bo'ladi.",
            tone: "border-s3/40 from-s3/[0.10]",
          },
          {
            n: "Classic McEliece",
            t: "Konservativ tanlov",
            d: "Statik kalitli VPN, arxiv shifrlash, uzoq muddatli maxfiylik. DFR = 0, 45+ yillik tahlil; lekin ek 0,26–1,3 MB.",
            tone: "border-s2/40 from-s2/[0.10]",
          },
          {
            n: "BIKE",
            t: "Tanlanmadi",
            d: "Ixcham va tez, lekin DFR ni ishonchli isbotlash qiyin — IND-CCA2 uchun xavf. Tadqiqot obyekti bo'lib qoladi.",
            tone: "border-crit/30 from-crit/[0.08]",
          },
        ].map((c) => (
          <div key={c.n} className={`rounded-2xl border bg-gradient-to-b to-surface p-5 ${c.tone}`}>
            <div className="text-lg font-semibold text-ink">{c.n}</div>
            <div className="text-xs text-ink-3">{c.t}</div>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">{c.d}</p>
          </div>
        ))}
      </div>
      <H3>Dissertatsiya xulosasi</H3>
      <p>
        Kodli KEMlar orasida Classic McEliece eng konservativ (DFR = 0), lekin katta ochiq kaliti sababli statik tizimlar uchun mos; BIKE DFR ni
        ishonchli baholash qiyinligi sababli tanlanmagan; HQC esa ochiq RMRS dekodlash va analitik DFR bahosi tufayli zaxira standart bo'ldi.
      </p>

      <KeyPoints
        items={[
          <>
            Kodli kriptografiya NP-to'liq <strong>sindromni dekodlash</strong> muammosiga (2.12) tayanadi; eng yaxshi hujumlar (ISD) eksponensial,
            Shor ta'sir qilmaydi, Grover faqat qidiruv qismini tezlashtiradi.
          </>,
          <>
            <strong>Classic McEliece</strong> (2.13): 45+ yillik tahlil, DFR = 0, shifrmatn 96–208 B; lekin ek 261 KB – 1,3 MB. Statik kalitli VPN va
            arxiv uchun mos (BSI tavsiyasi).
          </>,
          <>
            <strong>BIKE</strong> (2.14): kvazi-siklik tuzilma tufayli ixcham (1,5–5,2 KB), lekin BGF dekoderining DFR i tajriba va ekstrapolyatsiya
            bilan baholanadi — reaksiya hujumlari xavfi tufayli tanlanmadi.
          </>,
          <>
            <strong>HQC</strong> (2.15)–(2.16): tuzoq kod yo'q, ochiq RMRS dekoderi va analitik DFR — 2025-yilda zaxira standart (FIPS 207) sifatida
            tanlandi.
          </>,
        ]}
      />
    </SectionPage>
  );
}
