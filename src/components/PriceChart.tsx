import { useMemo, useState } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import type { PricePoint } from '../lib/types';
import { num } from '../lib/format';

const SERIES_ORDER = ['broiler', 'kienyeji', 'goat', 'eggs'];

export default function PriceChart({ points }: { points: PricePoint[] }) {
  const seriesList = useMemo(() => {
    const seen = new Map<string, { id: string; label: string; unit: string }>();
    points.forEach((p) => {
      if (!seen.has(p.series)) seen.set(p.series, { id: p.series, label: p.label, unit: p.unit });
    });
    return [...seen.values()].sort((a, b) => SERIES_ORDER.indexOf(a.id) - SERIES_ORDER.indexOf(b.id));
  }, [points]);

  const [series, setSeries] = useState('broiler');
  const [days, setDays] = useState(30);
  const [hi, setHi] = useState(29);

  const active = seriesList.find((s) => s.id === series) ?? seriesList[0];
  const all = useMemo(
    () => points.filter((p) => p.series === active?.id).sort((a, b) => a.dayIndex - b.dayIndex),
    [points, active?.id],
  );

  if (!active || all.length === 0) return null;

  const data = all.slice(Math.max(0, all.length - days));
  const idx = Math.min(hi, Math.max(0, data.length - 1));
  const vals = data.map((d) => d.price);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const pad = (max - min) * 0.25 || 1;
  const x = (i: number) => (data.length === 1 ? 360 : 10 + (i / (data.length - 1)) * 700);
  const y = (v: number) => 206 - ((v - min + pad) / (max - min + pad * 2)) * 176;
  const line = data.map((d, i) => `${x(i).toFixed(1)},${y(d.price).toFixed(1)}`).join(' ');
  const area = `M ${x(0).toFixed(1)} 206 L ${data.map((d, i) => `${x(i).toFixed(1)} ${y(d.price).toFixed(1)}`).join(' L ')} L ${x(data.length - 1).toFixed(1)} 206 Z`;
  const current = data[idx];
  const change = ((current.price - data[0].price) / data[0].price) * 100;
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-display text-[22px] font-extrabold uppercase leading-none tracking-wide">Hub price index</h2>
        <div className="ml-auto flex flex-wrap gap-1.5">
          {seriesList.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSeries(s.id);
                setHi(29);
              }}
              aria-pressed={series === s.id}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                series === s.id ? 'bg-night text-gold-bright' : 'bg-bone text-dim hover:text-gold-dark'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-display text-[58px] font-extrabold leading-none text-gold-dark tnum">{num(current.price)}</p>
          <p className="mt-1.5 text-xs text-dim">
            {active.unit} · day {current.dayIndex} of {all.length} · recorded {current.recordedOn}
          </p>
          <p className={`mt-1 inline-flex items-center gap-1 font-mono text-xs font-bold tnum ${change < 0 ? 'text-leaf' : 'text-gold-dark'}`}>
            {change < 0 ? <TrendingDown size={14} /> : <TrendingUp size={14} />}
            {Math.abs(change).toFixed(1)}% over {days} days
          </p>
        </div>
        <div className="flex gap-1.5" aria-label="Chart range">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setDays(d);
                setHi(d - 1);
              }}
              aria-pressed={days === d}
              className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-bold transition ${
                days === d ? 'bg-night text-white' : 'bg-bone text-dim hover:text-gold-dark'
              }`}
            >
              {d}D
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox="0 0 720 230"
        className="mt-3 w-full rounded-lg bg-[#FFFDF8] ring-1 ring-line"
        role="img"
        aria-label={`${active.label} price over ${days} days, currently ${current.price} shillings per ${active.unit}`}
      >
        <defs>
          <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C9A227" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#C9A227" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[30, 90, 150, 206].map((gy) => (
          <line key={gy} x1="10" x2="710" y1={gy} y2={gy} stroke="#EFE6D2" strokeDasharray="3 5" />
        ))}
        <path d={area} fill="url(#goldFill)" />
        <polyline points={line} fill="none" stroke="#9A7200" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        <line x1={x(idx)} x2={x(idx)} y1="14" y2="212" stroke="#14120E" strokeOpacity="0.25" />
        <circle cx={x(idx)} cy={y(current.price)} r="6" fill="#fff" stroke="#9A7200" strokeWidth="3" />
        {data.map((d, i) => (
          <circle
            key={d.id}
            cx={x(i)}
            cy={y(d.price)}
            r="14"
            fill="transparent"
            className="cursor-pointer"
            onClick={() => setHi(i)}
            onMouseEnter={() => setHi(i)}
          />
        ))}
      </svg>

      <label className="mt-2 block">
        <span className="text-xs font-semibold text-dim">
          Inspect day {current.dayIndex} · {current.recordedOn}
        </span>
        <input
          type="range"
          min={0}
          max={data.length - 1}
          value={idx}
          onChange={(e) => setHi(Number(e.target.value))}
          className="mt-1 w-full"
          aria-label="Inspect day on the chart"
        />
      </label>

      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
        {[
          ['30-day low', num(min)],
          ['30-day average', num(avg)],
          ['30-day high', num(max)],
        ].map(([label, value]) => (
          <div key={label}>
            <p className="font-display text-2xl font-extrabold leading-none tnum">{value}</p>
            <p className="mt-0.5 text-[11px] text-dim">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
