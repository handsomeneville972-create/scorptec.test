import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BadgeCheck, Beef, Bird, Drumstick, Egg, Flame, LayoutGrid, MapPin, Package, Search, ShoppingCart, Store, User,
} from 'lucide-react';
import { CATEGORIES } from '../lib/catalog';
import { useShop } from '../context/ShopContext';

const CAT_ICONS: Record<string, typeof Bird> = {
  ALL: LayoutGrid, CHICHO: Bird, GIGO: Beef, DIDO: Bird, TITO: Drumstick, EGGS: Egg, CHICKS: Bird, CUTS: Drumstick, OFFICIAL: BadgeCheck,
};

function HeaderBtn({ onClick, icon, label, badge, className = '' }: { onClick: () => void; icon: ReactNode; label: string; badge?: number; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={badge ? `${label}, ${badge} items` : label}
      className={`relative flex flex-col items-center gap-0.5 px-2 py-1 text-[10.5px] font-semibold leading-none text-[#EDE3C8] transition hover:text-gold-bright ${className}`}
    >
      {icon}
      <span>{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-0.5 right-0 min-w-[18px] rounded-full bg-gold px-1 text-center font-mono text-[10px] font-bold leading-[18px] text-black tnum">
          {badge}
        </span>
      )}
    </button>
  );
}

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount } = useShop();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('ALL');

  const params = new URLSearchParams(location.search);
  const onMarket = location.pathname === '/' || location.pathname.startsWith('/category/');
  const activeCat = location.pathname.startsWith('/category/')
    ? decodeURIComponent(location.pathname.split('/')[2] || '').toUpperCase()
    : location.pathname === '/'
      ? (params.get('cat') || 'ALL').toUpperCase()
      : '';
  const urlQ = onMarket ? params.get('q') || '' : '';

  useEffect(() => {
    setQ(urlQ);
  }, [urlQ]);

  useEffect(() => {
    if (activeCat && CATEGORIES.some((c) => c.id === activeCat)) setCat(activeCat);
  }, [activeCat]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const target = cat === 'ALL' ? '/' : `/category/${cat}`;
    const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
    navigate(`${target}${qs}`);
  };

  return (
    <header className="sticky top-0 z-40 bg-night text-[#EDE3C8] shadow-[0_2px_18px_rgba(0,0,0,0.35)]">
      {/* utility bar (desktop) */}
      <div className="hidden border-b border-white/10 text-[11px] text-[#B8AC8E] md:block">
        <div className="mx-auto flex max-w-[1320px] items-center gap-5 px-4 py-1.5">
          <span className="inline-flex items-center gap-1">
            <MapPin size={12} className="text-gold" /> Deliver to Kiambu, Kenya
          </span>
          <button type="button" onClick={() => navigate('/live')} className="hover:text-gold-bright">Live Floor</button>
          <button type="button" onClick={() => navigate('/official')} className="hover:text-gold-bright">Official Store</button>
          <button type="button" onClick={() => navigate('/sell')} className="hover:text-gold-bright">Sell on CHICHO</button>
          <span className="ml-auto font-semibold text-gold-bright">Weighed. Not guessed.</span>
          <span>Escrow protected</span>
          <button type="button" onClick={() => navigate('/yard')} className="hover:text-gold-bright">Help — ask the yard</button>
        </div>
      </div>

      {/* main bar */}
      <div className="mx-auto flex max-w-[1320px] items-center gap-2 px-3 py-2.5 sm:gap-4 sm:px-4">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 rounded-lg bg-white px-2 py-1 shadow-sm ring-1 ring-gold/60 transition hover:ring-gold sm:gap-2.5 sm:px-2.5"
          aria-label="CHICHO home"
        >
          <img src="/images/chicho-emblem.png" alt="" className="h-9 w-auto sm:h-10" />
          <img
            src="/images/chicho-wordmark.png"
            alt="CHICHO — Chicken In. Chicken Out."
            className="h-7 w-auto sm:h-8"
          />
        </Link>

        <form onSubmit={submit} className="hidden min-w-0 flex-1 items-stretch overflow-hidden rounded-full border-2 border-gold bg-white text-ink md:flex" role="search">
          <label className="sr-only" htmlFor="search-cat">Search category</label>
          <select
            id="search-cat"
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            className="max-w-[140px] shrink-0 cursor-pointer border-r border-line bg-[#FAF7F0] px-3 text-xs font-semibold text-dim"
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id === 'ALL' ? 'All categories' : c.label}
              </option>
            ))}
          </select>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="kienyeji chicken, boer goat, eggs tray, turkey…"
            aria-label="Search products"
            className="min-w-0 flex-1 px-3.5 py-2.5 text-sm text-ink placeholder:text-faint"
          />
          <button type="submit" className="flex shrink-0 items-center gap-1.5 bg-gold px-5 text-sm font-extrabold text-black transition hover:bg-gold-bright">
            <Search size={17} strokeWidth={2.6} /> Search
          </button>
        </form>

        <nav className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1.5" aria-label="Account">
          <HeaderBtn onClick={() => navigate('/sell')} icon={<Store size={21} />} label="Sell on CHICHO" className="hidden md:flex" />
          <HeaderBtn onClick={() => navigate('/yard?tab=orders')} icon={<Package size={21} />} label="Orders" className="hidden lg:flex" />
          <HeaderBtn onClick={() => navigate('/cart')} icon={<ShoppingCart size={22} />} label="Cart" badge={cartCount} />
          <HeaderBtn onClick={() => navigate('/yard')} icon={<User size={21} />} label="My Yard" className="hidden sm:flex" />
          <button
            type="button"
            onClick={() => navigate('/sell')}
            className="ml-1 rounded-full bg-gold px-3 py-1.5 text-[11px] font-extrabold text-black transition hover:bg-gold-bright md:hidden"
          >
            + Sell
          </button>
        </nav>
      </div>

      {/* mobile search */}
      <form onSubmit={submit} className="mx-3 mb-2 flex items-stretch overflow-hidden rounded-full border-2 border-gold bg-white text-ink md:hidden" role="search">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search chicken, goats, eggs, chicks…"
          aria-label="Search products"
          className="min-w-0 flex-1 px-4 py-2 text-sm text-ink placeholder:text-faint"
        />
        <button type="submit" aria-label="Search" className="flex shrink-0 items-center gap-1 bg-gold px-4 text-[13px] font-extrabold text-black">
          <Search size={16} strokeWidth={2.6} /> Search
        </button>
      </form>

      {/* category strip */}
      <nav className="no-scrollbar mx-auto flex max-w-[1320px] items-center gap-1 overflow-x-auto px-3 pb-2 text-xs sm:px-4" aria-label="Categories">
        {CATEGORIES.map((c) => {
          const Icon = CAT_ICONS[c.id] ?? Bird;
          const active = activeCat === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => navigate(c.id === 'ALL' ? '/' : `/category/${c.id}`)}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold transition ${
                active ? 'bg-gold text-black' : 'text-[#D8CCAA] hover:bg-white/10 hover:text-gold-bright'
              }`}
            >
              <Icon size={14} /> {c.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => navigate('/?flash=1')}
          className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 font-bold text-[#FF7A6B] transition hover:bg-white/10"
        >
          <Flame size={14} /> Flash Deals
        </button>
      </nav>
    </header>
  );
}
