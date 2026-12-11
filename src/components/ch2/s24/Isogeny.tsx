"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DemoCard } from "@/components/ui/Blocks";
import { Button, Segmented, Slider, Toggle } from "@/components/ui/Controls";
import { IconPlay, IconReset, IconShuffle } from "@/components/ui/Icons";
import { useMeasure } from "@/components/charts/useMeasure";
import { ISO_ADJ, ISO_EDGES, ISO_LOOPS, ISO_NODES, ISO_P, isoLabel } from "@/lib/isogeny-graph";
import { mulberry32 } from "@/lib/math";
import { fmt } from "@/lib/format";

/** Boshlang'ich egri chiziq: j = 107 (uchta turli qo'shnisi bor “oddiy” tugun). */
const START = ISO_NODES.findIndex(([a, b]) => a === 107 && b === 0);

/** Orqaga qaytmaydigan tasodifiy yo'l (boshi berk bo'lsa — orqaga qaytadi). */
function randomWalk(L: number, seed: number): number[] {
  const rnd = mulberry32(seed);
  const path = [START];
  for (let i = 0; i < L; i++) {
    const cur = path[path.length - 1];
    const prev = path[path.length - 2];
    const opts = ISO_ADJ[cur].filter((v) => v !== prev);
    const pool = opts.length ? opts : ISO_ADJ[cur];
    path.push(pool[Math.floor(rnd() * pool.length)]);
  }
  return path;
}

/** Barcha orqaga qaytmaydigan yo'llar (DFS tartibida). */
function allWalks(L: number): number[][] {
  const out: number[][] = [];
  const rec = (path: number[]) => {
    if (path.length === L + 1) {
      out.push(path);
      return;
    }
    const cur = path[path.length - 1];
    const prev = path[path.length - 2];
    const opts = ISO_ADJ[cur].filter((v) => v !== prev);
    for (const v of opts.length ? opts : ISO_ADJ[cur]) rec([...path, v]);
  };
  rec([START]);
  return out;
}

/** L qadamdan keyin tasodifiy yo'l oxirining taqsimoti. */
function endpointDist(L: number): number[] {
  let states = new Map<string, number>(); // "prev,cur" → ehtimollik
  states.set(`-1,${START}`, 1);
  for (let i = 0; i < L; i++) {
    const next = new Map<string, number>();
    for (const [key, pr] of states) {
      const [prev, cur] = key.split(",").map(Number);
      const opts = ISO_ADJ[cur].filter((v) => v !== prev);
      const pool = opts.length ? opts : ISO_ADJ[cur];
      for (const v of pool) {
        const k = `${cur},${v}`;
        next.set(k, (next.get(k) ?? 0) + pr / pool.length);
      }
    }
    states = next;
  }
  const dist = new Array(ISO_NODES.length).fill(0);
  for (const [key, pr] of states) dist[Number(key.split(",")[1])] += pr;
  return dist;
}

/* ───────────────────────── Graf chizmasi ───────────────────────── */

