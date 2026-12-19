import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, MapPin, MessageCircle, ShieldCheck, Store as StoreIcon } from 'lucide-react';
import { api } from '../lib/api';
import type { Listing, Store } from '../lib/types';
import ProductCard from '../components/ProductCard';
import { CardSkeleton, EmptyState, ErrorCard } from '../components/ui';

export default function StorePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [store, setStore] = useState<Store | null>(null);
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.store(slug);
      setStore(res.store);
      setItems(res.listings);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load this store.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1320px] px-3 py-6 sm:px-4">
        <div className="skeleton h-56 w-full rounded-lg" />
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="mx-auto max-w-[700px] px-3 py-8 sm:px-4">
        {error ? (
          <ErrorCard message={error} onRetry={load} />
        ) : (
          <EmptyState icon={<StoreIcon size={40} />} title="Store not found" text="This yard may have changed its name or closed.">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="rounded-full bg-gold px-5 py-2.5 text-[13px] font-extrabold text-black hover:bg-gold-bright"
            >
              Back to Market
            </button>
          </EmptyState>
        )}
      </div>
    );
  }

  const draft = `Karibu ${store.name} — I found your yard on CHICHO. `;

  return (
    <div className="mx-auto max-w-[1320px] px-3 pb-8 sm:px-4">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-dim hover:text-gold-dark"
      >
        <ArrowLeft size={14} /> Back
      </button>

      {/* STORE HEADER */}
      <section className="mt-2 overflow-hidden rounded-lg bg-white shadow-sm">
        <div className="relative h-36 sm:h-52">
          <img src={store.cover} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/30 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-end gap-2">
            {store.official && (
              <span className="rounded bg-gold px-2 py-0.5 text-[11px] font-extrabold uppercase text-black">Official Store</span>
            )}
            {store.verified && (
              <span className="inline-flex items-center gap-1 rounded bg-night/80 px-2 py-0.5 text-[11px] font-bold text-gold-bright">
                <ShieldCheck size={12} /> Verified yard
              </span>
            )}
            {store.founding && (
              <span className="rounded border border-gold bg-cream px-2 py-0.5 text-[11px] font-bold text-gold-dark">
                Founding Seller
              </span>
            )}
          </div>
        </div>

        <div className="relative px-4 pb-4 sm:px-5">
          <div className="-mt-9 flex flex-wrap items-end gap-3">
            <img
              src={store.avatar}
              alt={store.name}
              className="h-20 w-20 rounded-full border-4 border-white object-cover shadow-md sm:h-24 sm:w-24"
            />
            <div className="min-w-0 flex-1 pb-1">
              <h1 className="flex items-center gap-1.5 font-display text-[30px] font-extrabold uppercase leading-none tracking-wide sm:text-[36px]">
                {store.name}
                <BadgeCheck size={22} className="shrink-0 text-gold-dark" />
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-dim">
                <span className="font-semibold text-ink">{store.ownerName}</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin size={13} /> {store.location}
                </span>
                <span>· since {store.since}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pb-1">
              <button
                type="button"
                onClick={() => navigate(`/live?room=Messages&draft=${encodeURIComponent(draft)}`)}
                className="inline-flex items-center gap-1.5 rounded-full bg-night px-4 py-2 text-[13px] font-extrabold text-gold-bright transition hover:bg-night2"
              >
                <MessageCircle size={14} /> Message store
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="rounded-full border border-line px-4 py-2 text-[13px] font-bold text-dim transition hover:border-gold/60 hover:text-gold-dark"
              >
                Browse Market
              </button>
            </div>
          </div>

          <p className="mt-3 max-w-3xl text-[13px] leading-relaxed text-dim">{store.bio}</p>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-4 text-center sm:grid-cols-4">
            {[
              [`${items.length}`, 'Listings live'],
              [`${store.rating.toFixed(1)} / 5`, 'Store rating'],
              [store.sold.toLocaleString(), 'Sold on CHICHO'],
              [store.since, 'On the yard since'],
            ].map(([v, l]) => (
              <div key={l}>
                <p className="font-display text-2xl font-extrabold leading-none text-gold-dark tnum">{v}</p>
                <p className="mt-1 text-[11px] text-dim">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LISTINGS */}
      <h2 className="mt-5 font-display text-[28px] font-extrabold uppercase leading-none tracking-wide">
        From {store.name}
      </h2>
      {items.length === 0 ? (
        <div className="mt-3">
          <EmptyState
            icon={<StoreIcon size={40} />}
            title="No live listings"
            text={`${store.name} has nothing on the market right now. Check back soon or message the store.`}
          />
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((l) => (
            <ProductCard key={l.id} l={l} />
          ))}
        </div>
      )}
    </div>
  );
}
