import type { ReactNode } from 'react';
import { Check, Minus, Plus, Star } from 'lucide-react';
import type { Listing, OrderStatus } from '../lib/types';

export function Stars({ rating, size = 12 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= Math.round(rating) ? 'fill-gold text-gold' : 'text-line'} />
      ))}
      <span className="ml-0.5 text-[11px] font-semibold text-dim tnum">{rating.toFixed(1)}</span>
    </span>
  );
}

export function Badges({ l }: { l: Pick<Listing, 'choice' | 'official' | 'founding'> }) {
  return (
    <span className="flex flex-wrap gap-1">
      {l.choice && (
        <span className="inline-flex items-center gap-0.5 bg-night px-1.5 py-0.5 text-[10px] font-bold italic leading-none text-gold-bright">
          <Check size={10} strokeWidth={3} /> CHICHO Choice
        </span>
      )}
      {l.official && <span className="bg-gold px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-black">Official</span>}
      {l.founding && (
        <span className="border border-gold/60 bg-cream px-1.5 py-0.5 text-[10px] font-bold leading-none text-gold-dark">Founding Seller</span>
      )}
    </span>
  );
}

export function QtyStepper({
  value,
  min = 1,
  max = 999,
  onChange,
  size = 'md',
  label = 'quantity',
}: {
  value: number;
  min?: number;
  max?: number;
  onChange: (v: number) => void;
  size?: 'sm' | 'md';
  label?: string;
}) {
  const pad = size === 'sm' ? 'px-2 py-1' : 'px-3 py-2';
  return (
    <span className="inline-flex items-center rounded-lg border border-line bg-white">
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className={`${pad} text-dim transition hover:text-gold-dark disabled:opacity-30`}
      >
        <Minus size={14} />
      </button>
      <span className="min-w-8 text-center text-[14px] font-bold tnum" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className={`${pad} text-dim transition hover:text-gold-dark disabled:opacity-30`}
      >
        <Plus size={14} />
      </button>
    </span>
  );
}

export function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
      <div className="skeleton aspect-square w-full" />
      <div className="space-y-2 p-2.5">
        <div className="skeleton h-3 w-2/3 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-4/5 rounded" />
        <div className="skeleton h-6 w-1/2 rounded" />
        <div className="skeleton h-3 w-3/4 rounded" />
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, text, children }: { icon?: ReactNode; title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg bg-white px-4 py-12 text-center shadow-sm">
      {icon && <div className="mb-3 text-faint">{icon}</div>}
      <p className="font-display text-2xl font-extrabold uppercase tracking-wide">{title}</p>
      {text && <p className="mt-1 max-w-md text-sm leading-relaxed text-dim">{text}</p>}
      {children && <div className="mt-4 flex flex-wrap items-center justify-center gap-2">{children}</div>}
    </div>
  );
}

export const STATUS_META: Record<OrderStatus, { label: string; cls: string }> = {
  to_pay: { label: 'To Pay', cls: 'border-gold/50 bg-cream text-gold-dark' },
  to_drop: { label: 'To Drop Off', cls: 'border-[#EFC98A] bg-[#FFF5E3] text-[#8A4B00]' },
  to_confirm: { label: 'To Confirm', cls: 'border-[#BFE6CF] bg-[#EAF7EF] text-leaf' },
  completed: { label: 'Completed', cls: 'border-night bg-night text-gold-bright' },
};

export function StatusChip({ status }: { status: OrderStatus }) {
  const meta = STATUS_META[status] ?? STATUS_META.to_pay;
  return (
    <span className={`inline-block rounded border px-1.5 py-0.5 text-[11px] font-bold leading-tight ${meta.cls}`}>{meta.label}</span>
  );
}

export function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return <span aria-hidden="true" className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />;
}

export function ErrorCard({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-lg border border-flash/30 bg-white px-4 py-6 text-center shadow-sm" role="alert">
      <p className="text-sm font-semibold text-ink">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-3 rounded-full bg-night px-5 py-2 text-[13px] font-extrabold text-gold-bright hover:bg-night2">
          Try again
        </button>
      )}
    </div>
  );
}
