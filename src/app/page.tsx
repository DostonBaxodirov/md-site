import Link from "next/link";
import { chapters, thesis } from "@/lib/content";
import { HeroVisual } from "@/components/home/HeroVisual";
import { Reveal } from "@/components/ui/Reveal";
import { IconArrowRight, IconBook, IconLock, IconSpark } from "@/components/ui/Icons";

const stats = [
  { v: "20 mln → <1 mln", l: "RSA-2048 ni sindirish uchun fizik kubitlar bahosi", s: "2019 → 2025-yil" },
  { v: "2030 / 2035", l: "Kvantga zaif algoritmlar eskirgan / taqiqlangan", s: "NIST IR 8547" },
  { v: "FIPS 203", l: "ML-KEM — asosiy postkvant KEM standarti", s: "2024-yil 13-avgust" },
  { v: "60%+", l: "Cloudflare'da postkvant kalit almashinuvini qo'llovchi mijozlar", s: "2026-yil boshi" },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-5 pt-10 pb-24 sm:px-8 lg:pt-16">
      {/* Hero */}
      <section className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-s1/30 bg-s1/10 px-3 py-1 text-xs font-medium text-[#8fc3ff]">
            <IconBook size={14} /> Magistrlik dissertatsiyasi · interaktiv talqin
          </span>
          <h1 className="mt-5 text-[2.2rem] leading-[1.1] font-semibold tracking-tight text-ink sm:text-5xl">
            <span className="text-gradient">Postkvant kalit taqsimlash</span> algoritmlarining samaradorligi va xavfsizligini tadqiq etish
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-2">
            Kvant kompyuter bugungi internet shifrlashini qanday xavf ostiga qo'yadi va unga qarshi qanday himoya qurilmoqda? Dissertatsiya
            boblari bu yerda bo'limma-bo'lim — animatsiyalar, grafiklar, ishlaydigan misollar va brauzerda haqiqiy ML-KEM bilan
            tushuntiriladi.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/bob-1"
              className="inline-flex items-center gap-2 rounded-xl bg-s1 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(51,140,237,0.9)] transition-transform hover:-translate-y-0.5"
            >
              I bobdan boshlash <IconArrowRight size={16} />
            </Link>
            <Link
              href="/bob-1/1-1"
              className="inline-flex items-center gap-2 rounded-xl border border-line-2 bg-surface px-5 py-3 text-sm font-medium text-ink hover:bg-surface-2"
            >
              1.1-bo'limga o'tish
            </Link>
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <HeroVisual />
        </Reveal>
      </section>

      {/* Raqamlar */}
      <section className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.v} delay={i * 0.07}>
            <div className="h-full rounded-2xl border border-line bg-surface/80 p-5">
              <div className="text-2xl font-semibold tracking-tight text-ink">{s.v}</div>
              <div className="mt-2 text-sm leading-snug text-ink-2">{s.l}</div>
              <div className="mt-2 text-xs text-ink-3">{s.s}</div>
            </div>
          </Reveal>
        ))}
      </section>

      {/* Annotatsiya */}
      <Reveal>
        <section className="mt-16 rounded-3xl border border-line bg-surface/70 p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-ink">Annotatsiya</h2>
          <p className="mt-4 text-[1.02rem] leading-relaxed text-ink-2">
            Dissertatsiyada klassik asimmetrik kriptotizimlarning kvant algoritmlariga nisbatan zaifligi, kvant kalit taqsimlash va postkvant
            kalitni inkapsulyatsiyalash mexanizmlarining (KEM) qiyosiy tavsifi, NIST standartlashtirish jarayoni, panjaralarga va kodlarga
            asoslangan KEM algoritmlarining (ML-KEM, HQC, BIKE, Classic McEliece) matematik asoslari tahlil qilingan. Algoritmlarning
            unumdorligi, yon kanal hujumlariga chidamliligi va TLS 1.3 hamda SSH protokollaridagi samaradorligini eksperimental baholash
            metodikasi ishlab chiqilgan, milliy axborot tizimlari uchun gibrid kalit almashinuviga o'tish bo'yicha tavsiyalar berilgan.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {thesis.keywords.map((k) => (
              <span key={k} className="rounded-full border border-line-2 bg-surface-2 px-3 py-1 text-xs text-ink-2">
                {k}
              </span>
            ))}
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            <details className="group rounded-xl border border-line bg-bg-2/60 px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium text-ink-2 group-open:text-ink">Аннотация (русский)</summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">
                В диссертации проанализированы уязвимость классических асимметричных криптосистем к квантовым алгоритмам, сравнительная
                характеристика квантового распределения ключей и постквантовых механизмов инкапсуляции ключей (KEM), процесс стандартизации
                NIST, математические основы решёточных и кодовых KEM (ML-KEM, HQC, BIKE, Classic McEliece). Разработана методика
                экспериментальной оценки производительности алгоритмов, их стойкости к атакам по побочным каналам и эффективности в
                протоколах TLS 1.3 и SSH; даны рекомендации по переходу национальных информационных систем на гибридный обмен ключами.
              </p>
            </details>
            <details className="group rounded-xl border border-line bg-bg-2/60 px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium text-ink-2 group-open:text-ink">Abstract (English)</summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">
                The dissertation analyses the vulnerability of classical public-key cryptosystems to quantum algorithms, compares quantum key
                distribution with post-quantum key encapsulation mechanisms (KEMs), reviews the NIST standardization process and the
                mathematical foundations of lattice-based and code-based KEMs (ML-KEM, HQC, BIKE, Classic McEliece). A methodology is
                developed for the experimental evaluation of their performance, side-channel resistance and efficiency in TLS 1.3 and SSH,
                and recommendations are given for migrating national information systems to hybrid key exchange.
              </p>
            </details>
          </div>
        </section>
      </Reveal>

      {/* Boblar */}
      <section className="mt-16">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Dissertatsiya tuzilishi</h2>
        <p className="mt-2 text-ink-2">Kirish, uch bob, xulosa, 69 nomdagi adabiyotlar va ilovalar. Hozircha I bob to'liq ochilgan.</p>
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {chapters.map((ch, i) => (
            <Reveal key={ch.id} delay={i * 0.08} className="h-full">
              <div
                className={`relative flex h-full flex-col overflow-hidden rounded-3xl border p-6 ${
                  ch.available ? "border-s1/35 bg-gradient-to-b from-s1/[0.12] to-surface" : "border-line bg-surface/60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-4xl font-semibold ${ch.available ? "text-gradient" : "text-ink-3"}`}>{ch.num}</span>
                  {ch.available ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-good/40 bg-good/10 px-2.5 py-1 text-xs font-medium text-[#53c556]">
                      <IconSpark size={12} /> Tayyor
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-line-2 bg-surface-2 px-2.5 py-1 text-xs text-ink-3">
                      <IconLock size={12} /> Tez orada
                    </span>
                  )}
                </div>
                <h3 className={`mt-4 text-lg leading-snug font-semibold ${ch.available ? "text-ink" : "text-ink-2"}`}>{ch.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{ch.summary}</p>
                <ul className="mt-5 flex flex-col gap-1.5 text-sm">
                  {ch.sections
                    .filter((s) => s.num !== "✓")
                    .map((s) => (
                      <li key={s.id} className="flex gap-2">
                        <span className={`font-mono text-xs leading-6 ${ch.available ? "text-[#8fc3ff]" : "text-ink-3"}`}>{s.num}</span>
                        {ch.available ? (
                          <Link href={s.href} className="leading-6 text-ink-2 hover:text-ink">
                            {s.short}
                          </Link>
                        ) : (
                          <span className="leading-6 text-ink-3">{s.short}</span>
                        )}
                      </li>
                    ))}
                </ul>
                {ch.available && (
                  <Link href={ch.href} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#8fc3ff] hover:text-white">
                    Bobni ochish <IconArrowRight size={15} />
                  </Link>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Qanday o'qish */}
      <Reveal>
        <section className="mt-16 rounded-3xl border border-line bg-surface/60 p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-ink">Sayt qanday tuzilgan</h2>
          <div className="mt-5 grid gap-5 text-sm leading-relaxed text-ink-2 md:grid-cols-3">
            <div>
              <div className="mb-1 font-semibold text-ink">Har bir bo'lim — alohida sahifa</div>
              Dissertatsiyadagi matn kengaytirib tushuntirilgan, har bir formula belgilari izohlangan, jadval va rasmlar asl ma'lumotlar bilan
              qayta chizilgan.
            </div>
            <div>
              <div className="mb-1 font-semibold text-ink">Interaktiv demolar</div>
              Slayderlarni suring, tugmalarni bosing: Diffie-Hellman, RSA, Shor va Grover algoritmlari, BB84 protokoli va haqiqiy ML-KEM-768
              to'g'ridan-to'g'ri brauzeringizda ishlaydi.
            </div>
            <div>
              <div className="mb-1 font-semibold text-ink">Manbalar saqlangan</div>
              Matndagi [n] havolalari dissertatsiyaning adabiyotlar ro'yxatiga olib boradi. Dissertatsiyadan tashqari qo'shimcha izohlar
              alohida belgilangan.
            </div>
          </div>
        </section>
      </Reveal>
    </main>
  );
}
