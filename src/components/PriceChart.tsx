import { useMemo, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { PricePoint } from '../lib/types';
import { num } from '../lib/format';

const SERIES_ORDER = ['broiler', 'kienyeji', 'goat', 'eggs'];

const W = 960;
const H = 400;
const PAD = { top: 18, right: 68, bottom: 34, left: 12 };
const VOL_H = 44;
const PLOT_BOTTOM = H - PAD.bottom - VOL_H - 10;
const VOL_TOP = PLOT_BOTTOM + 10;
const VOL_BOTTOM = H - PAD.bottom;
const UP = '#3ECF8E';
const DOWN = '#F0564F';
const LINE_UP = '#E3C565';
const LINE_DOWN = '#F0564F';
const GRID = 'rgba(255,255,255,0.07)';
const AXIS = '#8d8471';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDay = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

function niceStep(range: number, target = 5) {
  const raw = range / target;
  const mag = Math.pow(10, Math.floor(Math.log10(raw || 1)));
  const n = raw / mag;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * mag;
}

export default function PriceChart({ points, series: controlledSeries, onSeriesChange }: { points: PricePoint[]; series?: string; onSeriesChange?: (id: string) => void }) {
  const seriesList = useMemo(() => {
    const seen = new Map<string, { id: string; label: string; unit: string }>();
    points.forEach((p) => {
      if (!seen.has(p.series)) seen.set(p.series, { id: p.series, label: p.label, unit: p.unit });
    });
    return [...seen.values()].sort((a, b) => SERIES_ORDER.indexOf(a.id) - SERIES_ORDER.indexOf(b.id));
  }, [points]);

  const lastPrices = useMemo(() => {
    const m = new Map<string, number>();
    seriesList.forEach((s) => {
      const own = points.filter((p) => p.series === s.id);
      if (own.length) m.set(s.id, own[own.length - 1].price);
    });
    return m;
  }, [points, seriesList]);

  const [internalSeries, setInternalSeries] = useState('broiler');
  const series = controlledSeries ?? internalSeries;
  const setSeries = (id: string) => {
    if (onSeriesChange) onSeriesChange(id);
    else setInternalSeries(id);
  };
  const [days, setDays] = useState(30);
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const active = seriesList.find((s) => s.id === series) ?? seriesList[0];
  const all = useMemo(
    () => points.filter((p) => p.series === active?.id).sort((a, b) => a.dayIndex - b.dayIndex),
    [points, active?.id],
  );

  if (!active || all.length === 0) return null;

  const data = all.slice(Math.max(0, all.length - days));
  const vals = data.map((d) => d.price);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const span = rawMax - rawMin || Math.max(rawMax * 0.05, 1);
  const step = niceStep(span * 1.2);
  const dMin = Math.floor((rawMin - span * 0.1) / step) * step;
  const dMax = Math.ceil((rawMax + span * 0.1) / step) * step || dMin + step;

  const plotW = W - PAD.left - PAD.right;
  const x = (i: number) => PAD.left + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
  const y = (v: number) => PLOT_BOTTOM - ((v - dMin) / (dMax - dMin)) * (PLOT_BOTTOM - PAD.top);

  const line = data.map((d, i) => `${x(i).toFixed(1)},${y(d.price).toFixed(1)}`).join(' ');
  const area = `M ${x(0).toFixed(1)} ${PLOT_BOTTOM} L ${data.map((d, i) => `${x(i).toFixed(1)} ${y(d.price).toFixed(1)}`).join(' L ')} L ${x(data.length - 1).toFixed(1)} ${PLOT_BOTTOM} Z`;

  const deltas = data.map((d, i) => (i === 0 ? 0 : d.price - data[i - 1].price));
  const maxDelta = Math.max(...deltas.map(Math.abs), 1);
  const volY = (d: number) => VOL_BOTTOM - (Math.abs(d) / maxDelta) * (VOL_BOTTOM - VOL_TOP);
  const barW = Math.max(2, Math.min(14, plotW / data.length - 1));

  const ticks: number[] = [];
  for (let v = dMin; v <= dMax + step / 2; v += step) ticks.push(Number(v.toFixed(6)));

  const xTickCount = Math.min(6, data.length);
  const xTicks = Array.from({ length: xTickCount }, (_, k) =>
    Math.round((k * (data.length - 1)) / Math.max(1, xTickCount - 1)),
  ).filter((v, i, a) => a.indexOf(v) === i);

  const first = data[0];
  const current = data[data.length - 1];
  const change = current.price - first.price;
  const changePct = (change / first.price) * 100;
  const up = change >= 0;
  const lineColor = up ? LINE_UP : LINE_DOWN;
  const changeColor = up ? UP : DOWN;
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  const hi = Math.max(...vals);
  const lo = Math.min(...vals);

  const hoverPt = hover !== null ? data[hover] : null;
  const hoverPrev = hover !== null && hover > 0 ? data[hover - 1] : null;
  const hoverDelta = hoverPt && hoverPrev ? hoverPt.price - hoverPrev.price : null;
  const hoverDeltaPct = hoverPt && hoverPrev ? ((hoverPt.price - hoverPrev.price) / hoverPrev.price) * 100 : null;

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((px - PAD.left) / plotW) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-display text-[22px] font-extrabold uppercase leading-none tracking-wide">Hub price index</h2>
        <span className="rounded bg-night px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-gold-bright">
          {active.unit}
        </span>
        <div className="ml-auto flex flex-wrap gap-1.5">
          {seriesList.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSeries(s.id);
                setDays(30);
                setHover(null);
              }}
              aria-pressed={series === s.id}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                series === s.id ? 'bg-night text-gold-bright' : 'bg-bone text-dim hover:text-gold-dark'
              }`}
            >
              {s.label}
              {lastPrices.has(s.id) && (
                <span className="ml-1.5 font-mono text-[10px] opacity-80 tnum">{num(lastPrices.get(s.id)!)}</span>
              )}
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
          <p
            className="mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-xs font-bold tnum"
            style={{ color: changeColor, background: `${changeColor}14` }}
          >
            {up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {num(Math.abs(change))} ({Math.abs(changePct).toFixed(2)}%) over {days}d
          </p>
        </div>
        <div className="flex gap-1.5" aria-label="Chart range">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setDays(d);
                setHover(null);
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

      <div className="relative mt-3">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full rounded-lg bg-night2 ring-1 ring-white/10"
          role="img"
          aria-label={`${active.label} hub price over ${days} days, currently ${current.price} shillings per ${active.unit}`}
          onMouseMove={onMove}
          onMouseLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id="hubArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.28" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth="1" />
              <text x={W - PAD.right + 8} y={y(t) + 3.5} fontSize="10.5" fill={AXIS} fontFamily="JetBrains Mono, monospace" textAnchor="start">
                {num(t)}
              </text>
            </g>
          ))}

          {xTicks.map((i) => (
            <g key={i}>
              <line x1={x(i)} x2={x(i)} y1={PAD.top} y2={VOL_BOTTOM} stroke={GRID} strokeWidth="1" />
              <text x={x(i)} y={H - 12} fontSize="10.5" fill={AXIS} fontFamily="JetBrains Mono, monospace" textAnchor="middle">
                {fmtDay(data[i].recordedOn)}
              </text>
            </g>
          ))}

          <line x1={PAD.left} x2={W - PAD.right} y1={VOL_TOP} y2={VOL_TOP} stroke={GRID} strokeWidth="1" strokeDasharray="2 4" />
          <text x={PAD.left + 4} y={VOL_TOP - 4} fontSize="9.5" fill={AXIS} fontFamily="JetBrains Mono, monospace" letterSpacing="1">
            VOL
          </text>

          {data.map((d, i) => (
            <rect
              key={d.id}
              x={x(i) - barW / 2}
              y={volY(deltas[i])}
              width={barW}
              height={Math.max(1, VOL_BOTTOM - volY(deltas[i]))}
              fill={deltas[i] >= 0 ? UP : DOWN}
              opacity={deltas[i] === 0 ? 0.15 : 0.55}
              rx={1}
            />
          ))}

          <path d={area} fill="url(#hubArea)" />
          <polyline points={line} fill="none" stroke={lineColor} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

          <line x1={PAD.left} x2={W - PAD.right} y1={y(current.price)} y2={y(current.price)} stroke={lineColor} strokeWidth="1" strokeDasharray="4 4" opacity="0.7" />
          <g>
            <rect x={W - PAD.right + 4} y={y(current.price) - 9} width={PAD.right - 12} height={18} rx={4} fill={lineColor} />
            <text x={W - PAD.right + 12} y={y(current.price) + 3.5} fontSize="11" fontWeight="700" fill="#0A0A0A" fontFamily="JetBrains Mono, monospace">
              {num(current.price)}
            </text>
          </g>

          {hoverPt && (
            <g pointerEvents="none">
              <line x1={x(hover!)} x2={x(hover!)} y1={PAD.top} y2={VOL_BOTTOM} stroke="#E3C565" strokeWidth="1" opacity="0.6" />
              <circle cx={x(hover!)} cy={y(hoverPt.price)} r="4.5" fill="#0A0A0A" stroke="#E3C565" strokeWidth="2" />
            </g>
          )}
        </svg>

        {hoverPt && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-white/10 bg-night px-3 py-2 shadow-xl"
            style={{
              left: `${(x(hover!) / W) * 100}%`,
              top: `${(y(hoverPt.price) / H) * 100}%`,
            }}
          >
            <p className="font-mono text-[10px] uppercase tracking-wider text-faint">{hoverPt.recordedOn} · day {hoverPt.dayIndex}</p>
            <p className="font-mono text-sm font-bold tnum" style={{ color: lineColor }}>
              {num(hoverPt.price)} <span className="text-[10px] font-medium text-faint">/ {active.unit}</span>
            </p>
            {hoverDelta !== null && hoverDeltaPct !== null && (
              <p className="font-mono text-[11px] font-bold tnum" style={{ color: hoverDelta >= 0 ? UP : DOWN }}>
                {hoverDelta >= 0 ? '+' : ''}
                {num(hoverDelta)} ({hoverDeltaPct >= 0 ? '+' : ''}
                {hoverDeltaPct.toFixed(2)}%)
              </p>
            )}
          </div>
        )}
      </div>

      <label className="mt-2 block">
        <span className="text-xs font-semibold text-dim">
          Inspect day {data[hover ?? data.length - 1].dayIndex} · {data[hover ?? data.length - 1].recordedOn}
        </span>
        <input
          type="range"
          min={0}
          max={data.length - 1}
          value={hover ?? data.length - 1}
          onChange={(e) => setHover(Number(e.target.value))}
          className="mt-1 w-full"
          aria-label="Inspect day on the chart"
        />
      </label>

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3 text-center sm:grid-cols-5">
        {[
          [`${days}D open`, num(first.price)],
          [`${days}D high`, num(hi)],
          [`${days}D low`, num(lo)],
          [`${days}D avg`, num(avg)],
          ['Net change', `${change >= 0 ? '+' : ''}${num(change)} (${changePct >= 0 ? '+' : ''}${changePct.toFixed(2)}%)`],
        ].map(([label, value], i) => (
          <div key={label} className={i === 4 ? 'col-span-2 sm:col-span-1' : ''}>
            <p className="font-display text-xl font-extrabold leading-none tnum">{value}</p>
            <p className="mt-0.5 text-[11px] text-dim">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
