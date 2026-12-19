import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BadgeCheck, Check, ChevronRight, Clock, Flame, MapPin, Scale, ShieldCheck, TicketPercent, Truck } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { CATEGORIES, categoryById } from '../lib/catalog';
import { unitEstimate } from '../lib/format';
import type { Store } from '../lib/types';
import ProductCard from '../components/ProductCard';
import FoundingStrip from '../components/FoundingStrip';
import Countdown from '../components/Countdown';
import { CardSkeleton, EmptyState, ErrorCard } from '../components/ui';

const SLIDES = [
  {
    tag: 'Up to -35% today',
    title: 'Chicken In. Chicken Out.',
    sub: 'Rear it at home, upload it here. When it sells, drop it at the hub and pick your money.',
    cta: 'Shop CHICHO Chicken',
    to: '/category/CHICHO',
    image: '/images/chickens.jpg',
  },
  {
    tag: 'Escrow protected',
    title: 'GIGO Goats, weighed live.',
    sub: 'Boer and Galla goats priced per true kilo on a calibrated hub scale. No guessing.',
    cta: 'Shop GIGO Goats',
    to: '/category/GIGO',
    image: '/images/goats.jpg',
  },
  {
    tag: 'New user coupon KES 300',
    title: 'Occasion packs, sorted.',
    sub: 'Ruracio, weddings, December. One order, one drop-off, one receipt — by CHICHO Official.',
    cta: 'Shop Official Store',
    to: '/official',
    image: '/images/turkey-dressed.jpg',
  },
];

const BUYER_FILTERS = ['All buyers', 'Occasion', 'Broker', 'Hotel & Large Buyer', 'Home'];

