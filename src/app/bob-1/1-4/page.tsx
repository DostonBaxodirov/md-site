import type { Metadata } from "next";
import { SectionPage } from "@/components/layout/SectionPage";
import { Callout, KeyPoints } from "@/components/ui/Callout";
import { Cite, DataTable, H2, H3, Pill, ThesisFigure } from "@/components/ui/Blocks";
import { Formula, M } from "@/components/ui/Math";
import { IconCheck, IconX } from "@/components/ui/Icons";
import { NistTimeline } from "@/components/ch1/s14/Timeline";
import { CandidateFunnel } from "@/components/ch1/s14/Funnel";
import { CategoryChart, GroverParallelDemo } from "@/components/ch1/s14/Security";
import { KemDemDemo, NoisyAgreementDemo } from "@/components/ch1/s14/WhyKem";
import { FoDemo, IndCcaGame } from "@/components/ch1/s14/Cca";

export const metadata: Metadata = {
  title: "1.4. NIST PQC standartlashtirish jarayoni va KEM konsepsiyasi",
};

const toc = [
  { id: "tanlov", title: "Tanlov: portfel" },
  { id: "bosqichlar", title: "To'rt bosqich" },
  { id: "sindirilganlar", title: "SIKE va Rainbow saboqlari" },
  { id: "standartlar", title: "Standartlar va muddatlar" },
  { id: "kategoriyalar", title: "1.3-jadval: kategoriyalar" },
  { id: "maxdepth", title: "MAXDEPTH (1.8)" },
  { id: "nima-uchun-kem", title: "Nima uchun KEM" },
  { id: "ind-cca2", title: "IND-CCA2 (1.9)" },
  { id: "fo", title: "FO transformatsiyasi (1.10)" },
  { id: "fips-farqlar", title: "Kyber → ML-KEM" },
];

const STANDARDS = [
  { id: "FIPS 203", name: "ML-KEM", base: "CRYSTALS-Kyber", kind: "KEM", fam: "Panjarali (Module-LWE)", when: "2024-yil 13-avgust", status: "done" },
  { id: "FIPS 204", name: "ML-DSA", base: "CRYSTALS-Dilithium", kind: "Imzo", fam: "Panjarali", when: "2024-yil 13-avgust", status: "done" },
  { id: "FIPS 205", name: "SLH-DSA", base: "SPHINCS+", kind: "Imzo", fam: "Xeshga asoslangan", when: "2024-yil 13-avgust", status: "done" },
  { id: "FIPS 207", name: "HQC", base: "HQC", kind: "Zaxira KEM", fam: "Kodli", when: "yakuniy variant 2027-yilda", status: "soon" },
] as const;