function GraphView({
  path,
  showPath = true,
  dist,
  candidates = [],
  confirmed = [],
  probe,
}: {
  path: number[];
  showPath?: boolean;
  dist?: number[];
  candidates?: number[];
  confirmed?: number[];
  probe?: number;
}) {
  const [ref, width] = useMeasure<HTMLDivElement>(640);
  const W = Math.max(280, width - 24);
  const H = Math.round(W * 0.62);
  const pad = 22;
  const X = (x: number) => pad + x * (W - 2 * pad);
  const Y = (y: number) => pad + (1 - y) * (H - 2 * pad);
  const end = path[path.length - 1];
  const onPath = new Set<string>();
  for (let i = 0; i + 1 < path.length; i++) onPath.add([path[i], path[i + 1]].sort((a, b) => a - b).join("-"));
  const maxD = dist ? Math.max(...dist) : 1;

  return (
    <div ref={ref} className="rounded-xl border border-line bg-bg-2 p-3">
      <svg width={W} height={H} role="img" aria-label={`p = ${ISO_P} uchun supersingulyar 2-izogeniya grafi`}>
        {ISO_EDGES.map(([a, b]) => {
          const hot = showPath && onPath.has([a, b].sort((x, y) => x - y).join("-"));
          return (
            <line
              key={`${a}-${b}`}
              x1={X(ISO_NODES[a][2])}
              y1={Y(ISO_NODES[a][3])}
              x2={X(ISO_NODES[b][2])}
              y2={Y(ISO_NODES[b][3])}
              stroke={hot ? "var(--color-warn)" : "var(--color-axis)"}
              strokeWidth={hot ? 3 : 1.3}
            />
          );
        })}
        {ISO_LOOPS.map((i) => (
          <circle key={`l${i}`} cx={X(ISO_NODES[i][2]) + 8} cy={Y(ISO_NODES[i][3]) - 8} r={7} fill="none" stroke="var(--color-axis)" strokeWidth={1.2} />
        ))}
        {ISO_NODES.map((n, i) => {
          const isStart = i === START;
          const isEnd = i === end && path.length > 1;
          const isCand = candidates.includes(i);
          const isConf = confirmed.includes(i);
          const heat = dist ? dist[i] / maxD : 0;
          let fill = "var(--color-surface-3)";
          if (dist) fill = heat > 0 ? `rgba(152,135,239,${0.18 + 0.82 * heat})` : "var(--color-surface-3)";
          if (isConf) fill = "var(--color-good)";
          if (isCand) fill = "var(--color-warn)";
          if (isStart) fill = "var(--color-s1)";
          if (isEnd) fill = "var(--color-s2)";
          const r = isStart || isEnd ? 8 : dist ? 4 + 5 * heat : 5;
          return (
            <g key={i}>
              {probe === i && <circle cx={X(n[2])} cy={Y(n[3])} r={13} fill="none" stroke="var(--color-warn)" strokeWidth={2} />}
              <circle cx={X(n[2])} cy={Y(n[3])} r={r} fill={fill} stroke="var(--color-bg-2)" strokeWidth={1.5}>
                <title>j = {isoLabel(i)}</title>
              </circle>
              {(isStart || isEnd) && (
                <text x={X(n[2])} y={Y(n[3]) - 12} textAnchor="middle" className="fill-ink text-[11px] font-semibold">
                  {isStart ? "E₀" : "E_A"} · j = {isoLabel(i)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ───────────────────────── 1. Maxfiy yo'l ───────────────────────── */

export function IsogenyWalkDemo() {
  const [L, setL] = useState(5);
  const [seed, setSeed] = useState(4);
  const [hide, setHide] = useState(false);
  const [heat, setHeat] = useState(false);
  const path = useMemo(() => randomWalk(L, seed * 131 + L), [L, seed]);
  const dist = useMemo(() => endpointDist(L), [L]);
  const walks = useMemo(() => allWalks(L).length, [L]);
  const reached = dist.filter((d) => d > 1e-12).length;

  return (
    <DemoCard
      title={`Haqiqiy izogeniya grafi: p = ${ISO_P}`}
      badge="Haqiqiy matematika"
      subtitle={`F_(p²) ustidagi barcha ${ISO_NODES.length} ta supersingulyar egri chiziq (tugunlar — j-invariantlar) va ular orasidagi 2-darajali izogeniyalar (qirralar). Maxfiy kalit — E₀ dan boshlanadigan yo'l, ochiq kalit — faqat yo'l oxiri E_A.`}
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Slider label="Yo'l uzunligi (izogeniya darajasi 2ᴸ)" value={L} min={1} max={10} onChange={setL} format={(v) => `L = ${v}`} />
        <Button size="sm" onClick={() => setSeed((s) => s + 1)}>
          <IconShuffle size={14} /> Yangi maxfiy yo'l
        </Button>
      </div>
      <div className="my-3 flex flex-wrap gap-2">
        <Toggle checked={hide} onChange={setHide} label="Hujumchi ko'rinishi (yo'l yashirin)" />
        <Toggle checked={heat} onChange={setHeat} label="Yo'l oxiri taqsimoti" />
      </div>
      <GraphView path={path} showPath={!hide} dist={heat ? dist : undefined} />
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
          <div className="text-xs text-ink-3">Maxfiy yo'l</div>
          <div className="truncate font-mono text-xs text-ink">{hide ? "? → ? → … → E_A" : path.map(isoLabel).join(" → ")}</div>
        </div>
        <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
          <div className="text-xs text-ink-3">Mumkin bo'lgan yo'llar</div>
          <div className="tabular font-mono font-semibold text-ink">{fmt(walks)}</div>
          <div className="text-[0.7rem] text-ink-3">≈ 3·2^(L−1)</div>
        </div>
        <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
          <div className="text-xs text-ink-3">Yetib boriladigan tugunlar</div>
          <div className="tabular font-mono font-semibold text-ink">
            {reached} / {ISO_NODES.length}
          </div>
        </div>
        <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
          <div className="text-xs text-ink-3">Eng ehtimolli oxir</div>
          <div className="tabular font-mono font-semibold text-ink">{fmt(Math.max(...dist) * 100, 1)}%</div>
          <div className="text-[0.7rem] text-ink-3">tekis: {fmt(100 / ISO_NODES.length, 1)}%</div>
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink-2">
        "Yo'l oxiri taqsimoti"ni yoqib, L ni oshiring: bir necha qadamdan keyin yo'l oxiri grafning deyarli istalgan tugunida bo'lishi mumkin.
        Bu — <strong>Ramanujan grafi</strong>ning tez aralashish xossasi. Haqiqiy SIKEp434 da <M2>p = 2²¹⁶·3¹³⁷ − 1</M2>, graf ~2⁴³⁰ tugundan iborat,
        Alisa yo'li esa 216 qadam — yo'lni qidirib topish amalda imkonsiz.
      </p>
    </DemoCard>
  );
}

function M2({ children }: { children: string }) {
  return <span className="font-mono text-[0.9em] text-ink">{children}</span>;
}

/* ───────────────────────── 2. Castryck–Decru g'oyasi ───────────────────────── */

type Mode = "brute" | "oracle";

export function TorsionAttackDemo() {
  const [L, setL] = useState(8);
  const [seed, setSeed] = useState(9);
  const [mode, setMode] = useState<Mode>("oracle");
  const secret = useMemo(() => randomWalk(L, seed * 977 + L * 3), [L, seed]);
  const walks = useMemo(() => allWalks(L), [L]);
  // To'liq qidiruvda hujumchi faqat yo'l oxiri E_A ga tengligini tekshira oladi.
  const target = useMemo(() => walks.findIndex((w) => w[w.length - 1] === secret[secret.length - 1]), [walks, secret]);

  const [anim, setAnim] = useState<{ tests: number; recovered: number[]; candidates: number[]; probe?: number; done: boolean; tried?: number[] } | null>(null);
  const timer = useRef<number | null>(null);
  const stop = () => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);

  function reset() {
    stop();
    setAnim(null);
  }

  function run() {
    stop();
    if (mode === "brute") {
      const total = target + 1;
      const step = Math.max(1, Math.ceil(total / 90));
      let k = 0;
      setAnim({ tests: 0, recovered: [START], candidates: [], done: false });
      timer.current = window.setInterval(() => {
        k = Math.min(total, k + step);
        const w = walks[k - 1];
        const done = k >= total;
        setAnim({ tests: k, recovered: done ? walks[target] : [START], candidates: [], probe: w[w.length - 1], done, tried: w });
        if (done) stop();
      }, 30);
    } else {
      // Har qadamda qo'shnilar orakul bilan tekshiriladi (orakul — Kani teoremasiga asoslangan tekshiruvning simulyatsiyasi).
      let i = 1;
      let tests = 0;
      let phase: "show" | "pick" = "show";
      setAnim({ tests: 0, recovered: [START], candidates: [], done: false });
      timer.current = window.setInterval(() => {
        const rec = secret.slice(0, i);
        const cur = rec[rec.length - 1];
        const prev = rec[rec.length - 2];
        const opts = ISO_ADJ[cur].filter((v) => v !== prev);
        const cands = opts.length ? opts : ISO_ADJ[cur];
        if (phase === "show") {
          tests += Math.max(1, cands.length - 1);
          setAnim({ tests, recovered: rec, candidates: cands, done: false });
          phase = "pick";
        } else {
          i++;
          const done = i > L;
          setAnim({ tests, recovered: secret.slice(0, i), candidates: [], done });
          phase = "show";
          if (done) stop();
        }
      }, 520);
    }
  }

  const shownPath = anim ? (mode === "brute" && !anim.done ? (anim.tried ?? [START]) : anim.recovered) : [START];
  const endpointOnly = secret[secret.length - 1];

  return (
    <DemoCard
      title="Qo'shimcha nuqtalar nimani o'zgartirdi: yo'lni bosqichma-bosqich tiklash"
      subtitle="Hujumchi faqat E_A ni biladi. To'liq qidiruvda barcha yo'llar sinab chiqiladi. SIDH da esa ochiq kalitdagi buralish nuqtalari obrazlari har bir qadamni alohida tekshirishga imkon berdi — eksponensial qidiruv chiziqli tekshiruvlarga aylandi."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Segmented
          label="Hujum usuli"
          value={mode}
          onChange={(v) => {
            setMode(v);
            reset();
          }}
          options={[
            { value: "brute", label: "To'liq qidiruv" },
            { value: "oracle", label: "Qo'shimcha nuqtalar bilan" },
          ]}
        />
        <Slider
          label="Maxfiy yo'l uzunligi"
          value={L}
          min={3}
          max={10}
          onChange={(v) => {
            setL(v);
            reset();
          }}
          format={(v) => `L = ${v}`}
        />
      </div>
      <div className="my-3 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" onClick={run}>
          <IconPlay size={14} /> Hujumni boshlash
        </Button>
        <Button
          size="sm"
          onClick={() => {
            setSeed((s) => s + 1);
            reset();
          }}
        >
          <IconShuffle size={14} /> Yangi maxfiy yo'l
        </Button>
        <Button size="sm" variant="ghost" onClick={reset}>
          <IconReset size={14} />
        </Button>
      </div>
      <GraphView
        path={anim ? shownPath : [START]}
        candidates={anim?.candidates ?? []}
        confirmed={anim && mode === "oracle" ? anim.recovered.slice(1) : []}
        probe={anim?.probe ?? (anim ? undefined : endpointOnly)}
      />
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
          <div className="text-xs text-ink-3">Tekshiruvlar soni</div>
          <div className="tabular font-mono text-lg font-semibold text-ink">{anim ? fmt(anim.tests) : 0}</div>
        </div>
        <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
          <div className="text-xs text-ink-3">To'liq qidiruv (eng yomon)</div>
          <div className="tabular font-mono font-semibold text-ink">{fmt(walks.length)} yo'l</div>
        </div>
        <div className="rounded-lg border border-line bg-bg-2 px-3 py-2">
          <div className="text-xs text-ink-3">Bosqichma-bosqich (eng yomon)</div>
          <div className="tabular font-mono font-semibold text-ink">≈ {L + 1} tekshiruv</div>
        </div>
        <div className={`rounded-lg border px-3 py-2 ${anim?.done ? "border-crit/40 bg-crit/[0.07]" : "border-line bg-bg-2"}`}>
          <div className="text-xs text-ink-3">Holat</div>
          <div className="font-semibold text-ink">
            {anim?.done ? (mode === "brute" ? "E_A ga yo'l topildi" : "Maxfiy yo'l tiklandi") : anim ? "Qidirilmoqda…" : "Kutilmoqda"}
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-ink-3">
        Sxematik model: graf va yo'llar haqiqiy (p = {ISO_P}), lekin har bir qadamdagi "to'g'ri/noto'g'ri" javobi simulyatsiya qilingan. Haqiqiy
        hujumda bu javobni Kani teoremasi asosida 2 o'lchovli Abel sirtlari orqali hisoblanadigan tekshiruv beradi — qo'shimcha nuqtalar bo'lmasa,
        bunday tekshiruvni qurib bo'lmaydi.
      </p>
    </DemoCard>
  );
}