export default function Home() {
  const { cat } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { listings, loading, error, reload, couponClaimed, claimCoupon } = useShop();
  const gridRef = useRef<HTMLElement>(null);

  const category = cat && CATEGORIES.some((c) => c.id === cat.toUpperCase()) ? cat.toUpperCase() : 'ALL';
  const query = searchParams.get('q') ?? '';

  const [slide, setSlide] = useState(0);
  const [sort, setSort] = useState('best');
  const [intent, setIntent] = useState('All buyers');
  const [readyToday, setReadyToday] = useState(false);
  const [choiceOnly, setChoiceOnly] = useState(false);
  const [officialOnly, setOfficialOnly] = useState(false);
  const [flashOnly, setFlashOnly] = useState(false);

  // Sync filter state when a new navigation happens (header search, footer links, etc.)
  useEffect(() => {
    setFlashOnly(searchParams.get('flash') === '1');
    setChoiceOnly(searchParams.get('choice') === '1');
    setOfficialOnly(searchParams.get('official') === '1');
    setReadyToday(searchParams.get('ready') === '1');
    setIntent(searchParams.get('intent') ?? 'All buyers');
    setSort(searchParams.get('sort') ?? 'best');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  useEffect(() => {
    const t = window.setInterval(() => setSlide((v) => (v + 1) % SLIDES.length), 6500);
    return () => window.clearInterval(t);
  }, []);

  const filtering =
    category !== 'ALL' || query.trim() !== '' || intent !== 'All buyers' || readyToday || choiceOnly || officialOnly || flashOnly;

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    let rows = listings.filter((l) => {
      if (category !== 'ALL' && (category === 'OFFICIAL' ? !l.official : l.species !== category)) return false;
      if (intent !== 'All buyers' && !(l.intents || []).includes(intent)) return false;
      if (readyToday && l.readyDate !== 'Now' && l.readyDate !== 'Daily') return false;
      if (choiceOnly && !l.choice) return false;
      if (officialOnly && !l.official) return false;
      if (flashOnly && !l.flash) return false;
      if (q) {
        const hay = `${l.title} ${l.breed} ${l.location} ${l.county} ${l.store?.name ?? ''} ${l.species} ${categoryById(l.species).label}`.toLowerCase();
        if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      return true;
    });
    if (sort === 'orders') rows = [...rows].sort((a, b) => b.sold - a.sold);
    if (sort === 'price-asc') rows = [...rows].sort((a, b) => unitEstimate(a) - unitEstimate(b));
    if (sort === 'price-desc') rows = [...rows].sort((a, b) => unitEstimate(b) - unitEstimate(a));
    return rows;
  }, [listings, category, query, intent, readyToday, choiceOnly, officialOnly, flashOnly, sort]);

  const flashDeals = useMemo(() => listings.filter((l) => l.flash).slice(0, 12), [listings]);

  const stores = useMemo(() => {
    const map = new Map<number, Store>();
    listings.forEach((l) => {
      if (l.store && !l.store.official && !map.has(l.store.id)) map.set(l.store.id, l.store);
    });
    return [...map.values()].slice(0, 7);
  }, [listings]);

  const scrollToGrid = () => gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const clearFilters = () => {
    setReadyToday(false);
    setChoiceOnly(false);
    setOfficialOnly(false);
    setFlashOnly(false);
    setIntent('All buyers');
    setSort('best');
    navigate(category === 'ALL' ? '/' : `/category/${category}`, { replace: true });
  };

  const sortChip = (id: string, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setSort(id)}
      aria-pressed={sort === id}
      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
        sort === id ? 'bg-night text-white' : 'bg-white text-dim hover:text-gold-dark'
      }`}
    >
      {label}
    </button>
  );

  const toggleChip = (on: boolean, set: (v: boolean) => void, label: string) => (
    <button
      key={label}
      type="button"
      onClick={() => set(!on)}
      aria-pressed={on}
      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
        on ? 'border-gold bg-cream text-gold-dark' : 'border-line bg-white text-dim hover:border-gold/60'
      }`}
    >
      {label}
    </button>
  );

  const sl = SLIDES[slide];

  return (
    <div className="mx-auto max-w-[1320px] px-2 pb-6 sm:px-4">
      {/* HERO ROW */}
      <section className="mt-3 grid gap-3 lg:grid-cols-[208px_minmax(0,1fr)_248px]">
        <nav className="hidden overflow-hidden rounded-lg bg-white py-1.5 shadow-sm lg:block" aria-label="Shop categories">
          {CATEGORIES.slice(1).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => navigate(`/category/${c.id}`)}
              className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13px] transition hover:bg-cream hover:text-gold-dark ${
                category === c.id ? 'bg-cream font-bold text-gold-dark' : ''
              }`}
            >
              <img src={c.image} alt="" className="h-8 w-8 shrink-0 rounded object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold leading-tight">{c.label}</span>
                <span className="block truncate text-[11px] font-normal text-faint">{c.sub}</span>
              </span>
              <ChevronRight size={14} className="shrink-0 text-faint" />
            </button>
          ))}
        </nav>

        <div className="relative min-h-[230px] overflow-hidden rounded-lg bg-night text-[#F3EAD2] shadow-sm sm:min-h-[290px] lg:min-h-[310px]">
          {SLIDES.map((s, i) => (
            <img
              key={s.to}
              src={s.image}
              alt=""
              aria-hidden={i !== slide}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                i === slide ? 'opacity-70' : 'opacity-0'
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-night via-night/85 to-night/15" />
          <div className="relative flex h-full min-h-[230px] flex-col justify-center p-5 sm:min-h-[290px] sm:p-7 lg:min-h-[310px]">
            <span className="w-fit rounded bg-gold px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-black">
              {sl.tag}
            </span>
            <h1 className="mt-3 max-w-[84%] font-display text-[40px] font-extrabold uppercase leading-[0.94] tracking-tight sm:text-[54px] lg:text-[58px]">
              {sl.title}
            </h1>
            <p className="mt-2 max-w-[74%] text-[13px] leading-relaxed text-[#D8CCAA] sm:text-sm">{sl.sub}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate(sl.to)}
                className="rounded-full bg-gold px-5 py-2.5 text-[13px] font-extrabold text-black shadow transition hover:bg-gold-bright"
              >
                {sl.cta} →
              </button>
              <button
                type="button"
                onClick={() => navigate('/sell')}
                className="rounded-full border border-white/50 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-white/10"
              >
                Sell yours
              </button>
            </div>
            <div className="mt-5 flex gap-1.5">
              {SLIDES.map((s, i) => (
                <button
                  key={s.to}
                  type="button"
                  onClick={() => setSlide(i)}
                  aria-label={`Promo slide ${i + 1}`}
                  aria-pressed={slide === i}
                  className={`h-1.5 rounded-full transition-all ${slide === i ? 'w-7 bg-gold' : 'w-2 bg-white/40'}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-3">
          <div className="flex flex-col rounded-lg bg-white p-2.5 shadow-sm lg:p-3">
            <p className="flex items-center gap-1 text-[11px] font-extrabold leading-tight lg:text-[13px]">
              <TicketPercent size={14} className="shrink-0 text-gold-dark" /> New User Coupon
            </p>
            <p className="mt-1 font-display text-[22px] font-extrabold leading-none text-gold-dark lg:text-[28px]">
              KES 300 <span className="font-sans text-[10px] font-medium text-dim lg:text-[11px]">off 2,000+</span>
            </p>
            <button
              type="button"
              onClick={claimCoupon}
              disabled={couponClaimed}
              className="mt-auto w-full rounded-full bg-gold py-1.5 text-[10.5px] font-extrabold text-black transition hover:bg-gold-bright disabled:bg-[#E8F6EE] disabled:text-leaf lg:text-xs"
            >
              {couponClaimed ? 'Claimed ✓ in cart' : 'Claim now'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setChoiceOnly(true);
              scrollToGrid();
            }}
            className="flex flex-col rounded-lg bg-night p-2.5 text-left text-white shadow-sm transition hover:bg-night2 lg:p-3"
          >
            <p className="flex items-center gap-1 text-[11px] font-extrabold italic leading-tight lg:text-[13px]">
              <Check size={13} strokeWidth={3} className="shrink-0 text-gold-bright" /> CHICHO Choice
            </p>
            <p className="mt-1 text-[10px] leading-snug text-white/75 lg:text-[11px]">Verified farmer · weighed at hub · fast drop-off</p>
            <p className="mt-auto pt-2 text-[10.5px] font-bold text-gold-bright lg:text-xs">Shop Choice →</p>
          </button>

          <button
            type="button"
            onClick={() => navigate('/official')}
            className="flex flex-col rounded-lg bg-white p-2.5 text-left shadow-sm transition hover:shadow-md lg:p-3"
          >
            <p className="flex items-center gap-1 text-[11px] font-extrabold leading-tight lg:text-[13px]">
              <ShieldCheck size={14} className="shrink-0 text-leaf" /> Escrow Protected
            </p>
            <p className="mt-1 text-[10px] leading-snug text-dim lg:text-[11px]">Money held until hub weighing. Short weight, refunded.</p>
            <p className="mt-auto pt-2 text-[10.5px] font-bold text-gold-dark lg:text-xs">Official Store →</p>
          </button>
        </div>
      </section>

      {/* CATEGORY PHOTO STRIP (mobile / tablet) */}
      <section
        className="no-scrollbar mt-3 flex gap-2 overflow-x-auto rounded-lg bg-white p-3 shadow-sm lg:hidden"
        aria-label="Category photos"
      >
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => navigate(c.id === 'ALL' ? '/' : `/category/${c.id}`)}
            aria-pressed={category === c.id}
            className="flex w-[74px] shrink-0 flex-col items-center gap-1.5 text-center"
          >
            <img
              src={c.image}
              alt=""
              className={`h-16 w-16 rounded-lg object-cover ring-2 ring-offset-2 ring-offset-white transition ${
                category === c.id ? 'ring-gold' : 'ring-transparent'
              }`}
            />
            <span className={`text-[11px] font-semibold leading-tight ${category === c.id ? 'text-gold-dark' : 'text-ink'}`}>
              {c.label}
            </span>
          </button>
        ))}
      </section>

      <FoundingStrip count={listings.length} onUpload={() => navigate('/sell')} />

      {/* TRUST STRIP */}
      <section className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg bg-white px-4 py-3 text-xs shadow-sm">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <ShieldCheck size={15} className="text-leaf" /> M-Pesa escrow (placeholder)
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Scale size={15} className="text-gold-dark" /> Calibrated hub scale
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Truck size={15} className="text-leaf" /> Free hub delivery
        </span>
        <span className="hidden items-center gap-1.5 font-semibold md:inline-flex">
          <MapPin size={15} className="text-gold-dark" /> Kiambu · Ruiru · Thika · Limuru · Naivasha · Kajiado · Athi River
        </span>
        <span className="flex w-full flex-wrap items-center gap-1.5 lg:ml-auto lg:w-auto">
          <span className="font-semibold text-dim">Buying as:</span>
          {BUYER_FILTERS.map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIntent(i)}
              aria-pressed={intent === i}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                intent === i ? 'bg-night text-gold-bright' : 'bg-bone text-dim hover:text-gold-dark'
              }`}
            >
              {i}
            </button>
          ))}
        </span>
      </section>

      {/* FLASH DEALS */}
      <section className="mt-3 rounded-lg bg-white p-3 shadow-sm sm:p-4" aria-label="Flash deals">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h2 className="flex items-center gap-1.5 font-display text-[26px] font-extrabold uppercase leading-none text-flash">
            <Flame size={22} className="fill-flash" /> Flash Deals
          </h2>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-dim">
            <Clock size={14} /> Ends in <Countdown />
          </p>
          <button
            type="button"
            onClick={() => {
              setFlashOnly(true);
              scrollToGrid();
            }}
            className="ml-auto text-xs font-bold text-gold-dark hover:underline"
          >
            See all deals →
          </button>
        </div>
        {loading ? (
          <div className="mt-3 flex gap-2.5 overflow-hidden">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="w-[176px] shrink-0 sm:w-[204px]">
                <CardSkeleton />
              </div>
            ))}
          </div>
        ) : (
          <div className="no-scrollbar -mx-1 mt-3 flex gap-2.5 overflow-x-auto px-1 pb-1">
            {flashDeals.map((l) => (
              <ProductCard key={l.id} l={l} compact />
            ))}
          </div>
        )}
      </section>

      {/* PRODUCT GRID */}
      <section ref={gridRef} id="market-grid" className="mt-4 scroll-mt-48" aria-label="Product listings">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <h2 className="font-display text-[28px] font-extrabold uppercase leading-none tracking-wide">
            {query.trim() ? `Results for “${query.trim()}”` : category === 'ALL' ? 'More to love' : categoryById(category).name}
          </h2>
          <span className="text-xs text-dim">{loading ? 'Loading…' : `${shown.length} listing${shown.length === 1 ? '' : 's'}`}</span>
          <div className="no-scrollbar ml-auto flex w-full gap-1.5 overflow-x-auto pb-0.5 lg:w-auto">
            {sortChip('best', 'Best Match')}
            {sortChip('orders', 'Orders')}
            {sortChip('price-asc', 'Price ↑')}
            {sortChip('price-desc', 'Price ↓')}
            {toggleChip(readyToday, setReadyToday, 'Ready Today')}
            {toggleChip(choiceOnly, setChoiceOnly, 'Choice Only')}
            {toggleChip(officialOnly, setOfficialOnly, 'Official Only')}
            {toggleChip(flashOnly, setFlashOnly, 'Flash Deals')}
            {filtering && (
              <button
                type="button"
                onClick={clearFilters}
                className="shrink-0 rounded-full bg-cream px-3 py-1.5 text-xs font-bold text-gold-dark hover:bg-gold hover:text-black"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="mt-3">
            <ErrorCard message={error} onRetry={reload} />
          </div>
        ) : shown.length === 0 ? (
          <div className="mt-3">
            <EmptyState
              icon={<Scale size={40} />}
              title="No listings match"
              text="Try another search or clear the filters — or be the one who lists it."
            >
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-full border border-ink px-5 py-2.5 text-[13px] font-bold hover:border-gold-dark hover:text-gold-dark"
              >
                Clear filters
              </button>
              <button
                type="button"
                onClick={() => navigate('/sell')}
                className="rounded-full bg-gold px-5 py-2.5 text-[13px] font-extrabold text-black hover:bg-gold-bright"
              >
                Sell on CHICHO →
              </button>
            </EmptyState>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
            {shown.map((l) => (
              <ProductCard key={l.id} l={l} />
            ))}
          </div>
        )}
      </section>

      {/* FARMERS */}
      {stores.length > 0 && (
        <section className="mt-6" aria-label="Farmers on CHICHO">
          <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
            <h2 className="font-display text-[28px] font-extrabold uppercase leading-none tracking-wide">Farmers on CHICHO</h2>
            <p className="text-xs text-dim">Named yards, real places. Every listing belongs to a person.</p>
          </div>
          <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1">
            {stores.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => navigate(`/store/${s.slug}`)}
                className="flex w-[256px] shrink-0 items-center gap-3 rounded-lg bg-white p-3 text-left shadow-sm transition hover:shadow-md"
              >
                <img src={s.avatar} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-gold/60" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 text-[13px] font-bold">
                    <span className="truncate">{s.name}</span>
                    <BadgeCheck size={14} className="shrink-0 text-gold-dark" />
                  </span>
                  <span className="block truncate text-[11px] text-dim">
                    {s.location} · {s.rating.toFixed(1)} rating · {s.sold.toLocaleString()} sold
                  </span>
                  <span className="mt-0.5 block text-[11px] font-bold text-gold-dark">Visit store →</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* HOW IT WORKS + OFFICIAL */}
      <section className="mt-6 grid gap-3 lg:grid-cols-2">
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="font-display text-[28px] font-extrabold uppercase leading-none tracking-wide">How CHICHO works</h2>
          <p className="mt-1 text-[13px] text-dim">Chicken in, chicken out. The scale decides the price — not the broker.</p>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              ['1', 'Upload what you rear', 'Snap it, name your price, pick your hub. Your listing joins the Founding 100.'],
              ['2', 'Buyer orders, money held', 'Payment sits in escrow. You get the drop-off place and time.'],
              ['3', 'Hub weighs every kilo', 'Calibrated scale. Price corrects to true weight — short weight is refunded.'],
              ['4', 'Pick your money', 'Buyer confirms, payout is marked ready, you collect at the hub.'],
            ].map(([n, t, d]) => (
              <li key={n} className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-night font-display text-lg font-extrabold text-gold-bright">
                  {n}
                </span>
                <span>
                  <span className="block text-[13px] font-bold">{t}</span>
                  <span className="mt-0.5 block text-[12.5px] leading-relaxed text-dim">{d}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex items-center gap-3 rounded-lg bg-bone p-3">
            <img src="/images/farmer2.jpg" alt="Wanjiru, a farmer in Kiambu" className="h-12 w-12 rounded-full object-cover" />
            <p className="text-[12.5px] leading-relaxed text-dim">
              “I used to wait for a broker to name my price. Now the scale names it, and the whole yard can see.”
              <span className="block font-bold text-ink">— Wanjiru M., Kiambu</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/official')}
          className="relative min-h-[240px] overflow-hidden rounded-lg bg-night text-left text-[#F3EAD2] shadow-sm"
        >
          <img src="/images/weigh.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-r from-night via-night/85 to-night/20" />
          <span className="relative flex h-full flex-col justify-center p-6">
            <span className="w-fit rounded bg-gold px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-black">
              CHICHO Official Store
            </span>
            <span className="mt-2.5 max-w-md font-display text-[40px] font-extrabold uppercase leading-[0.95]">
              Reared by us, or sourced for you.
            </span>
            <span className="mt-2 max-w-md text-[13px] leading-relaxed text-[#D8CCAA]">
              Guaranteed weight or your escrow back. Occasion packs, dressed birds, eggs and goats — one order, one drop-off, one receipt.
            </span>
            <span className="mt-4 w-fit rounded-full bg-gold px-5 py-2.5 text-[13px] font-extrabold text-black">Shop Official →</span>
          </span>
        </button>
      </section>
    </div>
  );
}
