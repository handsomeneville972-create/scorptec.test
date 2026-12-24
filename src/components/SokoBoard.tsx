import { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, TrendingDown, TrendingUp, Wheat } from 'lucide-react';
import type { PricePoint, PriceReport } from '../lib/types';
import { kes, num, timeAgo } from '../lib/format';

const SYMBOLS: Record<string, string> = {
  broiler: 'BR-LIVE',
  kienyeji: 'KY-HEN',
  goat: 'GT-HED',
  eggs: 'EG-TRAY',
  duck: 'DK-LIVE',
  turkey: 'TK-DRES',
};

export function symbolFor(idOrSpecies: string) {
  const k = idOrSpecies.toLowerCase();
  if (SYMBOLS[k]) return SYMBOLS[k];
  return idOrSpecies.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) || 'SOKO';
}

export interface BoardItem {
  id: string;
  label: string;
  unit: string;
  price: number;
  prev: number;
  change: number;
  changePct: number;
  up: boolean;
  spark: number[];
  hi: number;
  lo: number;
}

export function boardFromPoints(points: PricePoint[]): BoardItem[] {
  const by = new Map<string, PricePoint[]>();
  points.forEach((p) => {
    const arr = by.get(p.series) ?? [];
    arr.push(p);
    by.set(p.series, arr);
  });
  return [...by.entries()].map(([id, arr]) => {
    const s = [...arr].sort((a, b) => a.dayIndex - b.dayIndex);
    const last = s[s.length - 1];
    const prev = s.length > 1 ? s[s.length - 2].price : last.price;
    const base7 = s[Math.max(0, s.length - 8)]?.price ?? s[0].price;
    const change = last.price - base7;
    return {
      id,
      label: last.label,
      unit: last.unit,
      price: last.price,
      prev,
      change,
      changePct: base7 ? (change / base7) * 100 : 0,
      up: change >= 0,
      spark: s.slice(-14).map((p) => p.price),
      hi: Math.max(...s.map((p) => p.price)),
      lo: Math.min(...s.map((p) => p.price)),
    };
  });
}

