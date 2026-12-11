"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { chapters } from "@/lib/content";
import { IconAtom, IconLock, IconMenu, IconX } from "@/components/ui/Icons";

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Boblar" className="flex flex-col gap-6 text-sm">
      <div className="flex flex-col gap-0.5">
        <NavLink href="/" active={pathname === "/"} onNavigate={onNavigate}>
          Bosh sahifa
        </NavLink>
        <NavLink href="/qisqartmalar" active={pathname === "/qisqartmalar"} onNavigate={onNavigate}>
          Qisqartmalar ro'yxati
        </NavLink>
      </div>
      {chapters.map((ch) => {
        const inChapter = pathname.startsWith(ch.href);
        return (
          <div key={ch.id}>
            <div className="mb-2 flex items-center gap-2 px-3">
              <span
                className={`flex h-6 min-w-6 items-center justify-center rounded-md px-1 font-mono text-[0.7rem] font-semibold ${
                  ch.available ? "bg-s1/15 text-[#8fc3ff]" : "bg-surface-3 text-ink-3"
                }`}
              >
                {ch.num}
              </span>
              {ch.available ? (
                <Link
                  href={ch.href}
                  onClick={onNavigate}
                  className={`text-[0.8rem] leading-snug font-semibold tracking-wide uppercase ${
                    pathname === ch.href ? "text-ink" : "text-ink-2 hover:text-ink"
                  }`}
                >
                  {ch.num} bob
                </Link>
              ) : (
                <span className="flex items-center gap-1.5 text-[0.8rem] font-semibold tracking-wide text-ink-3 uppercase">
                  {ch.num} bob <IconLock size={12} />
                  <span className="rounded-full bg-surface-3 px-1.5 py-px text-[0.6rem] tracking-normal normal-case">tez orada</span>
                </span>
              )}
            </div>
            <p className={`mb-2 px-3 text-xs leading-snug ${ch.available ? "text-ink-2" : "text-ink-3"}`}>{ch.title}</p>
            <ul className={`ml-3 flex flex-col gap-0.5 border-l ${inChapter ? "border-s1/40" : "border-line"}`}>
              {ch.sections.map((s) => {
                const active = pathname === s.href;
                if (!ch.available)
                  return (
                    <li key={s.id} className="flex gap-2 py-1.5 pr-2 pl-4 text-[0.82rem] leading-snug text-ink-3/80">
                      <span className="font-mono text-[0.72rem]">{s.num}</span>
                      <span>{s.short}</span>
                    </li>
                  );
                return (
                  <li key={s.id} className="relative">
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute top-0 bottom-0 -left-px w-0.5 rounded-full bg-s1"
                        transition={{ type: "spring", stiffness: 500, damping: 40 }}
                      />
                    )}
                    <Link
                      href={s.href}
                      onClick={onNavigate}
                      className={`flex gap-2 rounded-r-lg py-1.5 pr-2 pl-4 text-[0.85rem] leading-snug transition-colors ${
                        active ? "bg-s1/10 text-ink" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
                      }`}
                    >
                      <span className={`font-mono text-[0.75rem] ${active ? "text-[#8fc3ff]" : "text-ink-3"}`}>{s.num}</span>
                      <span>{s.short}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

function NavLink({ href, active, children, onNavigate }: { href: string; active: boolean; children: ReactNode; onNavigate?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={`rounded-lg px-3 py-1.5 transition-colors ${active ? "bg-surface-2 text-ink" : "text-ink-2 hover:bg-surface-2 hover:text-ink"}`}
    >
      {children}
    </Link>
  );
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-s1 to-s7 text-white shadow-[0_6px_20px_-6px_rgba(51,140,237,0.8)]">
        <IconAtom size={18} />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold text-ink">Postkvant KEM</span>
        <span className="block text-[0.7rem] text-ink-3">Magistrlik dissertatsiyasi</span>
      </span>
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen">
      {/* Mobil yuqori panel */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-bg/85 px-4 backdrop-blur-xl lg:hidden">
        <Brand />
        <button
          type="button"
          aria-label="Menyuni ochish"
          onClick={() => setOpen(true)}
          className="rounded-lg p-2 text-ink-2 hover:bg-surface-2 hover:text-ink"
        >
          <IconMenu size={22} />
        </button>
      </header>

      {/* Keng ekran yon paneli */}
      <aside className="scrollbar-thin fixed inset-y-0 left-0 z-30 hidden w-72 overflow-y-auto border-r border-line bg-bg-2/80 px-3 pt-5 pb-10 backdrop-blur-xl lg:block">
        <div className="mb-7 px-3">
          <Brand />
        </div>
        <SidebarNav />
      </aside>

      {/* Mobil menyu */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              className="scrollbar-thin fixed inset-y-0 left-0 z-50 w-[19rem] overflow-y-auto border-r border-line bg-bg-2 px-3 pt-4 pb-10 lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <div className="mb-6 flex items-center justify-between px-3">
                <Brand />
                <button
                  type="button"
                  aria-label="Menyuni yopish"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-2 text-ink-2 hover:bg-surface-2"
                >
                  <IconX size={20} />
                </button>
              </div>
              <SidebarNav onNavigate={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-72">{children}</div>
    </div>
  );
}
