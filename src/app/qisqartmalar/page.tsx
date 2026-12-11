import type { Metadata } from "next";
import Link from "next/link";
import { GlossaryList } from "@/components/GlossaryList";

export const metadata: Metadata = {
  title: "Qisqartmalar ro'yxati",
};

export default function GlossaryPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 pt-8 pb-24 sm:px-8 lg:pt-12">
      <nav aria-label="Yo'l" className="mb-6 flex items-center gap-1.5 text-xs text-ink-3">
        <Link href="/" className="hover:text-ink-2">
          Bosh sahifa
        </Link>
        <span>/</span>
        <span className="text-ink-2">Qisqartmalar</span>
      </nav>
      <h1 className="text-[2.1rem] leading-tight font-semibold tracking-tight text-ink">Qisqartmalar ro&apos;yxati</h1>
      <p className="mt-3 mb-8 text-ink-2">
        Dissertatsiyada ishlatilgan qisqartmalar va atamalar. Inglizcha to&apos;liq nomi va o&apos;zbekcha izohi berilgan.
      </p>
      <GlossaryList />
    </div>
  );
}
