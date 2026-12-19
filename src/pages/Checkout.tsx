import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Scale, ShieldCheck } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { BUYER_TYPES, HUBS } from '../lib/catalog';
import { kes, lineEstimate } from '../lib/format';
import { EmptyState, Spinner } from '../components/ui';

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, cartSubtotal, coupon, clearCart, profile, cartCount } = useShop();
  const { notify } = useToast();

  const [buyerType, setBuyerType] = useState(() => {
    try {
      return window.localStorage.getItem('chicho.buyerType') || 'Occasion';
    } catch {
      return 'Occasion';
    }
  });
  const [hub, setHub] = useState('Kiambu hub');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(false);

  useEffect(() => {
    if (profile) setName((n) => n || profile.name);
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem('chicho.buyerType', buyerType);
    } catch {
      /* ignore */
    }
  }, [buyerType]);

  const total = Math.max(0, cartSubtotal - coupon);
  const deposit = Math.round(total * 0.3);

  const placeOrder = async () => {
    setError('');
    if (cart.length === 0) {
      setError('Your cart is empty. Add something from the market first.');
      return;
    }
    if (name.trim().length < 2) {
      setError('Enter the name of the buyer.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 9) {
      setError('Enter a phone number with at least 9 digits — e.g. 0712 345 678.');
      return;
    }
    setBusy(true);
    try {
      const order = await api.createOrder({
        buyerName: name.trim(),
        buyerPhone: phone.trim(),
        buyerType,
        hub,
        coupon,
        items: cart.map((i) => ({
          listingId: i.listingId,
          title: i.title,
          breed: i.breed,
          species: i.species,
          image: i.image,
          variant: i.variant,
          qty: i.qty,
          unit: i.unit,
          unitPrice: i.unitPrice,
          avgKg: i.avgKg,
          storeName: i.storeName,
          storeId: i.storeId,
          location: i.location,
        })),
      });
      setPlaced(true);
      clearCart();
      notify(`Order ${order.orderNo} saved — pay into escrow to instruct drop-off.`);
      navigate(`/orders/${order.id}`, { state: { justPlaced: true } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Order not placed. Try again.');
    } finally {
      setBusy(false);
    }
  };

  if (placed) {
    return (
      <div className="mx-auto flex max-w-[600px] flex-col items-center px-4 py-20 text-center">
        <Spinner className="h-8 w-8 text-gold-dark" />
        <p className="mt-3 text-sm font-semibold">Saving your order…</p>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-[700px] px-3 py-8 sm:px-4">
        <EmptyState
          icon={<Scale size={40} />}
          title="Nothing to check out"
          text="Your cart is empty. Pick something from the market — the yard is full."
        >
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

  return (
    <div className="mx-auto max-w-[1100px] px-3 pb-8 sm:px-4">
      <button
        type="button"
        onClick={() => navigate('/cart')}
        className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-dim hover:text-gold-dark"
      >
        <ArrowLeft size={14} /> Back to cart
      </button>
      <h1 className="mt-2 font-display text-[36px] font-extrabold uppercase leading-none tracking-wide">Checkout</h1>

      <div className="mt-4 grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_350px]">
        <div className="space-y-3">
          <section className="rounded-lg bg-white p-4 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-extrabold">
              <MapPin size={16} className="text-gold-dark" /> Hub drop-off & buyer
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-bold text-dim">Collect from hub</span>
                <select
                  value={hub}
                  onChange={(e) => setHub(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm"
                >
                  {HUBS.map((h) => (
                    <option key={h}>{h}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-bold text-dim">Your name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Wanjiru M."
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-bold text-dim">Phone number (placeholder — no real M-Pesa prompt)</span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  inputMode="tel"
                  placeholder="07XX XXX XXX"
                  className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm font-semibold tnum"
                />
              </label>
            </div>
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-dim">Buying as</p>
            <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {BUYER_TYPES.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBuyerType(b)}
                  aria-pressed={buyerType === b}
                  className={`rounded-lg border px-3 py-2.5 text-[13px] font-bold transition ${
                    buyerType === b ? 'border-gold bg-cream text-gold-dark' : 'border-line bg-white text-dim hover:border-gold/60'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-dim">
              The farmer is told where to drop the animals. They are weighed and graded at {hub}; you collect after grading, and
              the farmer picks the money.
            </p>
          </section>

          <section className="rounded-lg bg-white p-4 shadow-sm">
            <h2 className="text-sm font-extrabold">Items ({cartCount})</h2>
            {cart.map((i) => (
              <div key={i.key} className="mt-3 flex gap-3 border-t border-line/70 pt-3 first:border-0">
                <img src={i.image} alt={i.breed} className="h-16 w-16 shrink-0 rounded-md object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="clamp2 text-[13px] font-medium leading-snug">{i.title}</p>
                  <p className="text-[11px] text-dim">
                    {i.variant} · {i.storeName} · x{i.qty}
                  </p>
                </div>
                <p className="font-display text-2xl font-extrabold leading-none text-gold-dark tnum">{kes(lineEstimate(i))}</p>
              </div>
            ))}
          </section>

          <section className="overflow-hidden rounded-lg bg-white shadow-sm">
            <img
              src="/images/weigh.jpg"
              alt="Birds being weighed on a calibrated scale at the hub"
              className="h-40 w-full object-cover"
            />
            <div className="p-4">
              <h2 className="flex items-center gap-2 text-sm font-extrabold">
                <Scale size={16} className="text-gold-dark" /> How escrow settles
              </h2>
              <ol className="mt-2 space-y-1.5 text-[13px] text-dim">
                <li>
                  <b className="text-ink">1.</b> You hold 30% ({kes(deposit)}) in escrow by M-Pesa (placeholder).
                </li>
                <li>
                  <b className="text-ink">2.</b> Farmer drops the animals at {hub}; the hub weighs and grades.
                </li>
                <li>
                  <b className="text-ink">3.</b> Price corrects to true weight — under, you pay less; over, a little more.
                </li>
                <li>
                  <b className="text-ink">4.</b> Balance released, farmer picks the money, you collect.
                </li>
              </ol>
            </div>
          </section>
        </div>

        <aside className="rounded-lg bg-white p-4 shadow-sm lg:sticky lg:top-44">
          <h2 className="font-display text-xl font-extrabold uppercase tracking-wide">Order summary</h2>
          <dl className="mt-3 space-y-2 text-[13px]">
            <div className="flex justify-between">
              <dt className="text-dim">Subtotal</dt>
              <dd className="font-semibold tnum">{kes(cartSubtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-dim">Hub delivery</dt>
              <dd className="font-semibold text-leaf">FREE</dd>
            </div>
            {coupon > 0 && (
              <div className="flex justify-between">
                <dt className="text-dim">New user coupon</dt>
                <dd className="font-semibold text-gold-dark tnum">− {kes(coupon)}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-line pt-2.5">
              <dt className="text-sm font-extrabold">Total est.</dt>
              <dd className="font-display text-[36px] font-extrabold leading-none text-gold-dark tnum">{kes(total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-dim">Hold in escrow now (30%)</dt>
              <dd className="font-bold tnum">{kes(deposit)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-dim">After weighing</dt>
              <dd className="font-semibold tnum">{kes(total - deposit)}</dd>
            </div>
          </dl>
          {error && (
            <p role="alert" className="mt-3 rounded-lg bg-cream px-3 py-2 text-xs font-semibold text-gold-dark">
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={placeOrder}
            disabled={busy}
            className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 text-sm font-extrabold text-black shadow transition hover:bg-gold-bright disabled:opacity-50"
          >
            {busy && <Spinner />} {busy ? 'Placing order…' : `Place order · hold ${kes(deposit)} →`}
          </button>
          <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-snug text-dim">
            <ShieldCheck size={14} className="mt-0.5 shrink-0 text-leaf" /> Prototype checkout — no real M-Pesa prompt and no
            money moves. Buyer type: {buyerType}.
          </p>
        </aside>
      </div>
    </div>
  );
}
