import type { Metadata } from "next";
import { SectionPage } from "@/components/layout/SectionPage";
import { Callout, KeyPoints } from "@/components/ui/Callout";
import { Cite, DataTable, H2, H3 } from "@/components/ui/Blocks";
import { Formula, M } from "@/components/ui/Math";
import { BB84Simulator } from "@/components/ch1/s13/BB84";
import { DetectionChart, KemSizeChart, KeyRateChart, PlobChart } from "@/components/ch1/s13/Charts";
import { DfrScale, HybridDemo, KemFlow, MlKemLive, TrustedNodes } from "@/components/ch1/s13/Kem";

export const metadata: Metadata = {
  title: "1.3. QKD va postkvant KEM algoritmlarining qiyosiy tavsifi",
};

const toc = [
  { id: "ikki-yol", title: "Ikki paradigma" },
  { id: "qkd", title: "QKD: fizika qonunlari" },
  { id: "bb84", title: "BB84 protokoli" },
  { id: "qber", title: "Tinglovchini aniqlash" },
  { id: "tezlik", title: "Kalit tezligi (1.4)" },
  { id: "toshiqlar", title: "QKD ning to'rtta to'sig'i" },
  { id: "kem", title: "Postkvant KEM" },
  { id: "jonli", title: "Jonli ML-KEM" },
  { id: "qiyos", title: "1.2-jadval: qiyosiy tavsif" },
  { id: "gibrid", title: "Gibrid yondashuv (1.7)" },
];

