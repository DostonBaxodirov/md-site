import { MapArrow, MapNode } from "@/components/ui/ConceptNodes";

export function ConceptMap2() {
  return (
    <div className="rounded-3xl border border-line bg-bg-2/60 p-4 sm:p-6">
      <div className="grid gap-3 md:grid-cols-2">
        <MapNode
          href="/bob-2/2-1"
          tag="2.1 · muammo"
          title="LWE → Ring-LWE → Module-LWE"
          text="Shovqinli chiziqli tenglamalar; Module-LWE — xavfsizlik, NTT tezligi va moslashuvchanlik muvozanati."
          tone="blue"
          delay={0}
        />
        <MapNode
          href="/bob-2/2-1"
          tag="2.1 · kriptotahlil"
          title="BKZ va Core-SVP"
          text="Amaliy xavfsizlik (2.5) bilan baholanadi; kvant elaklash eksponentani atigi ~9% ga kamaytiradi."
          tone="violet"
          delay={0.1}
        />
      </div>
      <MapArrow label="standartga aylantirish" delay={0.2} />
      <MapNode
        href="/bob-2/2-2"
        tag="2.2 · algoritm"
        title="ML-KEM (FIPS 203): K-PKE + FO"
        text="q = 3329 da 7 qatlamli NTT, CBD shovqini, siqish, kirish tekshiruvlari; ML-KEM-768: ek 1184 B, c 1088 B, DFR 2⁻¹⁶⁴."
        tone="aqua"
        delay={0.25}
      />
      <MapArrow label="boshqa matematikaga tayangan zaxira" delay={0.3} />
      <div className="grid gap-3 md:grid-cols-3">
        <MapNode href="/bob-2/2-3" tag="2.3 · Goppa" title="Classic McEliece" text="DFR = 0, 45+ yil; lekin ek 0,26–1 MB — statik tizimlar uchun." tone="warn" delay={0.35} />
        <MapNode href="/bob-2/2-3" tag="2.3 · QC-MDPC" title="BIKE" text="Ixcham, lekin DFR tajribada baholanadi — tanlanmadi." tone="crit" delay={0.4} />
        <MapNode href="/bob-2/2-3" tag="2.3 · QCSD + RMRS" title="HQC (FIPS 207)" text="Ochiq dekoder va analitik DFR — zaxira standart." tone="aqua" delay={0.45} />
      </div>
      <MapArrow label="sindirilgan oilalar saboqlari" delay={0.5} />
      <div className="grid gap-3 md:grid-cols-2">
        <MapNode
          href="/bob-2/2-4"
          tag="2.4 · izogeniya"
          title="SIKE sindirildi, CSIDH kvantga zaif"
          text="Qo'shimcha buralish nuqtalari → Castryck–Decru (~1 soat); kommutativlik → Kuperberg."
          tone="crit"
          delay={0.55}
        />
        <MapNode
          href="/bob-2/2-4"
          tag="2.4 · MQ"
          title="Ko'p o'zgaruvchili KEMlar yiqildi"
          text="Inyektivlik talabi past rangli tuzilma qoldiradi: C*, HFE, Rainbow."
          tone="crit"
          delay={0.6}
        />
      </div>
      <MapArrow label="III bob uchun tanlov" delay={0.65} />
      <MapNode
        href="/bob-2/xulosa"
        tag="xulosa"
        title="ML-KEM + HQC + Classic McEliece + gibrid sxemalar"
        text="Eksperimental tahlil obyektlari: unumdorlik, yon kanallar, TLS 1.3 va SSH."
        tone="blue"
        delay={0.7}
      />
    </div>
  );
}
