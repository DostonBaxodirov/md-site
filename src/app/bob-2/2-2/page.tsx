import type { Metadata } from "next";
import { SectionPage } from "@/components/layout/SectionPage";
import { Callout, KeyPoints } from "@/components/ui/Callout";
import { Cite, DataTable, H2, H3, ThesisFigure } from "@/components/ui/Blocks";
import { Formula, M } from "@/components/ui/Math";
import { InputChecksDemo, MlKemAnatomy } from "@/components/ch2/s22/Structure";
import { CbdDemo, CompressDemo, NttDemo } from "@/components/ch2/s22/Primitives";
import { KpkeNoiseDemo } from "@/components/ch2/s22/Kpke";
import { DfrScaleChart, MtuChart, SizeFormulaChart } from "@/components/ch2/s22/Charts";

export const metadata: Metadata = {
  title: "2.2. ML-KEM algoritmining ishlash mexanizmi va xavfsizlik darajalari",
};

const toc = [
  { id: "qatlamlar", title: "Ikki qatlam (2.1-rasm)" },
  { id: "primitivlar", title: "SHA-3 primitivlari" },
  { id: "cbd", title: "CBD shovqini (2.6)" },
  { id: "siqish", title: "Siqish (2.7)" },
  { id: "ntt", title: "NTT (2.8)" },
  { id: "keygen", title: "K-PKE.KeyGen (2.9)" },
  { id: "encrypt", title: "K-PKE.Encrypt (2.10)" },
  { id: "decrypt", title: "Decrypt va DFR (2.11)" },
  { id: "tekshiruvlar", title: "Kirish tekshiruvlari" },
  { id: "parametrlar", title: "2.2-jadval" },
  { id: "768", title: "Nega aynan ML-KEM-768" },
];

