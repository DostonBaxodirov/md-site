import type { Metadata } from "next";
import Link from "next/link";
import { SectionPage } from "@/components/layout/SectionPage";
import { Callout, KeyPoints } from "@/components/ui/Callout";
import { Cite, DataTable, H2, Pill } from "@/components/ui/Blocks";
import { Formula, M } from "@/components/ui/Math";
import { IconX } from "@/components/ui/Icons";
import { IsogenyWalkDemo, TorsionAttackDemo } from "@/components/ch2/s24/Isogeny";
import { MqDemo, SizeVsFateChart } from "@/components/ch2/s24/Mq";

export const metadata: Metadata = {
  title: "2.4. Izogeniyaga asoslangan va ko'p o'zgaruvchili algoritmlar: zaifliklar va saboqlar",
};

const toc = [
  { id: "izogeniya", title: "Izogeniyalar" },
  { id: "graf", title: "Izogeniya grafi" },
  { id: "sidh", title: "SIDH: qo'shimcha nuqtalar" },
  { id: "hujum", title: "Castryck–Decru hujumi" },
  { id: "csidh", title: "CSIDH va Kuperberg" },
  { id: "mq", title: "MQ sxemalar (2.17)" },
  { id: "mq-hujum", title: "Nega MQ KEMlar yiqildi" },
  { id: "qiyos", title: "2.4-jadval" },
  { id: "saboq", title: "Asosiy saboq" },
];

