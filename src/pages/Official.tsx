import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { BadgeCheck, Check, MessageCircle, ShieldCheck } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import ProductCard from '../components/ProductCard';
import { CardSkeleton } from '../components/ui';

const OCCASIONS = [
  'Ruracio / wedding',
  'Homecoming',
  'Corporate event',
  'Festive December table',
  'Hotel weekly supply',
  'Butchery supply',
];

export default function Official() {
  const navigate = useNavigate();
  const { listings, loading, profile } = useShop();
  const { notify } = useToast();
  const productsRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLElement>(null);

  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [qty, setQty] = useState('10');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const official = listings.filter((l) => l.official && l.unit !== 'pack');
  const packs = listings.filter((l) => l.official && l.unit === 'pack');

  const requestSource = async (e: FormEvent) => {
    e.preventDefault();
    if (!(Number(qty) >= 1)) {
      notify('Tell us how many you need.', 'error');
      return;
    }
    setSending(true);
    try {
      const text = `Sourcing request — ${occasion} · ${qty} head${date ? ` · needed ${date}` : ''}${
        notes.trim() ? ` · ${notes.trim()}` : ''
      }`;
      await api.postMessage({
        room: 'Messages',
        name: profile?.name || 'Buyer',
        place: profile?.county || 'Kiambu',
        text,
      });
      setSent(true);
      notify('Sourcing request sent to CHICHO Official — check My Messages on the Live Floor.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Request not sent. Try again.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-3 pb-8 sm:px-4">
      {/* HERO */}
      <section className="relative mt-3 overflow-hidden rounded-lg bg-night text-[#F3EAD2] shadow-sm">
        <img src="/images/dressed-chicken.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-night via-night/85 to-night/20" />
        <div className="relative flex min-h-[240px] max-w-2xl flex-col justify-center p-5 sm:min-h-[280px] sm:p-8">
          <span className="inline-flex w-fit items-center gap-1.5 rounded bg-gold px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-black">
            <BadgeCheck size={13} /> Official Store · 5.0 rating
          </span>
          <h1 className="mt-3 font-display text-[46px] font-extrabold uppercase leading-[0.94] tracking-tight sm:text-[60px]">
            CHICHO Official
          </h1>
          <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-[#D8CCAA]">
            Products from us. Some we rear ourselves; the rest we source from verified yards when you order. Either way, CHICHO
            guarantees the weight.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="rounded-full bg-gold px-5 py-2.5 text-[13px] font-extrabold text-black transition hover:bg-gold-bright"
            >
              Shop official products →
            </button>
            <button
              type="button"
              onClick={() => sourceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="rounded-full border border-white/50 px-5 py-2.5 text-[13px] font-bold text-white transition hover:bg-white/10"
            >
              Source on order
            </button>
          </div>
        </div>
      </section>

      {/* TRUST POINTS */}
      <section className="mt-3 grid gap-3 rounded-lg bg-white p-4 text-[13px] leading-relaxed shadow-sm sm:grid-cols-3">
        <p>
          <b className="text-gold-dark">1 · No warehouse needed.</b> If it is listed here, we know exactly where it comes from.
        </p>
        <p>
          <b className="text-gold-dark">2 · Sourced on order.</b> We draw from our own rearing or verified farmers, then it is
          weighed and graded at the hub like every lot.
        </p>
        <p>
          <b className="text-gold-dark">3 · Guaranteed.</b> Short weight or poor grade, we replace it or refund from escrow.
        </p>
      </section>

      {/* OFFICIAL PRODUCTS */}
      <div ref={productsRef} className="scroll-mt-48">
        <h2 className="mt-5 font-display text-[28px] font-extrabold uppercase leading-none tracking-wide">Official products</h2>
        <p className="mt-1 text-[13px] text-dim">Reared by CHICHO or sourced from verified yards — hub-dressed, hub-weighed.</p>
        {loading ? (
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
            {official.map((l) => (
              <ProductCard key={l.id} l={l} />
            ))}
          </div>
        )}
      </div>

      {/* OCCASION PACKS */}
      {packs.length > 0 && (
        <>
          <h2 className="mt-6 font-display text-[28px] font-extrabold uppercase leading-none tracking-wide">Occasion packs</h2>
          <p className="mt-1 max-w-2xl text-[13px] text-dim">
            Weddings, ruracio, homecomings, December. One order covers the whole table — assembled from our yards and verified
            farmers, weighed piece by piece.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
            {packs.map((l) => (
              <ProductCard key={l.id} l={l} />
            ))}
          </div>
        </>
      )}

      {/* SOURCE ON ORDER */}
      <section ref={sourceRef} className="mt-6 grid scroll-mt-48 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-lg bg-night text-[#EDE3C8] shadow-sm">
          <img src="/images/weigh.jpg" alt="Weighing at the CHICHO hub" className="h-44 w-full object-cover" />
          <div className="p-5">
            <h2 className="flex items-center gap-2 font-display text-[28px] font-extrabold uppercase leading-none text-gold-bright">
              <ShieldCheck size={22} /> Sourced on order
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[#CFC4A8]">
              Not held in stock? We source it. Tell us the occasion, the number of animals and the date — CHICHO Official draws
              from its own yards or verified farmers, then it is weighed and graded at the hub like every lot.
            </p>
            <ul className="mt-3 space-y-1.5 text-[13px]">
              {['One order, one drop-off, one receipt', 'Weighed piece by piece at the hub', 'Guaranteed or refunded from escrow'].map(
                (t) => (
                  <li key={t} className="flex items-center gap-1.5 font-semibold">
                    <Check size={15} className="shrink-0 text-gold-bright" /> {t}
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>

        <div className="rounded-lg bg-white p-4 shadow-sm sm:p-5">
          <h2 className="font-display text-[28px] font-extrabold uppercase leading-none tracking-wide">Request a sourcing</h2>
          <p className="mt-1 text-[13px] text-dim">
            Your request lands in My Messages on the Live Floor, where CHICHO Official replies with a quote.
          </p>
          {sent ? (
            <div className="mt-4 rounded-lg border border-[#BFE6CF] bg-[#EAF7EF] p-4">
              <p className="flex items-center gap-2 text-sm font-extrabold text-[#0B5C33]">
                <Check size={16} /> Request sent to CHICHO Official
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#0B5C33]">
                {occasion} · {qty} head{date ? ` · needed ${date}` : ''}. We will reply in My Messages with a quote and the
                drop-off hub.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/live?room=Messages')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-night px-4 py-2 text-[13px] font-extrabold text-gold-bright hover:bg-night2"
                >
                  <MessageCircle size={14} /> Open My Messages
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setNotes('');
                  }}
                  className="rounded-full border border-line px-4 py-2 text-[13px] font-bold text-dim hover:border-gold/60 hover:text-gold-dark"
                >
                  Send another request
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={requestSource} className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-bold text-dim">Occasion</span>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm"
                >
                  {OCCASIONS.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-bold text-dim">How many head / packs</span>
                <input
                  type="number"
                  min={1}
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-sm tnum"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-dim">Needed by (optional)</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-dim">Notes (optional)</span>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Dressed kienyeji, delivered to Kiambu hub"
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-sm"
                />
              </label>
              <button
                type="submit"
                disabled={sending}
                className="rounded-full bg-gold px-6 py-3 text-sm font-extrabold text-black shadow transition hover:bg-gold-bright disabled:opacity-50 sm:col-span-2"
              >
                {sending ? 'Sending request…' : 'Send sourcing request →'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