export default function Section13() {
  return (
    <SectionPage href="/bob-1/1-3" toc={toc} readMinutes={22} demos={9} formulas="(1.4)–(1.7)" refs={[8, 14, 15, 16, 17, 18, 19, 20, 21, 57]}>
      <p>
        1.2-bo'lim xulosasiga ko'ra, asimmetrik kalit almashinuvini shunchaki "kuchaytirish" mumkin emas — uni boshqa mexanizm bilan
        almashtirish kerak. Dissertatsiya kvant davrida kalit taqsimlash muammosini hal qilishning ikki paradigmasini qiyoslaydi{" "}
        <Cite n={[8, 18]} />.
      </p>

      <H2 id="ikki-yol" kicker="Umumiy ko'rinish">
        Ikki paradigma
      </H2>
      <div className="my-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-s7/35 bg-gradient-to-b from-s7/[0.1] to-surface p-5">
          <div className="font-mono text-xs font-semibold tracking-wider text-[#b9adff] uppercase">Fizik yondashuv</div>
          <div className="mt-1 text-lg font-semibold text-ink">Kvant kalit taqsimlash (QKD)</div>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            Xavfsizlik kvant mexanikasi qonunlariga tayanadi. Tinglash urinishi fizik holatni buzadi va aniqlanadi. Maxsus optik
            uskunalar talab qilinadi.
          </p>
        </div>
        <div className="rounded-2xl border border-s3/35 bg-gradient-to-b from-s3/[0.1] to-surface p-5">
          <div className="font-mono text-xs font-semibold tracking-wider text-[#3fd4b0] uppercase">Matematik yondashuv</div>
          <div className="mt-1 text-lg font-semibold text-ink">Postkvant KEM</div>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            Xavfsizlik klassik va kvant kompyuterlar uchun ham qiyin bo'lgan matematik muammolarga (panjaralar, kodlar) tayanadi. Oddiy
            dastur sifatida istalgan tarmoqda ishlaydi.
          </p>
        </div>
      </div>

      <H2 id="qkd" kicker="Fizik yondashuv">
        QKD: fizika qonunlari himoyasida
      </H2>
      <p>
        QKD xavfsizligi <strong>klonlash mumkin emasligi teoremasiga</strong> asoslanadi <Cite n={16} />: noma'lum noortogonal kvant
        holatlarini buzmasdan nusxalab bo'lmaydi. Demak, tinglovchi fotonni "nusxalab olib", aslini o'zgarishsiz uzata olmaydi — har qanday
        o'lchash holatni o'zgartiradi va bu iz qoldiradi.
      </p>
      <p>
        Eng ko'p tarqalgan protokol — <strong>BB84</strong> (Bennett va Brassard, 1984) <Cite n={15} />; uning chigallikka asoslangan
        muqobili — <strong>E91</strong> (Ekert, 1991) <Cite n={17} />. BB84 da bitlar ikki noortogonal bazisda kodlanadi:
      </p>
      <div className="my-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="text-sm font-semibold text-ink">
            To'g'ri burchakli bazis <span className="font-mono text-[#8fc3ff]">+</span>
          </div>
          <div className="mt-2 font-mono text-sm text-ink-2">0 → ↔ (0°) &nbsp;&nbsp; 1 → ↕ (90°)</div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="text-sm font-semibold text-ink">
            Diagonal bazis <span className="font-mono text-[#8fc3ff]">×</span>
          </div>
          <div className="mt-2 font-mono text-sm text-ink-2">0 → ⤢ (45°) &nbsp;&nbsp; 1 → ⤡ (135°)</div>
        </div>
      </div>
      <p>
        Asosiy hodisa: fotonni <strong>to'g'ri bazisda</strong> o'lchasangiz, bitni aniq olasiz; <strong>noto'g'ri bazisda</strong>{" "}
        o'lchasangiz, natija 50/50 tasodifiy bo'ladi va foton holati o'lchangan bazisga "o'tib qoladi".
      </p>

      <H2 id="bb84" kicker="Interaktiv">
        BB84 protokoli qadamlari
      </H2>
      <ol>
        <li>Alisa tasodifiy bitlar va tasodifiy bazislar tanlab, fotonlarni yuboradi.</li>
        <li>Bob har bir fotonni o'zi tasodifiy tanlagan bazisda o'lchaydi.</li>
        <li>
          <strong>Elash (sifting):</strong> tomonlar ochiq kanalda faqat bazislarni solishtiradi va mos kelmaganlarini tashlaydi (o'rtacha
          yarmi qoladi).
        </li>
        <li>
          <strong>QBER bahosi:</strong> elangan bitlarning bir qismi ochiq solishtirilib, xatolik darajasi o'lchanadi.
        </li>
        <li>
          <strong>Xato tuzatish va maxfiylikni kuchaytirish:</strong> qolgan xatolar tuzatiladi, tinglovchiga sizgan ma'lumot xeshlash bilan
          "siqib" yo'qotiladi.
        </li>
      </ol>
      <BB84Simulator />

      <H2 id="qber" kicker="Xavfsizlik">
        Tinglovchini aniqlash: 25% va (3/4)ᵏ
      </H2>
      <p>
        Dissertatsiyaga ko'ra, <strong>"ushlab qolib qayta yuborish"</strong> hujumi 25% QBER hosil qiladi. Nima uchun aynan 25%? Eva har
        bir fotonda bazisni yarim ehtimollik bilan noto'g'ri tanlaydi. Noto'g'ri tanlaganda u fotonni boshqa bazisda qayta yuboradi va Bob
        (Alisaning bazisida o'lchab) yarim ehtimollik bilan noto'g'ri bit oladi:
      </p>
      <Formula
        title="Ushlab qolib qayta yuborish hujumida QBER"
        tex={String.raw`\text{QBER} = \underbrace{\tfrac12}_{\text{Eva bazisda adashadi}} \cdot \underbrace{\tfrac12}_{\text{Bob noto'g'ri bit oladi}} = \tfrac14 = 25\%`}
      >
        Demak, har bir tekshiruv biti Evani 1/4 ehtimollik bilan fosh qiladi, va <M tex="k" /> ta tekshiruv bitida u sezilmay qolish
        ehtimolligi <M tex="(3/4)^k" /> ga teng. Masalan, <M tex="k = 20" /> da bu atigi 0,3%.
      </Formula>
      <DetectionChart />

      <H2 id="tezlik" kicker="Formula (1.4)">
        Asimptotik kalit tezligi
      </H2>
      <p>Xato tuzatish va maxfiylikni kuchaytirishdan keyin bir elangan bitga to'g'ri keladigan asimptotik kalit tezligi <Cite n={18} />:</p>
      <Formula
        n="1.4"
        tex={String.raw`R = q\left[\,1 - f_{EC}\, h_2\!\left(e_{\text{bit}}\right) - h_2\!\left(e_{\text{ph}}\right)\right], \qquad h_2(x) = -x\log_2 x - (1-x)\log_2(1-x)`}
        symbols={[
          { s: "R", d: "maxfiy kalit tezligi, bit / elangan bit" },
          { s: "q", d: "bazislarni moslash koeffitsiyenti" },
          { s: "f_{EC}", d: "xato tuzatish samaradorligi (≈ 1,1–1,2; ideal = 1)" },
          { s: "e_{\\text{bit}}", d: "bit xatoligi darajasi (QBER)" },
          { s: "e_{\\text{ph}}", d: "faza xatoligi — Evaga sizgan ma'lumot bahosi" },
          { s: "h_2", d: "ikkilik entropiya funksiyasi" },
        ]}
      >
        <M tex="f_{EC}\,h_2(e_{\text{bit}})" /> — xatolarni tuzatish uchun ochiq kanalda "sarflangan" bitlar,{" "}
        <M tex="h_2(e_{\text{ph}})" /> — maxfiylikni kuchaytirishda tashlanadigan bitlar. Ideal holatda <M tex="R > 0" /> sharti{" "}
        <strong>QBER &lt; ~11%</strong> chegarasini beradi.
      </Formula>
      <KeyRateChart />

      <H2 id="toshiqlar" kicker="Cheklovlar">
        QKD ning global joriy etilishiga to'rtta to'siq
      </H2>
      <p>Dissertatsiya QKD ning keng tarmoqlarda qo'llanishiga to'sqinlik qiluvchi to'rtta asosiy omilni ajratadi <Cite n={[18, 19, 21]} />.</p>

      <H3>1. Masofa: signal eksponensial so'nadi</H3>
      <p>Optik tolada foton yo'qolishi masofa bilan eksponensial o'sadi va takrorlagichsiz kanal sig'imi PLOB chegarasi bilan cheklangan <Cite n={19} />:</p>
      <Formula
        n="1.5"
        tex={String.raw`C(\eta) = -\log_2(1-\eta) \approx 1{,}44\,\eta, \qquad \eta = 10^{-\alpha L/10}`}
        symbols={[
          { s: "C", d: "kanal sig'imi, bit / kanaldan bir marta foydalanish" },
          { s: "\\eta", d: "kanalning uzatish koeffitsiyenti" },
          { s: "\\alpha", d: "tolaning so'nish koeffitsiyenti (≈ 0,2 dB/km)" },
          { s: "L", d: "masofa, km" },
        ]}
      >
        Kichik <M tex="\eta" /> da <M tex="-\log_2(1-\eta) \approx \eta/\ln 2 \approx 1{,}44\,\eta" />. Natijada tijoriy nuqtadan-nuqtaga
        tizimlar <strong>80–150 km</strong> bilan cheklanadi. TF-QKD (twin-field) tajribalarda bu masofani bir necha yuz km ga oshiradi{" "}
        <Cite n={20} />, chunki uning tezligi <M tex="\eta" /> ga emas, <M tex="\sqrt\eta" /> ga proporsional.
      </Formula>
      <PlobChart />

      <H3>2. Ishonchli tugunlar</H3>
      <p>
        Uzoq masofada zanjir bo'ylab "ishonchli tugunlar" kerak bo'ladi va ularda kalit <strong>ochiq ko'rinishda</strong> bo'ladi. Tugunni
        egallagan hujumchi kalitni to'g'ridan-to'g'ri o'qiydi — ya'ni uchdan-uchgacha (end-to-end) himoya yo'qoladi.
      </p>
      <TrustedNodes />

      <H3>3. Autentifikatsiya baribir kerak</H3>
      <p>
        QKD faqat kalit taqsimlaydi. Klassik kanaldagi xabarlarni (bazislar, tekshiruv bitlari) autentifikatsiya qilish uchun{" "}
        <strong>oldindan taqsimlangan kalit yoki postkvant imzo</strong> baribir kerak. Aks holda "o'rtadagi odam" hujumi mumkin.
      </p>

      <H3>4. Apparat hujumlari va narx</H3>
      <p>
        Nazariy isbot ideal qurilmalar uchun. Real detektorlarga qarshi apparat hujumlari ma'lum: <strong>detektorni ko'r qilish</strong>{" "}
        (kuchli yorug'lik bilan detektorni boshqarish) va <strong>"Troya oti"</strong> (uskunaga yorug'lik yuborib, aks signaldan sozlamani
        bilish). Bunga juda yuqori xarajat qo'shiladi. Yevropa xavfsizlik agentliklari (BSI, ANSSI va boshq.) ham QKD ni hozircha asosiy
        yechim sifatida tavsiya etmaydi <Cite n={21} />.
      </p>

      <H2 id="kem" kicker="Matematik yondashuv">
        Postkvant KEM
      </H2>
      <p>
        <strong>KEM</strong> (Key Encapsulation Mechanism — kalitni inkapsulyatsiyalash mexanizmi) uchta algoritmdan iborat:{" "}
        <M tex="\text{KEM} = (\text{KeyGen}, \text{Encaps}, \text{Decaps})" />. Qabul qiluvchi <M tex="(ek, dk)" /> juftini yaratadi va{" "}
        <M tex="ek" /> ni yuboradi; jo'natuvchi <M tex="\text{Encaps}(ek)" /> bilan umumiy kalit <M tex="K" /> va shifrmatn <M tex="c" /> ni
        hosil qilib, <M tex="c" /> ni qaytaradi; qabul qiluvchi <M tex="K = \text{Decaps}(dk, c)" /> ni tiklaydi.
      </p>
      <KemFlow />
      <p>KEM ning to'g'rilik sharti:</p>
      <Formula
        n="1.6"
        tex={String.raw`\Pr\left[\,\text{Decaps}(dk, c) = K\,\right] \geq 1 - \delta`}
        symbols={[
          { s: "\\delta", d: "deshifrlash xatoligi ehtimolligi (DFR)" },
          { s: "(K, c)", d: "Encaps(ek) natijasi" },
        ]}
      >
        Classic McEliece da <M tex="\delta = 0" /> (har doim to'g'ri), ML-KEM da <M tex="\delta < 2^{-138}" /> <Cite n={14} />. Panjarali
        sxemalarda xatolik shovqin tufayli yuzaga keladi — bu 1.4-bo'limda "nima uchun KEM" savolida yana ko'riladi.
      </Formula>
      <DfrScale />

      <H2 id="jonli" kicker="Jonli demo">
        ML-KEM ni o'zingiz ishlatib ko'ring
      </H2>
      <p>
        Quyida haqiqiy ML-KEM algoritmi ishlaydi: kalitlar, shifrmatn va umumiy kalit standartdagi o'lchamlarda. Shifrmatndagi bitta bitni
        o'zgartirib, nima bo'lishini kuzating — bu IND-CCA2 himoyasining amaldagi ko'rinishi.
      </p>
      <MlKemLive />

      <H2 id="qiyos" kicker="Umumlashtirish">
        1.2-jadval: QKD va postkvant KEM qiyosi
      </H2>
      <DataTable
        caption="1.2-jadval. QKD va postkvant KEM yondashuvlarining qiyosiy tavsifi"
        head={["Mezon", "QKD (BB84, TF-QKD)", "Panjarali KEM (ML-KEM)", "Kodli KEM (HQC, McEliece)"]}
        highlightCol={2}
        rows={[
          ["Xavfsizlik asosi", "Fizik qonunlar; axborot-nazariy", "Module-LWE; hisoblash murakkabligi", "Sindromni dekodlash; hisoblash murakkabligi"],
          ["Muhit", "Maxsus optik kanal (OSI 1-qatlam)", "Istalgan IP tarmoq (TLS, SSH, 5G)", "Istalgan IP tarmoq"],
          ["Masofa", "80–150 km, undan uzoqqa ishonchli tugunlar", "Cheklanmagan, uchdan-uchgacha", "Cheklanmagan, uchdan-uchgacha"],
          ["Autentifikatsiya", "Tashqi mexanizm kerak", "PKI va ML-DSA bilan mos", "PKI bilan mos"],
          ["Kalit va shifrmatn o'lchami", "Kalit oqimi ~kbit/s–Mbit/s", "ek 800–1568 B, c 768–1568 B", "HQC: 2,2–7,2 KB ek; McEliece: 261 KB–1,3 MB ek"],
          ["Asosiy zaiflik va narx", "Optik yon kanallar; juda yuqori xarajat", "Vaqt va quvvat yon kanallari; arzon", "Vaqt va kesh yon kanallari; arzon"],
        ]}
      />
      <KemSizeChart />

      <H2 id="gibrid" kicker="Formula (1.7)">
        Gibrid yondashuv
      </H2>
      <p>O'ta muhim magistral kanallarda bir nechta mustaqil kalitni (masalan, klassik ECDH, postkvant KEM va QKD) birlashtirish mumkin:</p>
      <Formula
        n="1.7"
        tex={String.raw`K = \mathrm{KDF}\left(K_1 \,\|\, K_2 \,\|\, \ldots \,\|\, c_1 \,\|\, c_2 \,\|\, \text{kontekst}\right)`}
        symbols={[
          { s: "K_i", d: "mustaqil mexanizmlardan olingan kalitlar" },
          { s: "c_i", d: "ularning shifrmatnlari (ochiq ulushlari)" },
          { s: "\\|", d: "baytlarni ketma-ket ulash (konkatenatsiya)" },
          { s: "\\mathrm{KDF}", d: "kalit hosil qilish funksiyasi (masalan, HKDF yoki SHA-3)" },
        ]}
      >
        KDF <strong>dual-PRF</strong> (yoki tasodifiy orakul) xossasiga ega bo'lsa va shifrmatnlar ham kirishga qo'shilsa,{" "}
        <strong>komponentlardan kamida bittasi buzilmagan holda yakuniy kalit xavfsiz qoladi</strong> <Cite n={57} />.
      </Formula>
      <HybridDemo />
      <Callout variant="idea" title="Dissertatsiya xulosasi">
        QKD faqat magistral kanallarda gibrid qatlam sifatida qo'llanishi mumkin. Global internet va mobil tizimlar uchun asosiy yechim —
        <strong> postkvant KEM</strong>, chunki u mavjud infratuzilmada <strong>dasturiy yangilanish bilan</strong> joriy etiladi.
      </Callout>

      <KeyPoints
        items={[
          <>
            QKD (BB84, E91) klonlash mumkin emasligi teoremasiga tayanadi: ushlab qolib qayta yuborish hujumi <strong>25% QBER</strong> hosil
            qiladi va k ta tekshiruv bitida <strong>(3/4)ᵏ</strong> ehtimollik bilan sezilmaydi.
          </>,
          <>
            (1.4) formulaga ko'ra maxfiy kalit faqat <strong>QBER &lt; ~11%</strong> da olinadi; PLOB chegarasi (1.5) tufayli tijoriy QKD{" "}
            <strong>80–150 km</strong> bilan cheklangan.
          </>,
          <>
            QKD ning to'rtta to'sig'i: masofa, ishonchli tugunlar, tashqi autentifikatsiya zarurati va apparat hujumlari bilan birga yuqori
            narx.
          </>,
          <>
            Postkvant KEM — (KeyGen, Encaps, Decaps) uchligi; to'g'rilik sharti (1.6): ML-KEM da <strong>δ &lt; 2⁻¹³⁸</strong>, Classic
            McEliece da <strong>δ = 0</strong>.
          </>,
          <>
            Gibrid kombinator (1.7) kamida bitta komponent butun qolsa xavfsiz; global tarmoqlar uchun asosiy yechim — dasturiy joriy
            etiladigan postkvant KEM.
          </>,
        ]}
      />
    </SectionPage>
  );
}
