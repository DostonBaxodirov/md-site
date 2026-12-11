import { MapArrow, MapNode } from "@/components/ui/ConceptNodes";

export function ConceptMap() {
  return (
    <div className="rounded-3xl border border-line bg-bg-2/60 p-4 sm:p-6">
      <div className="grid gap-3 md:grid-cols-3">
        <MapNode
          href="/bob-1/1-1"
          tag="1.1 · muammo"
          title="RSA · Diffie-Hellman · ECC"
          text="IFP, DLP va ECDLP ga tayanadi — klassik kompyuter uchun qiyin."
          tone="blue"
          delay={0}
        />
        <MapNode
          href="/bob-1/1-1"
          tag="1.1 · umumiy ildiz"
          title="Yashirin qismguruh muammosi (HSP)"
          text="Uchala muammo Abel guruhlarida davr topishga keltiriladi."
          tone="violet"
          delay={0.1}
        />
        <MapNode
          href="/bob-1/1-1"
          tag="1.1 · bugungi xavf"
          title="HNDL hujumi"
          text="Trafik bugun yozib olinadi, kvant kompyuter paydo bo'lgach ochiladi."
          tone="warn"
          delay={0.2}
        />
      </div>
      <MapArrow label="kvant algoritmlar" delay={0.3} />
      <div className="grid gap-3 md:grid-cols-2">
        <MapNode
          href="/bob-1/1-2"
          tag="1.2 · Shor"
          title="Polinom vaqtda sindiradi"
          text="RSA, DH, ECC butunlay yiqiladi: P-256 ga ~2330, RSA-2048 ga ~4098 mantiqiy kubit."
          tone="crit"
          delay={0.35}
        />
        <MapNode
          href="/bob-1/1-2"
          tag="1.2 · Grover"
          title="Faqat kvadratik tezlanish"
          text="AES va SHA uchun kalitni uzaytirish yetarli; AES-256 uzoq muddatli himoya beradi."
          tone="warn"
          delay={0.45}
        />
      </div>
      <MapArrow label="kalit taqsimlashning yangi yo'li kerak" delay={0.5} />
      <div className="grid gap-3 md:grid-cols-2">
        <MapNode
          href="/bob-1/1-3"
          tag="1.3 · fizika"
          title="QKD (BB84, TF-QKD)"
          text="Axborot-nazariy xavfsizlik, lekin masofa, ishonchli tugunlar va narx bilan cheklangan."
          tone="violet"
          delay={0.55}
        />
        <MapNode
          href="/bob-1/1-3"
          tag="1.3 · matematika"
          title="Postkvant KEM"
          text="Istalgan IP tarmoqda dasturiy yangilanish bilan ishlaydi — global yechim."
          tone="aqua"
          delay={0.65}
        />
      </div>
      <MapArrow label="standartlashtirish" delay={0.7} />
      <MapNode
        href="/bob-1/1-4"
        tag="1.4 · NIST PQC"
        title="ML-KEM (FIPS 203) asosiy, HQC (FIPS 207) zaxira"
        text="IND-CCA2 xavfsizlik Fujisaki–Okamoto transformatsiyasi bilan; o'tish muddatlari 2030 / 2035."
        tone="blue"
        delay={0.75}
      />
    </div>
  );
}