export default function Section22() {
  return (
    <SectionPage href="/bob-2/2-2" toc={toc} readMinutes={26} demos={9} formulas="(2.6)–(2.11)" refs={[14, 29, 30, 37]}>
      <p>
        2.1-bo'limda ML-KEM tayanadigan Module-LWE muammosi ko'rildi. Endi algoritmning o'zini — FIPS 203 da yozilgan har bir qadamni ochib
        chiqamiz: shovqin qanday olinadi, shifrmatn qanday siqiladi, ko'phadlar nima uchun bunchalik tez ko'paytiriladi va deshifrlash qachon
        xato berishi mumkin. Bo'lim oxirida uchta parametr to'plami va ularning xavfsizlik ko'rsatkichlari qiyoslanadi.
      </p>

      {/* ───────────── Qatlamlar ───────────── */}
      <H2 id="qatlamlar" kicker="Arxitektura">
        Ikki qatlam: K-PKE va FO transformatsiyasi
      </H2>
      <p>
        ML-KEM (FIPS 203, 2024) <Cite n={14} /> CRYSTALS-Kyber <Cite n={37} /> asosida ishlab chiqilgan va ikki qatlamdan iborat:
      </p>
      <ol>
        <li>
          <strong>Ichki qatlam — K-PKE:</strong> IND-CPA xavfsiz ochiq kalitli shifrlash sxemasi. U 32 baytli xabarni shifrlaydi va Module-LWE
          ga tayanadi.
        </li>
        <li>
          <strong>Tashqi qatlam — FO transformatsiyasi</strong> (1.10) va kirish tekshiruvlari <Cite n={[29, 30]} />: K-PKE ni IND-CCA2
          xavfsiz KEM ga aylantiradi (1.4-bo'limga qarang).
        </li>
      </ol>
      <p>
        Barcha darajalarda bir xil halqa ishlatiladi: <M tex="R_q = \mathbb{Z}_q[X]/(X^{256}+1)" />, <M tex="q = 3329" />. Uchta algoritm
        dissertatsiyadagi 2.1-rasmda ko'rsatilgan:
      </p>
      <ThesisFigure
        src="/images/rasm-2-1-ml-kem.png"
        alt="ML-KEM ning KeyGen, Encaps va Decaps bosqichlari: qabul qiluvchi kalit juftini yaratadi, jo'natuvchi ek bilan K va c ni hosil qiladi, qabul qiluvchi c ni qayta shifrlab tekshiradi"
        width={1628}
        height={1100}
        caption="2.1-rasm. ML-KEM algoritmining KeyGen, Encaps va Decaps bosqichlari"
      />
      <MlKemAnatomy />

      {/* ───────────── Primitivlar ───────────── */}
      <H2 id="primitivlar" kicker="Simmetrik qism">
        Faqat SHA-3 oilasi
      </H2>
      <p>ML-KEM dagi barcha simmetrik primitivlar bitta oiladan — Keccak (SHA-3) dan olingan. Bu apparatda bitta blokni qayta ishlatishga imkon beradi:</p>
      <DataTable
        head={["Belgi", "Funksiya", "Qayerda ishlatiladi"]}
        rows={[
          ["H", "SHA3-256", "ochiq kalit xeshi H(ek); dk ichida saqlanadi"],
          ["G", "SHA3-512", "(ρ, σ) = G(d ‖ k) va (K, r) = G(m ‖ H(ek))"],
          ["J", "SHAKE256", "yashirin rad etish kaliti K̄ = J(z ‖ c)"],
          ["PRF", "SHAKE256", "σ yoki r urug'idan CBD shovqini uchun baytlar"],
          ["XOF", "SHAKE128", "ρ dan Â matritsani NTT ko'rinishida generatsiya qilish"],
        ]}
      />

      {/* ───────────── CBD ───────────── */}
      <H2 id="cbd" kicker="Formula (2.6)">
        Shovqin: markazlashgan binomial taqsimot
      </H2>
      <p>
        LWE ga kichik shovqin kerak. ML-KEM uni <strong>markazlashgan binomial taqsimotdan</strong> (CBD) oladi. Bu doimiy vaqtda oddiy bit
        amallari bilan bajariladi — diskret Gauss generatoridan farqli o'laroq, unda jadval qidiruvi yoki shartli o'tishlar yo'q:
      </p>
      <Formula
        n="2.6"
        tex={String.raw`x = \sum_{i=0}^{\eta-1}\left(a_i - b_i\right) \in [-\eta,\, \eta], \qquad \mathbb{E}[x] = 0,\;\; \operatorname{Var}(x) = \eta/2`}
        symbols={[
          { s: "a_i,\\ b_i", d: "PRF chiqishidan olingan tasodifiy bitlar (0 yoki 1)" },
          { s: "\\eta", d: "taqsimot kengligi: η₁ ∈ {2, 3}, η₂ = 2" },
          { s: "x", d: "bitta shovqin koeffitsiyenti, −η … η oralig'ida" },
        ]}
      >
        Masalan, η = 2 da x qiymatlari −2, −1, 0, 1, 2 ni 1/16, 4/16, 6/16, 4/16, 1/16 ehtimollik bilan oladi.
      </Formula>
      <CbdDemo />
      <Callout variant="idea" title="Nima uchun doimiy vaqt muhim?">
        Agar shovqin generatsiyasi qiymatga qarab turli vaqt olsa, hujumchi vaqtni o'lchab maxfiy koeffitsiyentlar haqida ma'lumot oladi (yon
        kanal hujumlari — III bob, 3.2-bo'lim). CBD da har bir koeffitsiyent uchun aynan 2η ta bit va bir xil amallar bajariladi.
      </Callout>

      {/* ───────────── Siqish ───────────── */}
      <H2 id="siqish" kicker="Formula (2.7)">
        Siqish: shifrmatnni 30% ga qisqartirish
      </H2>
      <p>Shifrmatn hajmini kamaytirish uchun 12 bitli koeffitsiyentlar d bitgacha siqiladi:</p>
      <Formula
        n="2.7"
        tex={String.raw`\text{Compress}_d(x) = \left\lceil \frac{2^d}{q}\, x \right\rfloor \bmod 2^d, \qquad \text{Decompress}_d(y) = \left\lceil \frac{q}{2^d}\, y \right\rfloor`}
        symbols={[
          { s: "x \\in \\mathbb{Z}_q", d: "asl koeffitsiyent (12 bit)" },
          { s: "d", d: "saqlanadigan bitlar soni: d_u ∈ {10, 11}, d_v ∈ {4, 5}" },
          { s: "\\lceil\\cdot\\rfloor", d: "eng yaqin butun songa yaxlitlash" },
        ]}
      >
        Yaxlitlash xatoligi <M tex="\lceil q/2^{d+1} \rfloor" /> dan oshmaydi va shifrmatnni taxminan 30% ga qisqartiradi (ML-KEM-768 da 1536
        B dan 1088 B ga).
      </Formula>
      <CompressDemo />
      <p>
        Siqish — "bepul" emas: yo'qotilgan aniqlik deshifrlashdagi umumiy shovqinga qo'shiladi. Shuning uchun <M tex="d_u" /> va{" "}
        <M tex="d_v" /> shovqin zaxirasi bilan muvozanatlab tanlangan — buni quyidagi K-PKE demosida o'zingiz sinab ko'rasiz.
      </p>

      {/* ───────────── NTT ───────────── */}
      <H2 id="ntt" kicker="Formula (2.8)">
        NTT: ko'paytirishni 100 barobar arzonlashtirish
      </H2>
      <p>
        <M tex="q - 1 = 3328" /> soni 256 ga bo'linadi, lekin 512 ga bo'linmaydi. Shuning uchun <M tex="\mathbb{Z}_{3329}" /> da 256-darajali
        ibtidoiy ildiz <M tex="\zeta = 17" /> mavjud (<M tex="17^{128} \equiv -1" />), 512-darajali esa yo'q. Natijada <M tex="X^{256}+1" />{" "}
        128 ta kvadratik ko'paytuvchiga ajraladi:
      </p>
      <Formula
        n="2.8"
        tex={String.raw`X^{256} + 1 \equiv \prod_{i=0}^{127}\left(X^2 - \zeta^{\,2\,\mathrm{br}_7(i)+1}\right) \pmod{3329}`}
        symbols={[
          { s: "\\zeta = 17", d: "Z₃₃₂₉ dagi 256-darajali ibtidoiy ildiz" },
          { s: "\\mathrm{br}_7(i)", d: "i ning 7 bitli bit-teskari ko'rinishi" },
          { s: "X^2 - \\gamma_i", d: "128 ta kvadratik ko'paytuvchi; NTT ko'phadni ularning har biri bo'yicha qoldiqqa ajratadi" },
        ]}
      >
        Xitoy qoldiqlar teoremasiga ko'ra, <M tex="R_q" /> dagi bitta ko'paytirish 128 ta mustaqil, juda kichik ko'paytirishga bo'linadi.
      </Formula>
      <p>
        NTT 7 qatlamda Cooley–Tukey (teskarisi Gentleman–Sande) "kapalak" amallari bilan bajariladi. NTT sohasida ko'paytirish 128 ta chiziqli
        ko'phadlar juftligi uchun jami <strong>640 ta</strong> modulli ko'paytirishga keltiriladi (klassik usulda <strong>65 536</strong>).
        Modul bo'yicha keltirish uchun bo'lish amali o'rniga <strong>Montgomery va Barrett</strong> reduksiyalari ishlatiladi; bu vaqt yon
        kanalini yopadi va AVX2/NEON vektorlashtirishga imkon beradi.
      </p>
      <NttDemo />

      {/* ───────────── KeyGen ───────────── */}
      <H2 id="keygen" kicker="Formula (2.9)">
        K-PKE.KeyGen: kalit juftini yaratish
      </H2>
      <p>
        32 baytli <M tex="d" /> urug'idan <M tex="(\rho, \sigma) = G(d \,\|\, k)" /> olinadi. <M tex="\rho" /> dan <M tex="\hat A" /> matritsa
        to'g'ridan-to'g'ri NTT ko'rinishida, <M tex="\sigma" /> dan esa <M tex="\text{CBD}_{\eta_1}" /> bilan <M tex="s" /> va <M tex="e" />{" "}
        hosil qilinadi:
      </p>
      <Formula
        n="2.9"
        tex={String.raw`\hat t = \hat A \circ \hat s + \hat e, \qquad \mathsf{ek} = \text{Encode}_{12}(\hat t)\,\|\,\rho, \qquad \mathsf{dk}_{\text{PKE}} = \text{Encode}_{12}(\hat s)`}
        symbols={[
          { s: "\\hat{\\ }", d: "“qalpoqcha” — NTT sohasidagi ko'rinish" },
          { s: "\\circ", d: "NTT sohasida koeffitsiyentma-koeffitsiyent (aniqrog'i, juftlikma-juftlik) ko'paytirish" },
          { s: "\\text{Encode}_{12}", d: "har bir koeffitsiyentni 12 bit bilan baytlarga yozish" },
          { s: "\\rho", d: "32 baytli ochiq urug' — A ning o'rniga uzatiladi" },
        ]}
      >
        Bu aynan (2.4) dagi Module-LWE namunasi: <M tex="t = As + e" />. <strong>A ning o'zi emas, faqat 32 baytli ρ uzatiladi</strong> —
        ML-KEM-768 da 9 × 384 = 3456 bayt o'rniga.
      </Formula>

      {/* ───────────── Encrypt ───────────── */}
      <H2 id="encrypt" kicker="Formula (2.10)">
        K-PKE.Encrypt: xabarni shovqin ichiga yashirish
      </H2>
      <p>
        Shifrlash tasodifiyligi <M tex="r" /> dan (FO da u <M tex="m" /> dan deterministik olinadi) <M tex="y,\ e_1" /> (
        <M tex="\text{CBD}_{\eta_1},\ \text{CBD}_{\eta_2}" />) va <M tex="e_2" /> olinadi:
      </p>
      <Formula
        n="2.10"
        tex={String.raw`u = \text{NTT}^{-1}\!\left(\hat A^{T} \circ \hat y\right) + e_1, \qquad v = \text{NTT}^{-1}\!\left(\hat t^{T} \circ \hat y\right) + e_2 + \text{Decompress}_1(m)`}
        symbols={[
          { s: "y", d: "bir martalik maxfiy vektor (k ta kichik ko'phad)" },
          { s: "e_1,\\ e_2", d: "qo'shimcha kichik shovqinlar" },
          { s: "m", d: "256 bitli xabar (FO da — tasodifiy 32 bayt)" },
          { s: "\\text{Decompress}_1(m)", d: "har bir bitni 0 yoki ⌈q/2⌋ = 1665 ga akslantiradi" },
        ]}
      >
        So'ng <M tex="u" /> va <M tex="v" /> mos ravishda <M tex="d_u" /> va <M tex="d_v" /> bitgacha siqiladi: <M tex="c = (c_1, c_2)" />.
        Xabar biti 1 bo'lsa, koeffitsiyent q/2 atrofiga "suriladi" — shovqin uni yashiradi, lekin yo'q qilmaydi.
      </Formula>

      {/* ───────────── Decrypt ───────────── */}
      <H2 id="decrypt" kicker="Formula (2.11)">
        K-PKE.Decrypt va deshifrlash xatoligi (DFR)
      </H2>
      <p>
        Qabul qiluvchi <M tex="w = v' - \text{NTT}^{-1}\!\left(\hat s^{T} \circ \text{NTT}(u')\right)" /> ni hisoblaydi. O'rniga qo'yilganda
        katta <M tex="A" /> ishtirokidagi hadlar qisqaradi (<M tex="s^T A^T y = (As)^T y" />) va faqat kichik hadlar qoladi:
      </p>
      <Formula
        n="2.11"
        tex={String.raw`w = \underbrace{e^{T}y + e_2 + c_v - s^{T}\!\left(e_1 + c_u\right)}_{\Delta} \;+\; \left\lceil q/2 \right\rfloor m \pmod q`}
        symbols={[
          { s: "\\Delta", d: "umumiy shovqin: barcha kichik hadlarning yig'indisi" },
          { s: "c_u,\\ c_v", d: "siqish xatoliklari (2.7)" },
          { s: "q/4 \\approx 832", d: "chegaraviy qiymat: |Δᵢ| < 832 bo'lsa, bit to'g'ri tiklanadi" },
        ]}
      >
        Har bir <M tex="w_i" /> 0 ga yaqin bo'lsa — bit 0, <M tex="q/2" /> ga yaqin bo'lsa — bit 1. <M tex="|\Delta_i| \ge q/4" /> bo'lib
        qolish ehtimolligi <strong>DFR</strong> (Decryption Failure Rate) deyiladi.
      </Formula>
      <KpkeNoiseDemo />
      <Callout variant="extra" title="O'quv modeli haqida">
        Demodagi K-PKE halqa arifmetikasi, NTT, CBD va siqishni FIPS 203 dagidek bajaradi va NTT natijasi maktab usuli bilan tekshirilgan. Faqat{" "}
        <M tex="\hat A" /> va shovqin baytlari SHAKE o'rniga oddiy psevdotasodifiy generatordan olinadi, baytlarga kodlash va FO qatlami esa
        tushirib qoldirilgan. Shovqin statistikasi bunga bog'liq emas.
      </Callout>
      <H3>Nega DFR muhim?</H3>
      <p>
        DFR faqat "ulanish ba'zan uziladi" degan noqulaylik emas. FO transformatsiyasida qayta shifrlash tekshiruvi deshifrlash xatoligiga
        sezgir: hujumchi maxsus tanlangan shifrmatnlar bilan xatolik ehtimolini oshirib, server reaksiyasidan maxfiy kalit haqida ma'lumot olishi
        mumkin. Shuning uchun DFR xavfsizlik darajasidan ham kichik bo'lishi kerak — ML-KEM da u <M tex="2^{-139}" /> …{" "}
        <M tex="2^{-174}" />.
      </p>
      <DfrScaleChart />

      {/* ───────────── Tekshiruvlar ───────────── */}
      <H2 id="tekshiruvlar" kicker="FIPS 203 talabi">
        Kirish tekshiruvlari
      </H2>
      <p>FIPS 203 ikkita majburiy tekshiruvni talab qiladi:</p>
      <div className="my-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <div className="font-mono text-sm font-semibold text-[#8fc3ff]">Encaps dan oldin — ek</div>
          <ul className="mt-3 text-sm">
            <li>uzunlik aynan 384k + 32 bayt;</li>
            <li>
              barcha koeffitsiyentlar <M tex="[0, q-1]" /> oralig'ida: <M tex="\text{Encode}_{12}(\text{Decode}_{12}(\mathsf{ek})) = \mathsf{ek}" />.
            </li>
          </ul>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <div className="font-mono text-sm font-semibold text-[#8fc3ff]">Decaps dan oldin — c va dk</div>
          <ul className="mt-3 text-sm">
            <li>shifrmatn uzunligi aynan 32(d_u·k + d_v) bayt;</li>
            <li>dk ichidagi H(ek) qayta hisoblangan SHA3-256(ek) ga teng (yaxlitlik).</li>
          </ul>
        </div>
      </div>
      <InputChecksDemo />

      {/* ───────────── Parametrlar ───────────── */}
      <H2 id="parametrlar" kicker="Jadval">
        Parametrlar, o'lchamlar va xavfsizlik
      </H2>
      <DataTable
        caption={
          <>
            2.2-jadval. ML-KEM parametrlari, o'lchamlari va xavfsizlik ko'rsatkichlari <Cite n={[14, 37]} />
          </>
        }
        head={["Ko'rsatkich", "ML-KEM-512", "ML-KEM-768", "ML-KEM-1024"]}
        highlightCol={2}
        rows={[
          ["k (panjara o'lchami kn)", "2 (512)", "3 (768)", "4 (1024)"],
          ["η₁, η₂", "3, 2", "2, 2", "2, 2"],
          ["d_u, d_v", "10, 4", "10, 4", "11, 5"],
          ["ek, B", "800", "1184", "1568"],
          ["dk, B", "1632", "2400", "3168"],
          ["c, B", "768", "1088", "1568"],
          ["Umumiy kalit K, B", "32", "32", "32"],
          ["NIST kategoriyasi", "1", "3", "5"],
          ["BKZ blok o'lchami β", "~406", "~623", "~873"],
          ["Core-SVP klassik / kvant, bit", "118 / 107", "183 / 166", "256 / 232"],
          ["DFR", "2⁻¹³⁹", "2⁻¹⁶⁴", "2⁻¹⁷⁴"],
        ]}
      />
      <SizeFormulaChart />
      <Callout variant="warning" title="ML-KEM-512 va 128 bit">
        <p>
          ML-KEM-512 da panjara kichikroq bo'lgani uchun <M tex="\eta_1 = 3" /> olingan. Uning Core-SVP bahosi (118 bit) 128 dan past, lekin
          Kyber mualliflari 1-kategoriyani Core-SVP emas, hujumning to'liq ventil soni (~2¹⁵¹) bilan asoslaydi <Cite n={37} />.
        </p>
        <p>
          ML-KEM-1024 da esa shovqin ortishini qoplash uchun <M tex="d_u = 11" />, <M tex="d_v = 5" /> — shifrmatn kamroq siqiladi.
        </p>
      </Callout>

      {/* ───────────── 768 ───────────── */}
      <H2 id="768" kicker="Amaliy tanlov">
        Nega aynan ML-KEM-768?
      </H2>
      <p>
        ML-KEM-768 xavfsizlik va unumdorlik muvozanati bo'yicha <strong>umumiy maqsadli tanlov</strong> sifatida keng qo'llanadi: TLS 1.3 dagi
        gibrid <code>X25519MLKEM768</code> guruhi va SSH dagi <code>mlkem768x25519-sha256</code> aynan shu to'plamga asoslangan. Biroq uning
        kaliti va shifrmatni alohida 1500 baytli MTU ga sig'sa ham, TLS ClientHello'dagi gibrid ulush (1216 B) boshqa kengaytmalar bilan birga
        bitta TCP segmentdan oshadi. Bu ta'sir III bobning 3.3-bo'limida o'lchanadi.
      </p>
      <MtuChart />

      <KeyPoints
        items={[
          <>
            ML-KEM = IND-CPA xavfsiz <strong>K-PKE</strong> + <strong>FO transformatsiyasi</strong> va kirish tekshiruvlari. Barcha darajalarda{" "}
            <M tex="R_q = \mathbb{Z}_{3329}[X]/(X^{256}+1)" />, simmetrik qism faqat SHA-3 oilasidan.
          </>,
          <>
            Shovqin <strong>CBD</strong> (2.6) dan doimiy vaqtda olinadi; <strong>siqish</strong> (2.7) shifrmatnni ~30% ga qisqartiradi
            (ML-KEM-768: 1536 → 1088 B).
          </>,
          <>
            <M tex="\zeta = 17" /> tufayli <M tex="X^{256}+1" /> 128 ta kvadratik ko'paytuvchiga ajraladi (2.8): NTT sohasida ko'paytirish 65 536
            o'rniga <strong>640</strong> ta modulli ko'paytirish.
          </>,
          <>
            Deshifrlashda katta hadlar qisqarib, faqat kichik shovqin Δ qoladi (2.11); <M tex="|\Delta_i| < q/4 \approx 832" /> bo'lsa bit to'g'ri.
            DFR 2⁻¹³⁹ … 2⁻¹⁷⁴ — simulyatsiya bilan emas, analitik baholanadi.
          </>,
          <>
            <strong>ML-KEM-768</strong> (ek 1184 B, c 1088 B, 3-kategoriya, DFR 2⁻¹⁶⁴) — umumiy maqsadli tarmoqlar uchun asosiy nomzod; uning
            ClientHello'dagi 1216 baytli ulushi TCP segmentlanishiga ta'sir qiladi.
          </>,
        ]}
      />
    </SectionPage>
  );
}