export default function Section14() {
  return (
    <SectionPage
      href="/bob-1/1-4"
      toc={toc}
      readMinutes={26}
      demos={8}
      formulas="(1.8)–(1.10)"
      refs={[7, 14, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 49, 53]}
    >
      <p>
        1.3-bo'limda global tarmoqlar uchun yechim — <strong>postkvant KEM</strong> ekani ko'rsatildi. Endi ikki savol qoladi: qaysi KEM
        algoritmlari ishonchli deb tan olingan va nima uchun kalit almashinuvi aynan <em>KEM</em> shaklida qurilishi kerak? Birinchi savolga
        NIST ning sakkiz yillik ochiq tanlovi, ikkinchisiga esa xavfsizlik nazariyasi (IND-CCA2 va Fujisaki–Okamoto transformatsiyasi) javob
        beradi.
      </p>

      {/* ───────────── Tanlov ───────────── */}
      <H2 id="tanlov" kicker="Tarix">
        Tanlov: bitta g'olib emas, balki portfel
      </H2>
      <p>
        NIST 2016-yil dekabrida postkvant kriptografiyani standartlashtirish tanlovini e'lon qildi <Cite n={7} />. Maqsad bitta g'olib emas,
        balki <strong>turli matematik oilalarga mansub</strong> KEM va imzo algoritmlari portfelini tanlash edi.
      </p>
      <Callout variant="simple" title="Nima uchun portfel?">
        Barcha tuxumni bitta savatga solmaslik kerak. Agar ertaga panjaralarga qarshi kutilmagan hujum topilsa, butunlay boshqa matematikaga
        (xatoni tuzatuvchi kodlarga) tayangan zaxira algoritm ishlashda davom etadi. Shuning uchun natijada panjarali ML-KEM bilan birga kodli
        HQC ham standart bo'ldi.
      </Callout>
      <NistTimeline />
      <p>Jarayonning asosiy bosqichlari dissertatsiyadagi 1.1-rasmda ko'rsatilgan:</p>
      <ThesisFigure
        src="/images/rasm-1-1-nist-jarayoni.png"
        alt="NIST postkvant kriptografiyani standartlashtirish jarayonining asosiy bosqichlari: 2016-yildan 2027-yilgacha vaqt chizig'i"
        width={1584}
        height={572}
        caption="1.1-rasm. NIST postkvant kriptografiyani standartlashtirish jarayonining asosiy bosqichlari"
      />

      {/* ───────────── Bosqichlar ───────────── */}
      <H2 id="bosqichlar" kicker="Bosqichma-bosqich">
        To'rt bosqich: 82 taklifdan ikkita KEM standartigacha
      </H2>
      <ol>
        <li>
          <strong>1-bosqich (2017–2019).</strong> 82 ta taklifdan 69 tasi qabul qilindi: 49 ta PKE/KEM va 20 ta imzo <Cite n={22} />.
          Nomzodlar panjarali, kodli, ko'p o'zgaruvchili, xeshga asoslangan va izogeniyali oilalarni qamradi.
        </li>
        <li>
          <strong>2-bosqich (2019–2020).</strong> 26 ta nomzod (17 KEM, 9 imzo) <Cite n={22} />; unumdorlik va yon kanal xavfsizligi
          qiyoslandi.
        </li>
        <li>
          <strong>3-bosqich (2020–2022).</strong> 7 finalist (KEM: Kyber, NTRU, SABER, Classic McEliece; imzo: Dilithium, Falcon, Rainbow) va 8
          muqobil nomzod <Cite n={23} />. Bu bosqichda Rainbow <Cite n={53} /> va SIKE <Cite n={49} /> sindirildi.
        </li>
        <li>
          <strong>Standartlar va 4-bosqich (2022–2025).</strong> 2022-yilda Kyber asosiy KEM sifatida tanlandi <Cite n={24} />. 2024-yil
          13-avgustda FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) va FIPS 205 (SLH-DSA) e'lon qilindi <Cite n={14} />. 2025-yil martida 4-bosqich
          yakunlanib, HQC zaxira KEM sifatida tanlandi <Cite n={25} />.
        </li>
      </ol>
      <CandidateFunnel />
      <Callout variant="extra">
        Voronkadagi nomzodlar nomlari va ularning keyingi taqdiri NIST ning bosqichlar bo'yicha holat hisobotlaridan <Cite n={[22, 23, 24, 25]} />{" "}
        olingan. Dissertatsiya matnida faqat sonlar va finalistlar keltirilgan — qolgan nomlar tasavvur uchun qo'shildi.
      </Callout>

      {/* ───────────── Sindirilganlar ───────────── */}
      <H2 id="sindirilganlar" kicker="Saboqlar">
        Sindirilgan nomzodlar: SIKE va Rainbow
      </H2>
      <p>
        Tanlovning eng muhim saboqlaridan biri: yillar davomida o'rganilgan va hatto finalga chiqqan sxema ham kutilmaganda, oddiy kompyuterda
        sindirilishi mumkin. Bu ikki holat portfel yondashuvini to'liq oqladi.
      </p>
      <div className="my-6 grid gap-4 md:grid-cols-2">
        {[
          {
            name: "SIKE",
            fam: "Izogeniyali KEM · 4-bosqich nomzodi",
            who: "Castryck va Decru, 2022",
            ref: 49,
            time: "≈ 1 soat",
            where: "bitta protsessor yadrosi (SIKEp434)",
            how: "Ochiq kalitga qo'shiladigan qo'shimcha buralish nuqtalaridan foydalanib, maxfiy izogeniya bit-bitlab tiklandi.",
            plus: "Eng ixcham kalitlar: ek 330 B, c 346 B",
          },
          {
            name: "Rainbow",
            fam: "Ko'p o'zgaruvchili imzo · 3-bosqich finalisti",
            who: "Beullens, 2022",
            ref: 53,
            time: "≈ 53 soat",
            where: "oddiy noutbuk",
            how: "Tuzoq (trapdoor) tuzilmasidagi past rangli xususiyatdan foydalanib, maxfiy kalit tiklandi.",
            plus: "Imzolar qisqa va tez edi",
          },
        ].map((b) => (
          <div key={b.name} className="rounded-2xl border border-crit/30 bg-gradient-to-b from-crit/[0.08] to-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-lg font-semibold text-ink">{b.name}</div>
              <Pill tone="crit">
                <IconX size={12} /> sindirildi
              </Pill>
            </div>
            <div className="mt-0.5 text-xs text-ink-3">{b.fam}</div>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-3xl font-semibold tracking-tight whitespace-nowrap text-ink">{b.time}</span>
              <span className="text-sm text-ink-2">{b.where}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">
              {b.how} <Cite n={b.ref} />
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-lg border border-line bg-bg-2 px-2 py-1 text-ink-2">{b.who}</span>
              <span className="rounded-lg border border-line bg-bg-2 px-2 py-1 text-ink-3">Afzalligi edi: {b.plus}</span>
            </div>
          </div>
        ))}
      </div>
      <Callout variant="warning" title="Saboq">
        Kalitni kichraytirish uchun qo'shimcha algebraik ma'lumot (SIKE dagi buralish nuqtalari) yoki maxsus tuzoq tuzilmasi (Rainbow dagi past
        rang) kiritish kutilmagan polinom hujumlarga yo'l ochishi mumkin. Shuning uchun amaliyotda kriptotahlili puxta o'rganilgan ML-KEM, zaxira
        sifatida esa HQC tanlanadi. Hujumlarning matematik tafsilotlari II bobning 2.4-bo'limida ko'riladi.
      </Callout>

      {/* ───────────── Standartlar ───────────── */}
      <H2 id="standartlar" kicker="Natija">
        Standartlar va o'tish muddatlari
      </H2>
      <div className="my-6 grid gap-3 sm:grid-cols-2">
        {STANDARDS.map((s) => (
          <div
            key={s.id}
            className={`rounded-2xl border p-4 ${s.status === "done" ? "border-line-2 bg-surface" : "border-dashed border-line-2 bg-surface/50"} ${
              s.id === "FIPS 203" ? "ring-1 ring-s1/40" : ""
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-ink-3">{s.id}</span>
              {s.status === "done" ? (
                <Pill tone="good">
                  <IconCheck size={12} /> e'lon qilingan
                </Pill>
              ) : (
                <Pill tone="warn">tayyorlanmoqda</Pill>
              )}
            </div>
            <div className="mt-1 text-xl font-semibold text-ink">{s.name}</div>
            <div className="mt-0.5 text-sm text-ink-2">
              {s.kind} · {s.fam}
            </div>
            <div className="mt-2 text-xs text-ink-3">
              Asosi: {s.base} · {s.when}
            </div>
          </div>
        ))}
      </div>
      <p>
        Standartlar bilan birga ikkita amaliy hujjat chiqdi: KEMlardan xavfsiz foydalanish bo'yicha <strong>NIST SP 800-227</strong> (2025){" "}
        <Cite n={27} /> va o'tish muddatlari bo'yicha <strong>NIST IR 8547</strong> (2026) <Cite n={26} />. Ikkinchisi klassik algoritmlardan
        voz kechishning aniq sanalarini belgiladi:
      </p>
      <div className="my-7 overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-ink">2024</div>
            <div className="mt-1 text-sm font-medium text-[#53c556]">Postkvant standartlar tayyor</div>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">FIPS 203/204/205 e'lon qilindi — migratsiyani boshlash mumkin va kerak.</p>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-ink">2030</div>
            <div className="mt-1 text-sm font-medium text-warn">Eskirgan (deprecated)</div>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">
              112 bitli xavfsizlikdagi kvantga zaif algoritmlar (masalan, RSA-2048) faqat cheklangan holda ishlatiladi.
            </p>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-ink">2035</div>
            <div className="mt-1 text-sm font-medium text-[#ff8a8b]">Taqiqlangan (disallowed)</div>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">Barcha kvantga zaif ochiq kalitli algoritmlar (RSA, DH, ECC) ishlatilmaydi.</p>
          </div>
        </div>
        <div className="border-t border-line px-5 py-3 text-xs text-ink-3">
          Dissertatsiyada 2030/2035 muddatlari keltirilgan; 112 bit kabi tafsilotlar NIST IR 8547 dan qo'shimcha sifatida berildi.
        </div>
      </div>
      <Callout variant="idea" title="1.1-bo'lim bilan bog'liqlik">
        "Hozir yig', keyin deshifrla" (HNDL) tahdidi tufayli bu muddatlarni kutib o'tirish xavfli: bugun klassik usulda shifrlanib, 10–15 yil
        sir saqlanishi kerak bo'lgan ma'lumotlar allaqachon yig'ib olinishi mumkin. Mosca tengsizligi (1.1-bo'lim) bo'yicha ular uchun
        postkvant KEM ga o'tish hozirning o'zida dolzarb.
      </Callout>

      {/* ───────────── Kategoriyalar ───────────── */}
      <H2 id="kategoriyalar" kicker="Xavfsizlikni o'lchash">
        Xavfsizlik kategoriyalari
      </H2>
      <p>
        Postkvant algoritmlarni bitta "bit" o'lchovi bilan baholash yetarli emas, chunki klassik va kvant hujumlarning resurs profili turlicha.
        Shu sababli NIST 5 ta kategoriyani <strong>simmetrik etalonlarga</strong> bog'ladi <Cite n={24} />: algoritmni sindirish etalon
        masalani yechishdan arzon bo'lmasligi kerak.
      </p>
      <Callout variant="simple">
        "3-kategoriya" degani: bu KEM ni sindirish uchun har qanday hujum — klassik kompyuterda ham, kvant kompyuterda ham — AES-192 kalitini
        to'liq qidirishdan kam resurs talab qilmasligi kerak. Ya'ni xavfsizlik yaxshi o'rganilgan simmetrik shifrga "bog'lab qo'yiladi".
      </Callout>
      <DataTable
        caption="1.3-jadval. NIST postkvant xavfsizlik kategoriyalari"
        head={["Kategoriya", "Etalon", "Klassik hujum, ventil", "Kvant hujum, ventil", "Mos KEM parametrlari"]}
        highlightCol={4}
        rows={[
          ["1", "AES-128 kalit qidiruvi", "2¹⁴³", "2¹⁵⁷/MAXDEPTH", "ML-KEM-512, HQC-1, BIKE-L1"],
          ["2", "SHA-256 kolliziyasi", "2¹⁴⁶", "—", "—"],
          ["3", "AES-192 kalit qidiruvi", "2²⁰⁷", "2²²¹/MAXDEPTH", "ML-KEM-768, HQC-3, BIKE-L3"],
          ["4", "SHA-384 kolliziyasi", "2²¹⁰", "—", "—"],
          ["5", "AES-256 kalit qidiruvi", "2²⁷²", "2²⁸⁵/MAXDEPTH", "ML-KEM-1024, HQC-5, BIKE-L5"],
        ]}
        note="Juft kategoriyalar (2, 4) xesh kolliziyalariga bog'langan va KEM parametrlari uchun ishlatilmaydi."
      />
      <CategoryChart />

      {/* ───────────── MAXDEPTH ───────────── */}
      <H2 id="maxdepth" kicker="Formula (1.8)">
        MAXDEPTH: Grover nega yaxshi parallellashmaydi
      </H2>
      <p>
        Kvant hujumlar uchun <strong>MAXDEPTH</strong> — bitta kvant kompyuter ketma-ket bajara oladigan ventillar chuqurligi cheklovi (2⁴⁰,
        2⁶⁴ yoki 2⁹⁶) kiritiladi. Zalka natijasiga ko'ra <Cite n={28} />, chuqurligi <M tex="D" /> bo'lgan protsessor kalit fazosining faqat{" "}
        <M tex="\sim D^2" /> qismini qidira oladi, shuning uchun <M tex="2^k" /> fazo uchun umumiy ventillar soni:
      </p>
      <Formula
        n="1.8"
        tex={String.raw`G \approx \underbrace{\frac{2^k}{D^2}}_{\text{mashinalar soni}} \cdot \underbrace{D}_{\text{har birining ishi}} = \frac{2^k}{D} \;\ge\; \frac{2^k}{\text{MAXDEPTH}}`}
        symbols={[
          { s: "G", d: "hujum uchun kerakli umumiy kvant ventillar soni" },
          { s: "2^k", d: "kalit fazosining hajmi (k — kalit uzunligi)" },
          { s: "D", d: "bitta kvant kompyuterning ketma-ket chuqurligi" },
          { s: "\\text{MAXDEPTH}", d: "chuqurlikning yuqori chegarasi, D ≤ MAXDEPTH" },
        ]}
      >
        Masalan, AES-128 uchun <M tex="G \approx 2^{157}/\text{MAXDEPTH}" />; <M tex="\text{MAXDEPTH} = 2^{64}" /> da ham kamida{" "}
        <strong>2⁹³ kvant ventili</strong> kerak.
      </Formula>
      <p>
        Mantiq oddiy: Grover algoritmi <M tex="N" /> elementni <M tex="\sqrt N" /> ta <em>ketma-ket</em> iteratsiyada qidiradi. Agar bitta
        mashina faqat <M tex="D" /> iteratsiya bajara olsa, u <M tex="D^2" /> ta kalitni qamraydi. Qolgan fazoni yopish uchun{" "}
        <M tex="2^k/D^2" /> ta mashina kerak va umumiy ish <M tex="2^k/D" /> ga teng — ideal <M tex="2^{k/2}" /> dan ancha ko'p. Quyidagi
        o'yinchoq misolda buni ko'ring:
      </p>
      <GroverParallelDemo />
      <Callout variant="extra" title="Nima uchun 2¹²⁸ emas, 2¹⁵⁷?">
        (1.8) formula iteratsiyalarni sanaydi. Haqiqiy ventillar sonida har bir Grover iteratsiyasi ichida AES ni kvant sxema sifatida hisoblash
        narxi (sxemaning chuqurligi va ventillar soni) qo'shimcha ko'paytuvchi bo'lib keladi. NIST ning 2¹⁵⁷, 2²²¹ va 2²⁸⁵ etalonlari shu
        narxni hisobga oladi. MAXDEPTH qiymatlarining talqini (2⁴⁰ — kelajakdagi kvant arxitektura bir yilda, 2⁶⁴ — klassik arxitektura o'n
        yilda, 2⁹⁶ — atom miqyosidagi kubitlar ming yilda bajara oladigan ventillar) NIST tanlov hujjatlaridan olingan.
      </Callout>
      <Callout variant="example" title="Hisob-kitob: AES-128">
        <p>
          MAXDEPTH = 2⁴⁰: <M tex="G \approx 2^{157-40} = 2^{117}" /> ventil. MAXDEPTH = 2⁶⁴: <M tex="G \approx 2^{93}" /> ventil.
        </p>
        <p>
          Har ikki holatda ham bu ulkan resurs, ayniqsa mantiqiy kvant ventil xatolarni tuzatish tufayli juda qimmat ekanini hisobga olsak.
          Shuning uchun 1.2-bo'limdagi xulosa o'rinli: Grover simmetrik kriptografiyani "yarmiga" tushirmaydi, AES-256 esa uzoq muddat uchun
          yetarli zaxira beradi.
        </p>
      </Callout>

      {/* ───────────── Nima uchun KEM ───────────── */}
      <H2 id="nima-uchun-kem" kicker="Konsepsiya">
        Nima uchun aynan KEM?
      </H2>
      <p>
        NIST Diffie–Hellman uslubidagi kalit almashinuvi o'rniga <strong>KEM</strong> shaklini tanladi. Buning uchta sababi bor.
      </p>

      <H3>1. Shovqin: aniq kommutativ ayniyat yo'q</H3>
      <p>
        Panjarali va kodli tizimlarda ochiq kalit kichik xatolik bilan niqoblanadi: <M tex="t = As + e" />. Shuning uchun{" "}
        <M tex="g^{ab} = g^{ba}" /> kabi aniq kommutativ ayniyat yo'q va tomonlarni muvofiqlashtirish uchun baribir qo'shimcha ma'lumot —
        shifrmatn — uzatiladi. Bu esa aynan KEM sxemasining o'zi.
      </p>
      <NoisyAgreementDemo />

      <H3>2. KEM/DEM teoremasi</H3>
      <p>
        KEM/DEM teoremasiga ko'ra IND-CCA2 xavfsiz KEM va autentifikatsiyalangan simmetrik shifr (masalan, AES-256-GCM) kompozitsiyasi
        IND-CCA2 xavfsiz gibrid shifrlashni beradi <Cite n={31} />. Ya'ni har bir qismni alohida isbotlash kifoya: KEM kalitni, DEM esa
        xabarni himoya qiladi.
      </p>
      <Formula
        title="Kompozitsiya"
        tex={String.raw`\underbrace{\text{KEM}}_{\text{IND-CCA2}} \;+\; \underbrace{\text{DEM}}_{\text{AEAD, masalan AES-256-GCM}} \;\Longrightarrow\; \underbrace{\text{gibrid shifrlash}}_{\text{IND-CCA2}}`}
      />
      <KemDemDemo />

      <H3>3. "Padding oracle" zaifliklari yo'qoladi</H3>
      <p>
        KEM faqat tasodifiy 256 bitli kalit hosil qilgani uchun xabar formati bilan bog'liq "padding oracle" turidagi zaifliklar yo'qoladi.
      </p>
      <div className="my-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-crit/30 bg-crit/[0.05] p-5">
          <div className="text-xs font-semibold tracking-wide text-[#ff8a8b] uppercase">Ochiq kalit bilan xabarni shifrlash</div>
          <ol className="mt-3 space-y-1.5 text-sm text-ink-2">
            <li>Xabar maxsus formatga to'ldiriladi (padding).</li>
            <li>Server deshifrlab, formatni tekshiradi.</li>
            <li>"Format xato" javobi — hujumchi uchun axborot manbai (orakul).</li>
            <li>Minglab so'rov bilan xabar bosqichma-bosqich tiklanadi.</li>
          </ol>
        </div>
        <div className="rounded-2xl border border-good/30 bg-good/[0.05] p-5">
          <div className="text-xs font-semibold tracking-wide text-[#53c556] uppercase">KEM</div>
          <ol className="mt-3 space-y-1.5 text-sm text-ink-2">
            <li>Shifrlanadigan "xabar" yo'q — faqat tasodifiy kalit.</li>
            <li>Formatlash bosqichi yo'q.</li>
            <li>Har qanday shifrmatnga javob — 32 baytli kalit (to'g'ri yoki psevdotasodifiy).</li>
            <li>Hujumchi "xato" va "to'g'ri" holatlarini ajrata olmaydi.</li>
          </ol>
        </div>
      </div>
      <Callout variant="extra">
        Klassik misol — RSA PKCS#1 v1.5 shifrlashiga qarshi Bleichenbacher hujumi (1998) va uning keyingi variantlari: server faqat "to'ldirish
        to'g'ri/noto'g'ri" deb javob berishining o'zi yetarli bo'lgan.
      </Callout>

      {/* ───────────── IND-CCA2 ───────────── */}
      <H2 id="ind-cca2" kicker="Formula (1.9)">
        IND-CCA2: faol hujumchiga qarshi xavfsizlik
      </H2>
      <p>
        Kalit qayta ishlatilganda (statik yoki yarim statik rejim) passiv xavfsizlik (IND-CPA) yetarli emas: faol hujumchi o'zgartirilgan
        shifrmatnlarga server reaksiyasini kuzatib, maxfiy kalitni tiklashi mumkin. Shuning uchun FIPS 203 <strong>IND-CCA2</strong> ni talab
        qiladi: dekapsulyatsiya orakuliga (<M tex="c^*" /> dan boshqa shifrmatnlar uchun) murojaat qila oladigan hujumchi haqiqiy kalitni
        tasodifiy kalitdan ajrata olmasligi kerak:
      </p>
      <div className="my-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <div className="font-mono text-sm font-semibold text-ink">IND-CPA</div>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            Hujumchi faqat ochiq kalitni biladi va o'zi shifrlay oladi. Bir martalik (efemer) kalitlar uchun yetarli.
          </p>
        </div>
        <div className="rounded-2xl border border-s1/35 bg-s1/[0.06] p-5">
          <div className="font-mono text-sm font-semibold text-ink">IND-CCA2</div>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            Hujumchi bundan tashqari istalgan shifrmatnni deshifrlatib ko'ra oladi (faqat <M tex="c^*" /> dan tashqari). Kalit qayta
            ishlatiladigan real tizimlar uchun zarur.
          </p>
        </div>
      </div>
      <Formula
        n="1.9"
        tex={String.raw`\text{Adv}^{\text{IND-CCA2}}_{\text{KEM}}(\mathcal{A}) = \left|\,\Pr\left[b' = b\right] - \frac{1}{2}\,\right| \le \text{negl}(\lambda)`}
        symbols={[
          { s: "\\mathcal{A}", d: "hujumchi (ehtimoliy polinom vaqtli algoritm)" },
          { s: "b", d: "hakam tanlagan bit: 0 — haqiqiy kalit, 1 — tasodifiy" },
          { s: "b'", d: "hujumchining taxmini" },
          { s: "\\lambda", d: "xavfsizlik parametri" },
          { s: "\\text{negl}(\\lambda)", d: "har qanday 1/poly(λ) dan tezroq kamayuvchi funksiya" },
        ]}
      >
        Tasodifiy taxmin <M tex="\Pr[b'=b] = 1/2" /> beradi. Ustunlik (Adv) — hujumchi tasodifiy taxmindan qanchalik yaxshi ekanini o'lchaydi;
        IND-CCA2 xavfsiz KEM da u e'tiborsiz darajada kichik.
      </Formula>
      <p>O'yin to'rt qadamdan iborat:</p>
      <ol>
        <li>
          Hakam <M tex="(\mathsf{ek}, \mathsf{dk}) \leftarrow \text{KeyGen}()" /> ni hisoblaydi va <M tex="\mathsf{ek}" /> ni e'lon qiladi.
        </li>
        <li>
          <M tex="(K_0, c^*) \leftarrow \text{Encaps}(\mathsf{ek})" />, tasodifiy <M tex="K_1" /> va tasodifiy bit <M tex="b" /> tanlanadi.
        </li>
        <li>
          Hujumchi <M tex="(c^*, K_b)" /> ni oladi va <M tex="c \ne c^*" /> bo'lgan istalgan shifrmatnni dekapsulyatsiya orakuliga yubora oladi.
        </li>
        <li>
          Hujumchi <M tex="b'" /> taxminini aytadi.
        </li>
      </ol>
      <IndCcaGame />

      {/* ───────────── FO ───────────── */}
      <H2 id="fo" kicker="Formula (1.10)">
        Fujisaki–Okamoto transformatsiyasi
      </H2>
      <p>
        IND-CPA xavfsiz K-PKE sxemasidan IND-CCA2 KEM <strong>yashirin rad etishli FO transformatsiyasi</strong> bilan quriladi{" "}
        <Cite n={[29, 30]} />. ML-KEM da <M tex="\mathsf{dk} = (\mathsf{dk}_{\text{PKE}} \,\|\, \mathsf{ek} \,\|\, H(\mathsf{ek}) \,\|\, z)" />,
        bunda <M tex="z" /> — 32 baytli rad etish urug'i. Inkapsulyatsiyada tasodifiy <M tex="m \in \{0,1\}^{256}" /> uchun:
      </p>
      <Formula
        n="1.10"
        tex={String.raw`(K, r) = G\big(m \,\|\, H(\mathsf{ek})\big), \qquad c = \text{K-PKE.Encrypt}(\mathsf{ek}, m;\, r)`}
        symbols={[
          { s: "m", d: "tasodifiy 32 baytli qiymat" },
          { s: "K", d: "umumiy kalit (32 bayt)" },
          { s: "r", d: "shifrlash tasodifiyligi — m dan deterministik olinadi" },
          { s: "H, G", d: "xesh funksiyalar: SHA3-256 va SHA3-512" },
        ]}
      >
        Asosiy hiyla: <M tex="r" /> tasodifiy emas, balki <M tex="m" /> dan olinadi. Shuning uchun shifrlash deterministik va qabul qiluvchi
        shifrmatnni <strong>qayta shifrlab tekshira oladi</strong>.
      </Formula>
      <p>
        Dekapsulyatsiyada <M tex="m'" /> tiklanib, <M tex="c" /> qayta shifrlanadi: <M tex="c' = c" /> bo'lsa <M tex="K" /> qaytariladi,
        aks holda psevdotasodifiy <M tex="\bar K = J(z \,\|\, c)" />. Taqqoslash <strong>doimiy vaqtda</strong> bajariladi, aks holda vaqt
        farqi orqali yana orakul paydo bo'lardi.
      </p>
      <Callout variant="idea">
        Buzilgan shifrmatnga javoban xato xabari emas, balki tasodifiy ko'rinadigan kalit qaytariladi. Hujumchi o'z shifrmatni "qabul
        qilindimi" yoki yo'qmi — bilmaydi; keyingi simmetrik bosqich (AES-GCM) shunchaki muvaffaqiyatsiz bo'ladi. Shu bilan reaksiya hujumlari
        uchun axborot kanali yopiladi.
      </Callout>
      <FoDemo />
      <DataTable
        caption="ML-KEM dagi xesh funksiyalar"
        head={["Belgi", "Funksiya", "Vazifasi"]}
        rows={[
          ["H", "SHA3-256", "ochiq kalit xeshi H(ek) — dk ichida saqlanadi"],
          ["G", "SHA3-512", "(K, r) = G(m ‖ H(ek)): kalit va shifrlash tasodifiyligi"],
          ["J", "SHAKE256", "yashirin rad etish kaliti K̄ = J(z ‖ c)"],
        ]}
      />

      {/* ───────────── FIPS 203 farqlari ───────────── */}
      <H2 id="fips-farqlar" kicker="Kyber → ML-KEM">
        FIPS 203 da Kyber ga nisbatan nima o'zgardi
      </H2>
      <p>
        Kyber ning 3-bosqich variantiga nisbatan FIPS 203 da <M tex="m" /> ni oldindan xeshlash va yakuniy kalitga <M tex="H(c)" /> ni qo'shish
        olib tashlangan, KeyGen ga esa domen ajratish uchun <M tex="k" /> parametri qo'shilgan <Cite n={14} />.
      </p>
      <DataTable
        head={["Jihat", "Kyber (3-bosqich)", "FIPS 203 (ML-KEM)", "Izoh"]}
        highlightCol={2}
        rows={[
          ["Tasodifiy m", "m ← H(m) bilan qo'shimcha xeshlanadi", "m to'g'ridan-to'g'ri ishlatiladi", "FIPS sertifikatlangan tasodifiy son generatorini talab qiladi"],
          ["Yakuniy kalit", "K = KDF(K̃ ‖ H(c)), bunda K̃ — G ning chiqishi", "K bevosita G(m ‖ H(ek)) dan", "Soddaroq va tezroq: butun c ni xeshlash shart emas"],
          ["KeyGen urug'i", "(ρ, σ) = G(d)", "(ρ, σ) = G(d ‖ k)", "Domen ajratish: turli parametr to'plamlari bir urug'dan bog'liq kalit olmaydi"],
        ]}
        note="Izoh ustuni qo'shimcha tushuntirish sifatida berildi."
      />
      <Callout variant="warning" title="Amaliy oqibat">
        Bu o'zgarishlar tufayli Kyber ning 3-bosqich varianti va ML-KEM o'zaro mos emas: bir xil kalitlar bilan ular boshqa umumiy kalit
        beradi. Shuning uchun amaliy protokollarda vaqtinchalik "Kyber" identifikatorlari standart ML-KEM identifikatorlariga almashtirildi
        (masalan, TLS 1.3 dagi gibrid X25519MLKEM768 guruhi — III bobda ko'riladi).
      </Callout>

      <KeyPoints
        items={[
          <>
            NIST tanlovi (2016–2025) bitta g'olib emas, balki <strong>portfel</strong> tanladi: 69 nomzoddan asosiy KEM —{" "}
            <strong>ML-KEM (FIPS 203)</strong>, zaxira — kodli <strong>HQC (FIPS 207)</strong>.
          </>,
          <>
            Finalist Rainbow (~53 soat noutbukda) va SIKE (~1 soat bitta yadroda) ning sindirilishi matematik xilma-xillik va konservativ tanlov
            zarurligini ko'rsatdi.
          </>,
          <>
            Xavfsizlik <strong>5 ta kategoriya</strong> orqali AES va SHA etalonlariga bog'lanadi; kvant narxi <strong>MAXDEPTH</strong> ga
            bog'liq: <M tex="G \approx 2^k/D" />, AES-128 uchun MAXDEPTH = 2⁶⁴ da ham ≥ 2⁹³ ventil.
          </>,
          <>
            KEM shakli tanlanishining uch sababi: shovqin tufayli aniq kommutativlik yo'q, KEM/DEM kompozitsiyasi IND-CCA2 ni saqlaydi, padding
            oracle zaifliklari yo'qoladi.
          </>,
          <>
            IND-CCA2 xavfsizlik <strong>yashirin rad etishli FO transformatsiyasi</strong> bilan ta'minlanadi: qayta shifrlash tekshiruvi,
            buzilgan shifrmatnga <M tex="\bar K = J(z \| c)" />, doimiy vaqtli taqqoslash.
          </>,
          <>
            NIST IR 8547: kvantga zaif algoritmlar <strong>2030</strong> dan eskirgan, <strong>2035</strong> dan taqiqlangan.
          </>,
        ]}
      />
      <Callout variant="thesis" title="Keyingi qadam">
        I bob yakunlandi: kvant xavfi, QKD cheklovlari va standart KEM tanlovi asoslandi. II bobda ML-KEM ning matematik asosi (LWE, Ring-LWE,
        Module-LWE) va algoritmning ichki tuzilishi batafsil ko'riladi.
      </Callout>
    </SectionPage>
  );
}
