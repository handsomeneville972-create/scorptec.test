import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, MapPin, RotateCcw, Scale, ShieldCheck, Wallet } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { isKgUnit, kes, orderQty, orderTitle } from '../lib/format';
import type { Order } from '../lib/types';
import OrderTimeline from '../components/OrderTimeline';
import { EmptyState, ErrorCard, Spinner, StatusChip } from '../components/ui';

const PAYOUT_LABEL: Record<string, string> = {
  pending: 'Pending payment',
  held: 'Held in escrow',
  ready: 'Ready to pick',
  picked: 'Picked up',
};

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const justPlaced = Boolean((location.state as { justPlaced?: boolean } | null)?.justPlaced);
  const { listings, addToCart } = useShop();
  const { notify } = useToast();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [weights, setWeights] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [weighError, setWeighError] = useState('');

  const load = useCallback(async () => {
    const idNum = Number(id);
    if (!idNum) {
      setError('Order not found.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const o = await api.order(idNum);
      setOrder(o);
      const w: Record<number, string> = {};
      o.items.forEach((it, i) => {
        if (isKgUnit(it.unit)) {
          w[i] = String(it.estKg ?? Math.round((it.avgKg ?? 0) * it.qty * 10) / 10);
        }
      });
      setWeights(w);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load this order.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const preview = useMemo(() => {
    if (!order) return { adjusted: 0, actualKg: 0, anyKg: false };
    let adjusted = 0;
    let actualKg = 0;
    let anyKg = false;
    order.items.forEach((it, i) => {
      if (isKgUnit(it.unit)) {
        anyKg = true;
        const entered = Number(weights[i]);
        const kg = entered > 0 ? entered : it.estKg ?? 0;
        actualKg += kg;
        adjusted += it.unitPrice * kg;
      } else {
        adjusted += it.unitPrice * it.qty;
      }
    });
    return { adjusted: Math.max(0, Math.round(adjusted - order.coupon)), actualKg: Math.round(actualKg * 10) / 10, anyKg };
  }, [order, weights]);

  const act = async (action: 'pay' | 'weigh' | 'complete') => {
    if (!order || busy) return;
    setWeighError('');
    if (action === 'weigh') {
      for (let i = 0; i < order.items.length; i++) {
        const it = order.items[i];
        if (isKgUnit(it.unit)) {
          const w = Number(weights[i]);
          const est = it.estKg ?? 0;
          if (!(w > 0)) {
            setWeighError(`Enter the actual weight for ${it.breed}.`);
            return;
          }
          if (est > 0 && w > est * 2.5) {
            setWeighError(`That weight looks wrong for ${it.breed} — check the scale reading.`);
            return;
          }
        }
      }
    }
    setBusy(action);
    try {
      const payload: Record<string, unknown> = { id: order.id, action };
      if (action === 'weigh') {
        payload.weights = order.items.map((it, i) => (isKgUnit(it.unit) ? Number(weights[i]) : undefined));
      }
      const updated = await api.updateOrder(payload);
      setOrder(updated);
      if (action === 'pay') notify('Paid into escrow (placeholder). Drop-off instructions are ready.');
      if (action === 'weigh') notify(`Weighed at hub — ${kes(updated.adjustedTotal ?? updated.total)} is ready to pick.`);
      if (action === 'complete') notify('Order completed. Payout picked.');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not update the order. Try again.', 'error');
    } finally {
      setBusy(null);
    }
  };

  const orderAgain = () => {
    if (!order) return;
    let added = 0;
    order.items.forEach((it) => {
      const listing = listings.find((l) => l.id === it.listingId);
      if (listing) {
        addToCart(listing, it.qty, { name: it.variant, adj: it.unitPrice - listing.price }, { silent: true });
        added += 1;
      }
    });
    if (added > 0) {
      notify(`${added} item${added === 1 ? '' : 's'} added back to your cart.`);
      navigate('/cart');
    } else {
      notify('Those listings are no longer in the market.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1100px] px-3 py-6 sm:px-4">
        <div className="skeleton h-9 w-64 rounded" />
        <div className="skeleton mt-4 h-40 w-full rounded-lg" />
        <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="skeleton h-64 w-full rounded-lg" />
          <div className="skeleton h-64 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-[700px] px-3 py-8 sm:px-4">
        {error ? (
          <ErrorCard message={error} onRetry={load} />
        ) : (
          <EmptyState icon={<Scale size={40} />} title="Order not found" text="Check the link or head back to My Yard.">
            <button
              type="button"
              onClick={() => navigate('/yard')}
              className="rounded-full bg-gold px-5 py-2.5 text-[13px] font-extrabold text-black hover:bg-gold-bright"
            >
              My Yard
            </button>
          </EmptyState>
        )}
      </div>
    );
  }

  const estTotal = order.total;
  const shownTotal = order.adjustedTotal ?? order.total;
  const deposit = order.escrowDeposit ?? Math.round(order.total * 0.3);
  const diff = order.adjustedTotal !== null ? order.adjustedTotal - order.total : preview.adjusted - order.total;
  const placedDate = new Date(order.createdAt);
  const placedLabel = Number.isNaN(placedDate.getTime())
    ? ''
    : placedDate.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' });

  let actionPanel = null;
  if (order.status === 'to_pay') {
    actionPanel = (
      <section className="rounded-lg border-2 border-gold bg-cream p-4">
        <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold uppercase leading-none">
          <ShieldCheck size={20} className="text-gold-dark" /> Pay into escrow
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-dim">
          Hold <b className="text-ink">{kes(deposit)}</b> now (30% of {kes(order.total)}). The balance settles after the hub
          weighs your order. Once paid, the seller gets the drop-off place and time.
        </p>
        <button
          type="button"
          onClick={() => act('pay')}
          disabled={!!busy}
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-extrabold text-black shadow transition hover:bg-gold-bright disabled:opacity-50"
        >
          {busy === 'pay' && <Spinner />} {busy === 'pay' ? 'Holding…' : `Pay ${kes(deposit)} into escrow →`}
        </button>
        <p className="mt-2 text-[11px] text-dim">Placeholder checkout — no real M-Pesa prompt and no money moves.</p>
      </section>
    );
  } else if (order.status === 'to_drop') {
    actionPanel = (
      <>
        <section className="rounded-lg border border-[#EFC98A] bg-[#FFF9EF] p-4">
          <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold uppercase leading-none">
            <MapPin size={20} className="text-[#8A4B00]" /> Drop-off instructions
          </h2>
          <dl className="mt-3 grid gap-2.5 text-[13px] sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wide text-dim">Where</dt>
              <dd className="font-semibold">{order.dropOffPlace}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wide text-dim">When</dt>
              <dd className="font-semibold">{order.dropOffTime}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wide text-dim">Bring</dt>
              <dd className="font-semibold">
                {orderQty(order)} head in crates · quote {order.orderNo}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wide text-dim">Escrow held</dt>
              <dd className="font-semibold tnum">{kes(deposit)}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-lg bg-white p-4 shadow-sm">
          <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold uppercase leading-none">
            <Scale size={20} className="text-gold-dark" /> Hub weighing
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-dim">
            Calibrated scale at {order.hub}. Enter the true weight the scale reads — the total corrects to actual kg.
          </p>
          <div className="mt-3 space-y-2.5">
            {order.items.map((it, i) => (
              <div key={i} className="flex flex-wrap items-center gap-3 rounded-lg bg-bone p-3">
                <img src={it.image} alt="" className="h-12 w-12 rounded object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="clamp2 text-[13px] font-semibold leading-snug">{it.title}</p>
                  <p className="text-[11px] text-dim">
                    {it.variant} · x{it.qty} · {kes(it.unitPrice)} / {it.unit}
                    {it.estKg ? ` · est. ${it.estKg}kg` : ''}
                  </p>
                </div>
                {isKgUnit(it.unit) ? (
                  <label className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase text-dim">Actual kg</span>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={weights[i] ?? ''}
                      onChange={(e) => setWeights((w) => ({ ...w, [i]: e.target.value }))}
                      className="w-24 rounded-lg border border-gold bg-white px-2.5 py-2 text-right font-mono text-sm font-bold tnum"
                      aria-label={`Actual weight in kg for ${it.breed}`}
                    />
                  </label>
                ) : (
                  <span className="rounded bg-[#E8F6EE] px-2 py-1 text-[11px] font-bold text-leaf">
                    Count verified · {it.qty} {it.unit}
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-cream px-3 py-2.5">
            <span className="text-xs font-bold uppercase tracking-wide text-dim">Recalculated total</span>
            <span className="font-display text-[34px] font-extrabold leading-none text-gold-dark tnum">
              {kes(preview.adjusted)}
            </span>
          </div>
          <p
            className={`mt-1.5 text-xs font-semibold ${
              preview.adjusted === estTotal ? 'text-dim' : preview.adjusted < estTotal ? 'text-leaf' : 'text-gold-dark'
            }`}
          >
            {preview.adjusted === estTotal
              ? 'Same as the estimate.'
              : preview.adjusted < estTotal
                ? `Short weight — ${kes(estTotal - preview.adjusted)} refunded to the buyer.`
                : `Over weight — buyer tops up ${kes(preview.adjusted - estTotal)}.`}
          </p>
          {weighError && (
            <p role="alert" className="mt-2 rounded-lg bg-cream px-3 py-2 text-xs font-semibold text-gold-dark">
              {weighError}
            </p>
          )}
          <button
            type="button"
            onClick={() => act('weigh')}
            disabled={!!busy}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-night px-6 py-3 text-sm font-extrabold text-gold-bright shadow transition hover:bg-night2 disabled:opacity-50"
          >
            {busy === 'weigh' && <Spinner />} {busy === 'weigh' ? 'Weighing…' : 'Weigh at hub → money ready to pick'}
          </button>
        </section>
      </>
    );
  } else if (order.status === 'to_confirm') {
    actionPanel = (
      <section className="rounded-lg border-2 border-gold bg-cream p-4">
        <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold uppercase leading-none">
          <Wallet size={20} className="text-gold-dark" /> Money ready to pick
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-dim">
          Weighed at the hub{order.actualKg !== null ? ` — ${order.actualKg}kg on the scale` : ''}. The seller can collect{' '}
          <b className="text-ink">{kes(shownTotal)}</b> at {order.hub} with order {order.orderNo}.
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-[13px] sm:grid-cols-3">
          <div className="rounded-lg bg-white p-2.5">
            <dt className="text-[11px] text-dim">Estimated</dt>
            <dd className="font-mono font-bold tnum">{kes(order.total)}</dd>
          </div>
          <div className="rounded-lg bg-white p-2.5">
            <dt className="text-[11px] text-dim">Actual total</dt>
            <dd className="font-mono font-bold tnum">{kes(shownTotal)}</dd>
          </div>
          <div className="rounded-lg bg-white p-2.5">
            <dt className="text-[11px] text-dim">{diff <= 0 ? 'Refund to buyer' : 'Top-up from buyer'}</dt>
            <dd className="font-mono font-bold tnum">{diff === 0 ? '—' : kes(Math.abs(diff))}</dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={() => act('complete')}
          disabled={!!busy}
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-extrabold text-black shadow transition hover:bg-gold-bright disabled:opacity-50"
        >
          {busy === 'complete' && <Spinner />} {busy === 'complete' ? 'Completing…' : 'Buyer confirms & completes →'}
        </button>
      </section>
    );
  } else {
    actionPanel = (
      <section className="rounded-lg bg-night p-4 text-[#EDE3C8]">
        <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold uppercase leading-none text-gold-bright">
          <Check size={20} /> Completed
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[#CFC4A8]">
          Buyer confirmed. <b className="text-white">{kes(shownTotal)}</b> was picked by the seller at {order.hub}.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={orderAgain}
            className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-[13px] font-extrabold text-black hover:bg-gold-bright"
          >
            <RotateCcw size={14} /> Order again
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded-full border border-white/40 px-5 py-2.5 text-[13px] font-bold text-white hover:bg-white/10"
          >
            Back to Market
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-[1100px] px-3 pb-8 sm:px-4">
      <button
        type="button"
        onClick={() => navigate('/yard?tab=orders')}
        className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-dim hover:text-gold-dark"
      >
        <ArrowLeft size={14} /> My Yard orders
      </button>

      {justPlaced && (
        <p className="rise mt-3 rounded-lg border border-[#BFE6CF] bg-[#EAF7EF] px-3 py-2.5 text-[13px] font-medium text-[#0B5C33]">
          Order saved. Pay into escrow below and the farmer gets drop-off instructions right away.
        </p>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <h1 className="font-display text-[36px] font-extrabold uppercase leading-none tracking-wide">Order {order.orderNo}</h1>
        <StatusChip status={order.status} />
        <span className="text-xs text-dim">
          {placedLabel ? `Placed ${placedLabel} · ` : ''}
          {order.buyerType} · {order.hub}
        </span>
      </div>

      <section className="mt-3 rounded-lg bg-white p-4 shadow-sm">
        <h2 className="font-display text-xl font-extrabold uppercase tracking-wide">Order timeline</h2>
        <div className="mt-3">
          <OrderTimeline steps={order.timeline} />
        </div>
      </section>

      <div className="mt-3 grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          {actionPanel}

          <section className="rounded-lg bg-white p-4 shadow-sm">
            <h2 className="text-sm font-extrabold">Items ({orderQty(order)})</h2>
            {order.items.map((it, i) => (
              <div key={i} className="mt-3 flex gap-3 border-t border-line/70 pt-3 first:border-0">
                <img src={it.image} alt={it.breed} className="h-16 w-16 shrink-0 rounded-md object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="clamp2 text-[13px] font-medium leading-snug">{it.title}</p>
                  <p className="text-[11px] text-dim">
                    {it.variant} · x{it.qty} · {kes(it.unitPrice)} / {it.unit}
                    {it.estKg ? ` · est. ${it.estKg}kg` : ''}
                  </p>
                  <p className="text-[11px] text-dim">
                    {it.storeName} · {it.location}
                  </p>
                </div>
                <p className="font-display text-2xl font-extrabold leading-none text-gold-dark tnum">
                  {kes(isKgUnit(it.unit) ? it.unitPrice * (it.estKg ?? 0) : it.unitPrice * it.qty)}
                </p>
              </div>
            ))}
            {order.actualKg !== null && (
              <p className="mt-3 rounded-lg bg-bone px-3 py-2 text-xs text-dim">
                Settled on <b className="text-ink">{order.actualKg}kg</b> actual weight at the hub. Line totals above are the
                estimate; the adjusted total is in the summary.
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-44">
          <section className="rounded-lg bg-white p-4 shadow-sm">
            <h2 className="font-display text-xl font-extrabold uppercase tracking-wide">Order summary</h2>
            <dl className="mt-3 space-y-2 text-[13px]">
              <div className="flex justify-between">
                <dt className="text-dim">Subtotal (est.)</dt>
                <dd className="font-semibold tnum">{kes(order.subtotal)}</dd>
              </div>
              {order.coupon > 0 && (
                <div className="flex justify-between">
                  <dt className="text-dim">New user coupon</dt>
                  <dd className="font-semibold text-gold-dark tnum">− {kes(order.coupon)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-dim">Hub delivery</dt>
                <dd className="font-semibold text-leaf">FREE</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2">
                <dt className="text-dim">Total est.</dt>
                <dd className="font-semibold tnum">{kes(order.total)}</dd>
              </div>
              {order.adjustedTotal !== null && (
                <div className="flex justify-between">
                  <dt className="font-bold">Adjusted total</dt>
                  <dd className="font-bold text-gold-dark tnum">{kes(order.adjustedTotal)}</dd>
                </div>
              )}
              {order.escrowDeposit !== null && (
                <div className="flex justify-between">
                  <dt className="text-dim">Escrow deposit (30%)</dt>
                  <dd className="font-semibold tnum">{kes(order.escrowDeposit)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-dim">Payout status</dt>
                <dd className="font-semibold">{PAYOUT_LABEL[order.payoutStatus] ?? order.payoutStatus}</dd>
              </div>
            </dl>
            <p className="mt-3 border-t border-line pt-2.5 text-[11px] leading-snug text-dim">
              Buyer: {order.buyerName} · {order.buyerType} · {order.buyerPhone}
            </p>
            <p className="mt-1 text-[11px] leading-snug text-dim">
              {orderTitle(order)} · {order.hub}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