export default function Section24() {
  return (
    <SectionPage href="/bob-2/2-4" toc={toc} readMinutes={20} demos={4} formulas="(2.17)" refs={[48, 49, 50, 51, 52, 53]}>
      <p>
        NIST tanlovida panjarali va kodli sxemalardan tashqari yana ikki oila ishtirok etdi: <strong>izogeniyaga asoslangan</strong> (eng
        ixcham kalitlar) va <strong>ko'p o'zgaruvchili</strong> (MQ) sxemalar. Ikkalasining ham taqdiri achinarli bo'ldi: finalga chiqqan SIKE
        bir soatda, Rainbow esa oddiy noutbukda dam olish kunlari davomida (~53 soat) sindirildi. Bu bo'limda ular qanday ishlagani, qanday yiqilgani va bu voqealardan
        qanday saboq olish kerakligi ko'riladi.
      </p>

      <div className="my-6 grid gap-4 md:grid-cols-3">
        {[
          { n: "SIKE", f: "Izogeniyali KEM", y: "2022", how: "≈ 1 soat, bitta yadro", ref: 49 },
          { n: "CSIDH-512", f: "Izogeniyali kalit almashinuvi", y: "2020", how: "1-kategoriyaga javob bermaydi", ref: 51 },
          { n: "Rainbow", f: "MQ imzo sxemasi", y: "2022", how: "≈ 53 soat, noutbuk", ref: 53 },
        ].map((c) => (
          <div key={c.n} className="rounded-2xl border border-crit/30 bg-gradient-to-b from-crit/[0.08] to-surface p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-lg font-semibold text-ink">{c.n}</span>
              <Pill tone="crit">
                <IconX size={12} /> {c.y}
              </Pill>
            </div>
            <div className="text-xs text-ink-3">{c.f}</div>
            <div className="mt-3 text-sm text-ink-2">
              {c.how} <Cite n={c.ref} />
            </div>
          </div>
        ))}
      </div>

      {/* ───────────── Izogeniyalar ───────────── */}
      <H2 id="izogeniya" kicker="Asoslar">
        Izogeniyalar nima?
      </H2>
      <p>
        <strong>Izogeniya</strong> — elliptik egri chiziqlar orasidagi guruh gomomorfizmi bo'lgan ratsional akslantirish. U o'zining{" "}
        <strong>yadrosi</strong> (nolga o'tadigan nuqtalar qismguruhi) bilan to'liq aniqlanadi va Vélu formulalari bilan hisoblanadi. Masalan,
        darajasi 2 bo'lgan izogeniya yadrosi — tartibi 2 bo'lgan bitta nuqta.
      </p>
      <Callout variant="simple">
        Elliptik egri chiziqlarni shaharlar, izogeniyalarni ular orasidagi yo'llar deb tasavvur qiling. Har bir shahardan uchta yo'l chiqadi
        (2-darajali izogeniyalar). Alisa E₀ dan boshlab, faqat o'zi biladigan tartibda bir necha yo'ldan yurib E_A ga yetadi va faqat E_A ni e'lon
        qiladi. Boshqalar uchun E₀ dan E_A ga qaysi yo'l bilan borilganini topish qiyin.
      </Callout>

      {/* ───────────── Graf ───────────── */}
      <H2 id="graf" kicker="Ramanujan grafi">
        Supersingulyar izogeniya grafi
      </H2>
      <p>
        Supersingulyar egri chiziqlar va kichik darajali izogeniyalar <strong>Ramanujan grafini</strong> hosil qiladi — bu graf juda yaxshi
        "aralashadi": tasodifiy yo'l tez orada grafning istalgan tuguniga olib borishi mumkin. Ikki egri chiziq orasidagi izogeniya yo'lini topish
        klassik va kvant kompyuter uchun qiyin deb hisoblangan. Bu oila eng ixcham kalitlarni bergan: SIKEp434 da ek 330 B, c 346 B.
      </p>
      <IsogenyWalkDemo />
      <Callout variant="extra" title="Graf qanday hisoblandi">
        Demodagi graf haqiqiy: <M tex="p = 431" /> uchun <M tex="\mathbb{F}_{p^2}" /> ustidagi supersingulyar j-invariantlar j = 1728 dan boshlab
        2-darajali modul polinom <M tex="\Phi_2(j, j') = 0" /> ning barcha ildizlarini topish orqali olindi. Natijada 37 ta tugun chiqdi — bu
        nazariy baho <M tex="\lfloor p/12 \rfloor + 1" /> ga mos. Xuddi shu kichik misol izogeniya kriptografiyasi bo'yicha o'quv adabiyotlarida
        keng qo'llanadi.
      </Callout>

      {/* ───────────── SIDH ───────────── */}
      <H2 id="sidh" kicker="SIDH / SIKE">
        SIDH: umumiy kalit uchun qo'shimcha nuqtalar
      </H2>
      <p>
        SIDH da <Cite n={48} /> Alisa va Bob o'z izogeniyalarini (<M tex="\varphi_A" /> va <M tex="\varphi_B" />) yashirin saqlaydi. Lekin umumiy
        kalitni hisoblash uchun har biri raqib izogeniyasini <em>o'z</em> egri chizig'ida "takrorlay" olishi kerak. Shuning uchun ochiq kalitga
        raqibning buralish bazisi obrazlari ham qo'shiladi:
      </p>
      <Formula
        title="SIDH ochiq kaliti"
        tex={String.raw`pk_A = \big(E_A,\; \varphi_A(P_B),\; \varphi_A(Q_B)\big)`}
        symbols={[
          { s: "E_A", d: "Alisa yo'lining oxiri — yo'lning o'zi maxfiy" },
          { s: "P_B,\\ Q_B", d: "Bob izogeniyasi uchun ishlatiladigan buralish nuqtalari bazisi (ochiq)" },
          { s: "\\varphi_A(P_B),\\ \\varphi_A(Q_B)", d: "ularning Alisa izogeniyasi orqali obrazlari — qo'shimcha ma'lumot" },
        ]}
      >
        Aynan shu ikki nuqta o'n yildan ortiq (2011–2022) "zararsiz" hisoblangan, chunki ular yo'lning o'zini to'g'ridan-to'g'ri oshkor qilmaydi.
      </Formula>

      {/* ───────────── Hujum ───────────── */}
      <H2 id="hujum" kicker="2022-yil iyul">
        Castryck–Decru hujumi
      </H2>
      <p>
        2022-yilda Castryck va Decru <Cite n={49} /> aynan shu qo'shimcha nuqtalardan foydalanib, <strong>Kani teoremasi</strong> asosida 2
        o'lchovli Abel sirtlari orqali maxfiy izogeniyani <strong>bit-bitlab</strong> tiklash usulini ko'rsatdi. SIKEp434 bitta yadroda taxminan
        bir soatda sindirildi va SIKE 4-bosqichdan chiqarildi. Keyinchalik hujum Maino–Martindale va Robert tomonidan umumlashtirildi — boshlang'ich egri chiziq qanday
        tanlanishidan qat'i nazar SIDH polinom vaqtda sindiriladi.
      </p>
      <TorsionAttackDemo />
      <Callout variant="idea" title="Hujumning mohiyati bir jumlada">
        Qo'shimcha nuqtalar hujumchiga "yo'lning birinchi qadami to'g'rimi?" degan savolga javob beruvchi tekshiruv qurish imkonini berdi. Har bir
        qadamni alohida tekshirish mumkin bo'lsa, <M tex="2^{L}" /> ta yo'lni sinash o'rniga <M tex="\approx L" /> ta tekshiruv yetarli —
        eksponensial qidiruv chiziqliga aylanadi.
      </Callout>

      {/* ───────────── CSIDH ───────────── */}
      <H2 id="csidh" kicker="Kommutativ variant">
        CSIDH: hujumga chidamli, lekin kvantga zaif
      </H2>
      <p>
        CSIDH <Cite n={50} /> <M tex="\mathbb{F}_p" /> ustidagi supersingulyar egri chiziqlarda <strong>kommutativ</strong> ideallar sinfi
        guruhi ta'siridan foydalanadi. U buralish nuqtalarini uzatmaydi, shuning uchun Castryck–Decru hujumiga chidamli. Kommutativlik qulay —
        Diffie–Hellman kabi aniq ayniyat beradi (<M tex="a * (b * E) = b * (a * E)" />). Biroq aynan shu kommutativlik zaiflik manbai:
      </p>
      <ul>
        <li>
          muammo <strong>yashirin siljish</strong> masalasiga keladi — u dihedral (noabel) guruhdagi yashirin qismguruh muammosiga teng kuchli.
          Shor ishlaydigan Abel holatidan (1.1-bo'lim) farqli o'laroq, unga polinom kvant algoritm ma'lum emas;
        </li>
        <li>
          <strong>Kuperberg algoritmi</strong> uni subeksponensial kvant vaqtda yechadi — Shor kabi polinom emas, lekin eksponensialdan ancha tez.
        </li>
      </ul>
      <p>
        Peikert (2020) <Cite n={51} /> tahliliga ko'ra CSIDH-512 1-kategoriya talabiga javob bermaydi; xavfsiz parametrlar bir necha ming bitli{" "}
        <M tex="p" /> ni talab qiladi va algoritm juda sekinlashadi.
      </p>
      <div className="my-6 grid gap-3 md:grid-cols-3">
        {[
          { k: "Eksponensial", e: "2^{c\\lambda}", d: "ML-KEM, HQC, McEliece: klassik va kvant hujumlar ham eksponensial (kvant faqat konstantani kamaytiradi).", tone: "border-good/35 bg-good/[0.05]" },
          { k: "Subeksponensial", e: "2^{O(\\sqrt{\\lambda})}", d: "CSIDH ga Kuperberg kvant hujumi: parametrlarni bir necha barobar oshirish kerak — sxema amaliy bo'lmay qoladi.", tone: "border-warn/35 bg-warn/[0.05]" },
          { k: "Polinom", e: "\\lambda^{c}", d: "SIDH/SIKE ga Castryck–Decru (klassik!), RSA/ECC ga Shor (kvant): parametrlarni oshirish yordam bermaydi.", tone: "border-crit/35 bg-crit/[0.05]" },
        ].map((c) => (
          <div key={c.k} className={`rounded-2xl border p-4 ${c.tone}`}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-semibold text-ink">{c.k}</span>
              <M tex={c.e} />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">{c.d}</p>
          </div>
        ))}
      </div>
      <Callout variant="extra">
        Murakkablik sinflari bo'yicha bu kartalar dissertatsiyadagi xulosalarni umumlashtirish uchun qo'shildi; λ — xavfsizlik parametri (masalan,
        kalit uzunligi bitlarda).
      </Callout>

      {/* ───────────── MQ ───────────── */}
      <H2 id="mq" kicker="Formula (2.17)">
        Ko'p o'zgaruvchili (MQ) sxemalar
      </H2>
      <p>Xavfsizlik chekli maydonda kvadratik tenglamalar tizimini yechishning NP-to'liqligiga tayanadi <Cite n={52} />:</p>
      <Formula
        n="2.17"
        tex={String.raw`p^{(k)}(x_1, \dots, x_n) = \sum_{i \le j} \alpha^{(k)}_{ij}\, x_i x_j + \sum_{i} \beta^{(k)}_{i}\, x_i + \gamma^{(k)}, \qquad k = 1, \dots, m`}
        symbols={[
          { s: "x_1, \\dots, x_n", d: "noma'lumlar (chekli maydon elementlari)" },
          { s: "\\alpha_{ij},\\ \\beta_i,\\ \\gamma", d: "ochiq kalitdagi koeffitsiyentlar" },
          { s: "m", d: "tenglamalar (ko'phadlar) soni" },
        ]}
      >
        Ochiq kalit — m ta shunday ko'phad; shifrlash — ularni berilgan nuqtada hisoblash (oson), deshifrlash — tizimni yechish (tuzoqsiz qiyin).
      </Formula>
      <p>Ochiq kalit tuzoqli akslantirishlar kompozitsiyasi ko'rinishida quriladi:</p>
      <div className="not-prose my-6 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-line bg-surface p-5 font-mono text-sm">
        <span className="rounded-lg border border-line-2 bg-bg-2 px-3 py-2 text-ink">x</span>
        <span className="text-ink-3">→</span>
        <span className="rounded-lg border border-s7/40 bg-s7/10 px-3 py-2 text-ink">S · affin, maxfiy</span>
        <span className="text-ink-3">→</span>
        <span className="rounded-lg border border-s2/40 bg-s2/10 px-3 py-2 text-ink">F · markaziy, oson teskarilanadi</span>
        <span className="text-ink-3">→</span>
        <span className="rounded-lg border border-s7/40 bg-s7/10 px-3 py-2 text-ink">T · affin, maxfiy</span>
        <span className="text-ink-3">→</span>
        <span className="rounded-lg border border-line-2 bg-bg-2 px-3 py-2 text-ink">y</span>
        <div className="mt-2 w-full text-center font-sans text-xs text-ink-3">
          Ochiq kalit: faqat kompozitsiya <M tex="P = T \circ F \circ S" /> — m ta kvadratik ko'phad. Tuzoq: S, T va F ning tuzilishi.
        </div>
      </div>

      {/* ───────────── MQ hujum ───────────── */}
      <H2 id="mq-hujum" kicker="Algebraik hujumlar">
        Nega MQ asosidagi KEMlar yiqildi
      </H2>
      <p>
        Shifrlash va KEM uchun <M tex="P" /> <strong>inyektiv</strong> bo'lishi (<M tex="m \ge n" />) kerak, bu esa <M tex="F" /> ga qattiq
        cheklov qo'yib, <strong>past rangli tuzilmalar</strong> qoldiradi. Natijada C*, HFE va ularning variantlari chiziqlilashtirish, MinRank va
        Gröbner bazisi hujumlari bilan sindirilgan; Rainbow imzo sxemasi ham 2022-yilda noutbukda taxminan 53 soatda sindirildi <Cite n={53} />.
        Ochiq kalit <M tex="O(mn^2)" /> o'sadi va NIST 2-bosqichiga birorta ham MQ asosidagi KEM o'tmadi.
      </p>
      <MqDemo />
      <Callout variant="extra" title="Imzolar va KEMlar farqi">
        Imzo sxemalarida <M tex="P" /> inyektiv bo'lishi shart emas (bitta xabarga ko'p imzo mos kelishi mumkin), shuning uchun MQ imzolar
        (masalan, UOV) hanuz o'rganilmoqda. KEM uchun esa inyektivlik majburiy — va aynan shu talab tuzoqni ochib qo'yadi.
      </Callout>

      {/* ───────────── Qiyos ───────────── */}
      <H2 id="qiyos" kicker="Jadval">
        To'rt oilaning yakuniy qiyosi
      </H2>
      <DataTable
        caption="2.4-jadval. II bobda ko'rilgan KEM oilalarining yakuniy qiyosi"
        head={["Mezon", "Panjarali (ML-KEM)", "Kodli (HQC, McEliece)", "Izogeniyali (SIKE, CSIDH)", "Ko'p o'zgaruvchili"]}
        highlightCol={1}
        rows={[
          ["Kriptotahlil barqarorligi", "Yuqori", "Juda yuqori (45+ yil)", "SIKE sindirilgan; CSIDH subeksponensial kvant hujumga zaif", "KEM tuzoqlari sindirilgan"],
          ["Kalit va shifrmatn", "~1–1,6 KB", "2–14 KB (HQC); McEliece ek 0,26–1 MB", "Eng ixcham (64–596 B)", "O'nlab–yuzlab KB"],
          ["Tezlik", "Eng yuqori", "Yuqori / o'rtacha", "Juda past", "Shifrlash tez, KeyGen sekin"],
          ["NIST maqomi", "Asosiy standart", "HQC zaxira standart", "Standartlashtirilmadi", "Standartlashtirilmadi"],
        ]}
      />
      <SizeVsFateChart />

      {/* ───────────── Saboq ───────────── */}
      <H2 id="saboq" kicker="Xulosa">
        Asosiy saboq
      </H2>
      <Callout variant="thesis" title="Dissertatsiyadan">
        Kalitni kichraytirish uchun qo'shimcha algebraik ma'lumot (SIDH dagi buralish nuqtalari) yoki maxsus tuzoq tuzilmasi (HFE dagi past rang)
        kiritish kutilmagan polinom hujumlarga yo'l ochishi mumkin. Shu sababli amaliy tizimlarda konkret kriptotahlili puxta o'rganilgan ML-KEM,
        zaxira sifatida esa HQC yoki Classic McEliece tanlanishi kerak.
      </Callout>
      <p>
        Bu saboq III bobdagi eksperimental tahlil obyektlarini belgilaydi: <strong>ML-KEM, HQC, Classic McEliece</strong> va klassik + postkvant{" "}
        <strong>gibrid</strong> sxemalar. Gibrid yondashuv esa aynan "yangi algoritm kutilmaganda yiqilsa-chi?" degan savolga javob: X25519 +
        ML-KEM juftligi ikkalasidan biri xavfsiz bo'lsa ham xavfsiz qoladi (<Link href="/bob-1/1-3#gibrid">1.3-bo'lim</Link>).
      </p>

      <KeyPoints
        items={[
          <>
            Izogeniyali kriptografiya eng ixcham kalitlarni berdi (SIKEp434: ek 330 B, c 346 B), uning qiyinligi Ramanujan grafida yo'l topishga
            asoslangan.
          </>,
          <>
            SIDH ochiq kalitiga qo'shilgan <strong>buralish nuqtalari obrazlari</strong> Castryck–Decru hujumiga (Kani teoremasi, 2 o'lchovli Abel
            sirtlari) yo'l ochdi: SIKEp434 bitta yadroda ~1 soatda sindirildi.
          </>,
          <>
            <strong>CSIDH</strong> bu hujumga chidamli, lekin kommutativligi tufayli yashirin siljish masalasiga keladi va Kuperberg algoritmi bilan
            subeksponensial kvant vaqtda yechiladi; CSIDH-512 1-kategoriyaga javob bermaydi.
          </>,
          <>
            <strong>MQ sxemalarda</strong> KEM uchun zarur inyektivlik markaziy akslantirishda past rangli tuzilma qoldiradi: C*, HFE va Rainbow
            algebraik hujumlar bilan sindirildi, birorta MQ KEM NIST 2-bosqichiga o'tmadi.
          </>,
          <>
            <strong>Saboq:</strong> qo'shimcha algebraik ma'lumot yoki maxsus tuzoq tuzilmasi evaziga kalitni kichraytirish xavfli — amalda ML-KEM,
            zaxira sifatida HQC yoki Classic McEliece.
          </>,
        ]}
      />
    </SectionPage>
  );
}
