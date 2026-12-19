import { ShoppingCart, Truck, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Listing } from '../lib/types';
import { isKgUnit, num, soldLabel } from '../lib/format';
import { useShop } from '../context/ShopContext';
import { Badges, Stars } from './ui';

export default function ProductCard({ l, compact = false }: { l: Listing; compact?: boolean }) {
  const navigate = useNavigate();
  const { addToCart } = useShop();
  const open = () => navigate(`/product/${l.id}`);

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-black/[0.05] transition hover:shadow-lg ${
        compact ? 'w-[176px] shrink-0 sm:w-[204px]' : ''
      }`}
    >
      <button type="button" onClick={open} className="relative block text-left" aria-label={`View ${l.title}`}>
        <img
          src={l.image}
          alt={l.breed}
          loading="lazy"
          className="aspect-square w-full object-cover transition duration-300 group-hover:scale-[1.04]"
        />
        {l.discount > 0 && (
          <span className="absolute left-0 top-2 rounded-r bg-flash px-1.5 py-0.5 font-mono text-[11px] font-bold leading-tight text-white">
            -{l.discount}%
          </span>
        )}
        {l.flash && (
          <span className="absolute bottom-0 left-0 inline-flex items-center gap-0.5 bg-flash px-1.5 py-0.5 text-[10px] font-bold leading-tight text-white">
            <Zap size={10} className="fill-white" /> Flash Deal
          </span>
        )}
        {l.official && (
          <span className="absolute right-2 top-2 rounded bg-night/90 px-1.5 py-0.5 text-[10px] font-bold leading-tight text-gold-bright">
            Official
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col gap-1 p-2.5">
        <Badges l={l} />
        <button type="button" onClick={open} className="clamp2 text-left text-[13px] font-medium leading-snug text-ink hover:text-gold-dark">
          {l.title}
        </button>

        <div className="mt-auto pt-1">
          <p className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="font-display text-[13px] font-bold leading-none text-gold-dark">KES</span>
            <span className="font-display text-[27px] font-extrabold leading-none text-gold-dark tnum">{num(l.price)}</span>
            {l.oldPrice !== null && l.oldPrice > l.price && (
              <span className="font-mono text-[11px] text-faint line-through tnum">{num(l.oldPrice)}</span>
            )}
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-dim">
            per {l.unit}
            {isKgUnit(l.unit) && l.avgKg ? ` · ${l.avgKg}kg avg` : ''} · ready {l.readyDate}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-dim">
          <Stars rating={l.rating} />
          <span className="tnum">{soldLabel(l.sold)} sold</span>
        </div>
        <p className="truncate text-[11px] text-dim">
          {l.store?.name ?? 'Your store'} · {l.location}
        </p>

        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded bg-[#E8F6EE] px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-leaf">
            <Truck size={11} /> Free hub delivery
          </span>
          <button
            type="button"
            onClick={() => addToCart(l)}
            aria-label={`Add ${l.breed} to cart`}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gold text-gold-dark transition hover:bg-gold hover:text-black"
          >
            <ShoppingCart size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
