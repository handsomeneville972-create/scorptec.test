import { Check } from 'lucide-react';
import type { TimelineStep } from '../lib/types';

export default function OrderTimeline({ steps }: { steps: TimelineStep[] }) {
  const currentIdx = steps.findIndex((s) => !s.done);

  return (
    <ol className="grid gap-0 sm:grid-cols-5 sm:gap-2">
      {steps.map((s, i) => {
        const current = i === currentIdx;
        return (
          <li key={s.key} className="relative flex gap-3 pb-5 last:pb-0 sm:flex-col sm:gap-2 sm:pb-0">
            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-[13px] top-7 h-[calc(100%-24px)] w-0.5 sm:hidden ${s.done ? 'bg-gold' : 'bg-line'}`}
              />
            )}
            <span
              className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-extrabold ${
                s.done
                  ? 'border-gold bg-gold text-black'
                  : current
                    ? 'border-gold bg-cream text-gold-dark'
                    : 'border-line bg-white text-faint'
              }`}
            >
              {s.done ? <Check size={14} strokeWidth={3} /> : i + 1}
            </span>
            <div className="min-w-0">
              <p className={`text-[13px] font-bold leading-tight ${s.done || current ? 'text-ink' : 'text-faint'}`}>{s.label}</p>
              {s.at && <p className="mt-0.5 font-mono text-[10.5px] text-dim tnum">{s.at}</p>}
              {s.note && <p className="mt-1 text-[11.5px] leading-snug text-dim">{s.note}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
