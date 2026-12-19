import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BadgeCheck, Check, MapPin, Scale, ShieldCheck, TicketPercent, Truck } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { categoryById, HUBS, variantsFor } from '../lib/catalog';
import { isKgUnit, kes, num, soldLabel } from '../lib/format';
import { Badges, EmptyState, QtyStepper, Stars } from '../components/ui';
import ProductCard from '../components/ProductCard';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { listings, loading, addToCart, couponClaimed, claimCoupon } = useShop();
  const l = listings.find((x) => String(x.id) === String(id));

  const [img, setImg] = useState('');
  const [vi, setVi] = useState(0);
  const [qty, setQty] = useState(1);
  const [hub, setHub] = useState('Kiambu hub');

  const listingId = l?.id;
  useEffect(() => {
    if (l) {
      setImg(l.image);
      setVi(0);
      setQty(1);
      setHub(HUBS.includes(l.hub) ? l.hub : 'Kiambu hub');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingId]);

  const related = useMemo(
    () => listings.filter((x) => x.id !== l?.id && (x.storeId === l?.storeId || x.species === l?.species)).slice(0, 5),
    [listings, l?.id, l?.storeId, l?.species],
  );

  if (loading && !l) {
    return (
      <div className="mx-auto max-w-[1320px] px-3 py-6 sm:px-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="skeleton aspect-square w-full rounded-lg" />
          <div className="space-y-3">
            <div className="skeleton h-5 w-1/3 rounded" />
            <div className="skeleton h-8 w-full rounded" />
            <div className="skeleton h-28 w-full rounded-lg" />
            <div className="skeleton h-10 w-2/3 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!l) {
    return (
      <div className="mx-auto max-w-[1320px] px-3 py-8 sm:px-4">
        <EmptyState icon={<Scale size={40} />} title="Listing not found" text="It may have been sold, or removed by the seller.">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded-full bg-gold px-5 py-2.5 text-[13px] font-extrabold text-black hover:bg-gold-bright"
          >
            Back to Market
          </button>
        </EmptyState>
      </div>
    );
  }

  const variants = variantsFor(l);
  const v = variants[Math.min(vi, variants.length - 1)] ?? { name: 'As listed', adj: 0 };
  const price = Math.max(10, l.price + v.adj);
  const est = isKgUnit(l.unit) ? Math.round(price * (l.avgKg ?? 0)) : price;
  const lineTotal = est * qty;
  const oldPriceShown = l.oldPrice !== null && l.oldPrice > l.price ? Math.round(l.oldPrice + v.adj) : null;
  const gallery = [l.image, ...l.gallery.filter((g) => g !== l.image)].slice(0, 5);

  return (
    <div className="mx-auto max-w-[1320px] px-3 pb-8 sm:px-4">
      <nav className="mt-3 flex items-center gap-1.5 text-xs text-dim" aria-label="Breadcrumb">
        <button type="button" onClick={() => navigate('/')} className="hover:text-gold-dark">
          Market
        </button>
        <span>/</span>
        <button type="button" onClick={() => navigate(`/category/${l.species}`)} className="hover:text-gold-dark">
          {categoryById(l.species).label}
        </button>
        <span>/</span>
        <span className="truncate text-ink">{l.breed}</span>
      </nav>

      <div className="mt-3 grid items-start gap-4 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)]">
        {/* GALLERY */}
        <div className="rounded-lg bg-white p-3 shadow-sm lg:sticky lg:top-44">
          <div className="relative overflow-hidden rounded-lg">
            <img src={img || l.image} alt={`${l.breed} — ${l.title}`} className="aspect-square w-full object-cover" />
            {l.discount > 0 && (
              <span className="absolute left-0 top-3 rounded-r bg-flash px-2 py-0.5 font-mono text-sm font-bold text-white">
                -{l.discount}%
              </span>
            )}
            {l.flash && (
              <span className="absolute bottom-0 left-0 bg-flash px-2 py-0.5 text-[11px] font-bold text-white">Flash Deal</span>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {gallery.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setImg(g)}
                aria-label="View gallery image"
                aria-pressed={img === g}
                className={`overflow-hidden rounded-md border-2 transition ${
                  img === g ? 'border-gold' : 'border-transparent hover:border-line'
                }`}
              >
                <img src={g} alt="" className="h-16 w-16 object-cover" />
              </button>
            ))}
            <p className="ml-1 self-center text-[11px] leading-snug text-dim">
              Weighed & graded at the hub before money moves.
            </p>
          </div>
        </div>

        {/* INFO */}
        <div className="rounded-lg bg-white p-4 shadow-sm sm:p-5">
          <Badges l={l} />
          <h1 className="mt-2 text-[19px] font-bold leading-snug sm:text-[22px]">{l.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-dim">
            <Stars rating={l.rating} size={14} />
            <span className="tnum">{soldLabel(l.sold)} sold</span>
            <span className="tnum">{l.qty.toLocaleString()} available</span>
            <span>ready {l.readyDate}</span>
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} /> {l.location}
            </span>
          </div>

          <div className="mt-3 rounded-lg bg-cream p-3.5">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="font-display text-base font-bold text-gold-dark">KES</span>
              <span className="font-display text-[52px] font-extrabold leading-none text-gold-dark tnum">{num(price)}</span>
              {oldPriceShown && (
                <span className="font-mono text-sm text-faint line-through tnum">{num(oldPriceShown)}</span>
              )}
              {l.discount > 0 && (
                <span className="rounded bg-flash px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">-{l.discount}%</span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-dim">
              {kes(price)} / {l.unit}
              {isKgUnit(l.unit) && l.avgKg ? ` · ${l.avgKg}kg avg ≈ ${kes(est)} per unit` : ''}
              {l.age ? ` · ${l.age}` : ''} · final price settles on hub weight
            </p>
            <button
              type="button"
              onClick={claimCoupon}
              disabled={couponClaimed}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded border border-dashed border-gold-dark bg-white px-2.5 py-1.5 text-xs font-bold text-gold-dark transition hover:bg-cream disabled:border-leaf disabled:text-leaf"
            >
              <TicketPercent size={14} /> {couponClaimed ? 'KES 300 coupon claimed ✓' : 'Get KES 300 off 2,000+ coupon'}
            </button>
          </div>

          <p className="mt-4 text-xs font-bold uppercase tracking-wide text-dim">Variant</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {variants.map((vr, i) => (
              <button
                key={vr.name}
                type="button"
                onClick={() => setVi(i)}
                aria-pressed={vi === i}
                className={`rounded-lg border px-3 py-2 text-[13px] font-medium transition ${
                  vi === i ? 'border-gold bg-cream text-gold-dark' : 'border-line hover:border-gold/60'
                }`}
              >
                {vr.name}
                {vr.adj !== 0 && (
                  <span className="text-dim">
                    {' '}
                    {vr.adj > 0 ? '+' : '−'}KES {num(Math.abs(vr.adj))}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-end gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-dim">Quantity</p>
              <div className="mt-1.5">
                <QtyStepper value={qty} min={1} max={Math.max(1, l.qty)} onChange={setQty} label={l.breed} />
              </div>
            </div>
            <label className="min-w-[180px] flex-1">
              <span className="text-xs font-bold uppercase tracking-wide text-dim">Delivery to hub</span>
              <select
                value={hub}
                onChange={(e) => setHub(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-line bg-white px-2.5 py-2 text-[13px]"
              >
                {HUBS.map((h) => (
                  <option key={h}>{h}</option>
                ))}
              </select>
            </label>
          </div>

          <p className="mt-3 flex items-start gap-1.5 text-xs text-dim">
            <Truck size={14} className="mt-0.5 shrink-0 text-leaf" />
            <span>
              <b className="text-leaf">Free hub delivery</b> · farmer drops at {hub} when ready ({l.readyDate}) · you collect after
              weighing
            </span>
          </p>
          <p className="mt-1.5 flex items-start gap-1.5 text-xs text-dim">
            <ShieldCheck size={14} className="mt-0.5 shrink-0 text-leaf" />
            <span>Escrow: 30% held now, balance after grading. Short weight refunded.</span>
          </p>

          {l.details && (
            <p className="mt-3 rounded-lg bg-bone p-3 text-[13px] leading-relaxed text-dim">
              {l.details}. Reared by {l.store?.name ?? 'the seller'} in {l.location} — uploaded here, dropped at the hub when you
              order.
            </p>
          )}

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => addToCart(l, qty, v)}
              className="flex-1 rounded-full border-2 border-gold py-3 text-sm font-extrabold text-gold-dark transition hover:bg-cream"
            >
              Add to Cart
            </button>
            <button
              type="button"
              onClick={() => {
                addToCart(l, qty, v, { silent: true });
                navigate('/checkout');
              }}
              className="flex-1 rounded-full bg-gold py-3 text-sm font-extrabold text-black shadow transition hover:bg-gold-bright"
            >
              Buy Now · {kes(lineTotal)}
            </button>
          </div>

          {l.store && (
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-line p-3">
              <img src={l.store.avatar} alt={l.store.name} className="h-12 w-12 rounded-full object-cover ring-2 ring-gold/50" />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 truncate text-sm font-bold">
                  {l.store.name}
                  <BadgeCheck size={15} className="shrink-0 text-gold-dark" />
                </p>
                <p className="truncate text-xs text-dim">
                  {l.store.location} · {l.store.rating.toFixed(1)} store rating · {l.store.sold.toLocaleString()}+ sold
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/store/${l.store!.slug}`)}
                className="shrink-0 rounded-full border border-ink px-3.5 py-1.5 text-xs font-bold transition hover:border-gold-dark hover:text-gold-dark"
              >
                Visit Store
              </button>
            </div>
          )}
        </div>
      </div>

      {/* TRUST CARD */}
      <section className="mt-4 grid gap-3 rounded-lg bg-night p-4 text-[#EDE3C8] shadow-sm sm:grid-cols-[220px_1fr] sm:p-5">
        <img src="/images/weigh.jpg" alt="Weighing at the CHICHO hub" className="h-36 w-full rounded-lg object-cover sm:h-full" />
        <div>
          <h2 className="font-display text-[32px] font-extrabold uppercase leading-none text-gold-bright">Weighed. Not guessed.</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[#CFC4A8]">
            Every animal is weighed on a calibrated scale at the hub before money moves. The listing price is an estimate based on
            average weight — the scale sets the final figure.
          </p>
          <ul className="mt-3 grid gap-2 text-[13px] sm:grid-cols-3">
            {['Calibrated hub scale', 'Escrow held until weighing', 'Short weight refunded'].map((t) => (
              <li key={t} className="flex items-center gap-1.5 font-semibold">
                <Check size={15} className="shrink-0 text-gold-bright" /> {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-5">
          <h2 className="font-display text-[28px] font-extrabold uppercase leading-none tracking-wide">More like this</h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
            {related.map((x) => (
              <ProductCard key={x.id} l={x} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