function Sparkline({ values, up }: { values: number[]; up: boolean }) {
  if (values.length < 2) return <span className="text-faint text-xs">—</span>;
  const w = 96, h = 28, pad = 3;
  const min = Math.min(...values), max = Math.max(...values), span = max - min || 1;
  const pts = values.map((v, i) => `${pad + (i / (values.length - 1)) * (w - pad * 2)},${h - pad - ((v - min) / span) * (h - pad * 2)}`).join(' ');
  const color = up ? '#3ECF8E' : '#F0564F';
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-7 w-24" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function TickerTape({ points, reports }: { points: PricePoint[]; reports: PriceReport[] }) {
  const board = useMemo(() => boardFromPoints(points), [points]);
  const tape = useMemo(() => {
    const fromPoints = board.map((b) => ({ key: b.id, sym: symbolFor(b.id), label: b.label, price: b.price, unit: b.unit, pct: b.changePct, up: b.up, where: 'Hub index' }));
    const seen = new Set(board.map((b) => b.label.toLowerCase()));
    const fromReports = reports.filter((r) => !seen.has(r.species.toLowerCase())).slice(0, 6).map((r) => ({ key: `r${r.id}`, sym: symbolFor(r.species), label: r.species, price: r.price, unit: r.unit, pct: 0, up: true, where: r.place }));
    return [...fromPoints, ...fromReports];
  }, [board, reports]);
  if (!tape.length) return null;
  const loop = [...tape, ...tape];
  return (
    <div className="relative overflow-hidden rounded-lg bg-night text-[#F3EAD2] shadow-sm ring-1 ring-white/10" aria-label="Soko price ticker">
      <span className="absolute inset-y-0 left-0 z-10 flex items-center gap-1.5 bg-gold px-2.5 text-[10px] font-extrabold uppercase tracking-wider text-black sm:px-3">
        <span className="live-dot h-1.5 w-1.5 rounded-full bg-black" /> Soko
      </span>
      <div className="ticker-track flex w-max items-center gap-8 py-2.5 pl-20 pr-6 hover:[animation-play-state:paused]">
        {loop.map((t, i) => (
          <span key={`${t.key}-${i}`} className="inline-flex shrink-0 items-center gap-2 font-mono text-xs">
            <span className="font-extrabold tracking-wide text-gold-bright">{t.sym}</span>
            <span className="tnum font-bold">{num(t.price)}</span>
            <span className="text-[#A79B7E]">/{t.unit}</span>
            {t.pct !== 0 ? (
              <span className={`inline-flex items-center gap-0.5 font-bold tnum ${t.up ? 'text-[#3ECF8E]' : 'text-[#F0564F]'}`}>
                {t.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{Math.abs(t.pct).toFixed(1)}%
              </span>
            ) : <span className="text-[#A79B7E]">{t.where}</span>}
            <span className="ml-4 h-3 w-px bg-white/15" />
          </span>
        ))}
      </div>
    </div>
  );
}

export default function SokoBoard({ points, reports, selected, onSelect }: {
  points: PricePoint[]; reports: PriceReport[]; selected: string; onSelect: (id: string) => void;
}) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const board = useMemo(() => boardFromPoints(points), [points]);
  const latestBySpecies = useMemo(() => {
    const m = new Map<string, PriceReport>();
    reports.forEach((r) => { if (!m.has(r.species.toLowerCase())) m.set(r.species.toLowerCase(), r); });
    return m;
  }, [reports]);
  const active = board.find((b) => b.id === selected) ?? board[0];
  const clock = now.toLocaleTimeString('en-KE', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const verdict = active ? (active.changePct >= 2 ? { label: 'Good day to sell', tone: 'text-[#3ECF8E]', icon: TrendingUp, text: `${active.label} is up ${active.changePct.toFixed(1)}% this week. If your birds are ready, the hub is paying well today.` }
    : active.changePct <= -2 ? { label: 'Slow day — hold if you can', tone: 'text-[#F0564F]', icon: TrendingDown, text: `${active.label} is down ${Math.abs(active.changePct).toFixed(1)}% this week. No rush unless feed is pressing.` }
    : { label: 'Steady — fair price', tone: 'text-gold-bright', icon: Wheat, text: `${active.label} is holding steady. A fair day to sell what is ready, no drama either way.` }) : null;
  const VerdictIcon = verdict?.icon ?? Wheat;

  return (
    <section className="overflow-hidden rounded-lg bg-night2 text-[#F3EAD2] shadow-sm ring-1 ring-white/10" aria-label="Soko market board">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-white/10 px-4 py-3">
        <h2 className="font-display text-[22px] font-extrabold uppercase leading-none tracking-wide">Soko Board <span className="text-gold-bright">· Leo</span></h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3ECF8E]/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#3ECF8E]"><span className="live-dot h-1.5 w-1.5 rounded-full bg-[#3ECF8E]" /> Market open</span>
        <span className="ml-auto font-mono text-xs font-bold tnum text-gold-bright">{clock} <span className="text-faint">EAT</span></span>
      </div>
      {board.length === 0 ? (
        <p className="px-4 py-6 text-sm text-[#CFC4A8]">No hub prices yet — post the first price below and the board will light up.</p>
      ) : (
        <div className="grid gap-px bg-white/10 sm:grid-cols-2">
          {board.map((b) => {
            const isActive = active?.id === b.id;
            const farmer = latestBySpecies.get(b.label.toLowerCase());
            const rangePos = b.hi > b.lo ? ((b.price - b.lo) / (b.hi - b.lo)) * 100 : 50;
            return (
              <button key={b.id} type="button" onClick={() => onSelect(b.id)} aria-pressed={isActive}
                className={`group p-4 text-left transition ${isActive ? 'bg-night ring-2 ring-inset ring-gold/70' : 'bg-night2 hover:bg-night'}`}>
                <span className="flex items-center gap-2">
                  <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-extrabold tracking-wider text-gold-bright">{symbolFor(b.id)}</span>
                  <span className="text-[13px] font-bold">{b.label}</span>
                  <span className={`ml-auto inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-bold tnum ${b.up ? 'bg-[#3ECF8E]/15 text-[#3ECF8E]' : 'bg-[#F0564F]/15 text-[#F0564F]'}`}>
                    {b.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{b.change >= 0 ? '+' : ''}{num(b.change)} · {b.changePct >= 0 ? '+' : ''}{b.changePct.toFixed(1)}%
                  </span>
                </span>
                <span className="mt-2 flex items-end justify-between gap-3">
                  <span>
                    <span className="block font-mono text-[26px] font-extrabold leading-none tnum">{kes(b.price)}</span>
                    <span className="mt-1 block text-[11px] text-[#A79B7E]">per {b.unit} · hub weighed price</span>
                  </span>
                  <Sparkline values={b.spark} up={b.up} />
                </span>
                <span className="mt-3 block">
                  <span className="relative block h-1.5 rounded-full bg-white/10">
                    <span className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#F0564F] via-gold to-[#3ECF8E]" style={{ width: `${Math.max(4, Math.min(100, rangePos))}%` }} />
                  </span>
                  <span className="mt-1 flex justify-between font-mono text-[10px] tnum text-[#A79B7E]"><span>Low {num(b.lo)}</span><span>High {num(b.hi)}</span></span>
                </span>
                {farmer && <span className="mt-2 block rounded-md bg-white/5 px-2 py-1.5 text-[11px] text-[#CFC4A8]">Farmers reporting <b className="text-gold-bright tnum">{kes(farmer.price)}</b>/{farmer.unit} · {farmer.place} · {timeAgo(farmer.createdAt)}</span>}
              </button>
            );
          })}
        </div>
      )}
      {verdict && active && (
        <div className="flex items-start gap-3 border-t border-white/10 bg-night px-4 py-3">
          <VerdictIcon size={20} className={`mt-0.5 shrink-0 ${verdict.tone}`} />
          <p className="text-[13px] leading-relaxed text-[#E8DFC6]"><b className={verdict.tone}>{verdict.label}:</b> {verdict.text} <span className="text-[#A79B7E]">Tap a card above to see its full chart.</span></p>
        </div>
      )}
    </section>
  );
}
