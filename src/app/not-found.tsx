import Link from "next/link";
import { chapter1 } from "@/lib/content";
import { IconArrowRight, IconLock } from "@/components/ui/Icons";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col justify-center px-5 py-16 sm:px-8">
      <div className="font-mono text-sm text-[#7db8ff]">404</div>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">Bu sahifa topilmadi</h1>
      <p className="mt-3 leading-relaxed text-ink-2">
        Sahifa mavjud emas yoki hali tayyorlanmoqda. Hozircha saytda dissertatsiyaning <strong className="text-ink">I bobi</strong> to&apos;liq
        yoritilgan; II va III boblar tez orada qo&apos;shiladi.
      </p>
      <div className="mt-3 inline-flex items-center gap-2 text-sm text-ink-3">
        <IconLock size={14} /> II bob · III bob — tez orada
      </div>
      <div className="mt-8 grid gap-2">
        {chapter1.sections.map((s) => (
          <Link
            key={s.id}
            href={s.href}
            className="group flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink-2 transition-colors hover:border-s1/40 hover:text-ink"
          >
            <span className="w-6 font-mono text-ink-3">{s.num}</span>
            <span className="flex-1">{s.short}</span>
            <IconArrowRight size={14} className="text-ink-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
      <Link href="/" className="mt-6 text-sm text-[#8fc3ff] hover:underline">
        ← Bosh sahifaga qaytish
      </Link>
    </div>
  );
}
