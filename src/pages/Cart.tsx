import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ShoppingCart, TicketPercent, Trash2 } from 'lucide-react';
import { COUPON_MIN, useShop } from '../context/ShopContext';
import { isKgUnit, kes, lineEstimate } from '../lib/format';
import { EmptyState, QtyStepper } from '../components/ui';

export default function Cart() {
  const navigate = useNavigate();
  const { cart, setQty, removeFromCart, cartSubtotal, coupon, couponClaimed, claimCoupon, cartCount } = useShop();
  const total = Math.max(0, cartSubtotal - coupon);

  return (
    <div className="mx-auto max-w-[1100px] px-3 pb-8 sm:px-4">
      <h1 className="mt-4 font-display text-[36px] font-extrabold uppercase leading-none tracking-wide">
        Your Cart <span className="text-gold-dark">({cartCount})</span>
      </h1>

      {cart.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<ShoppingCart size={40} />}
            title="Your cart is empty"
            text="The yard is full though — chicken, goats, ducks, turkey, eggs and chicks, all weighed at the hub."
          >
            <button
              type="button"
              onClick={() => navigate('/')}
              className="rounded-full bg-gold px-5 py-2.5 text-[13px] font-extrabold text-black hover:bg-gold-bright"
            >
              Start shopping
            </button>
          </EmptyState>
        </div>
      ) : (
        <div className="mt-4 grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="overflow-hidden rounded-lg bg-white shadow-sm">
            {cart.map((i) => (
              <article key={i.key} className="flex gap-3 border-b border-line/70 p-3 last:border-0 sm:p-4">
                <button
                  type="button"
                  onClick={() => navigate(`/product/${i.listingId}`)}
                  className="shrink-0"
                  aria-label={`View ${i.title}`}
                >
                  <img src={i.image} alt={i.breed} className="h-20 w-20 rounded-md object-cover sm:h-24 sm:w-24" />
                </button>
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${i.listingId}`)}
                    className="clamp2 text-left text-[13px] font-semibold leading-snug hover:text-gold-dark"
                  >
                    {i.title}
                  </button>
                  <p className="mt-0.5 text-[11px] text-dim">
                    {i.variant} · {i.storeName} · {i.location}
                  </p>
                  <p className="mt-1 text-[11px] text-dim">
                    {kes(i.unitPrice)} / {i.unit}
                    {isKgUnit(i.unit) && i.avgKg ? ` · ${i.avgKg}kg avg` : ''}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <QtyStepper
                      value={i.qty}
                      min={1}
                      max={999}
                      onChange={(v) => setQty(i.key, v)}
                      size="sm"
                      label={i.breed}
                    />
                    <div className="flex items-center gap-3">
                      <span className="font-display text-2xl font-extrabold leading-none text-gold-dark tnum">
                        {kes(lineEstimate(i))}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(i.key)}
                        aria-label={`Remove ${i.breed} from cart`}
                        className="text-faint transition hover:text-flash"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
            <p className="flex items-start gap-1.5 border-t border-line bg-[#F7FBF8] px-4 py-3 text-xs font-medium text-leaf">
              <ShieldCheck size={15} className="mt-0.5 shrink-0" /> Escrow protected · free hub delivery · settles on true hub
              weight
            </p>
          </section>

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
            </dl>
            {couponClaimed && coupon === 0 && (
              <p className="mt-2 rounded bg-cream px-2.5 py-2 text-xs text-gold-dark">
                Add <b>{kes(COUPON_MIN - cartSubtotal)}</b> more to use your KES 300 coupon.
              </p>
            )}
            {!couponClaimed && (
              <button
                type="button"
                onClick={claimCoupon}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-gold-dark px-3 py-2 text-xs font-bold text-gold-dark transition hover:bg-cream"
              >
                <TicketPercent size={14} /> Claim KES 300 off 2,000+
              </button>
            )}
            <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3">
              <span className="text-sm font-extrabold">Total est.</span>
              <span className="font-display text-[36px] font-extrabold leading-none text-gold-dark tnum">{kes(total)}</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-3 w-full rounded-full bg-gold py-3.5 text-sm font-extrabold text-black shadow transition hover:bg-gold-bright"
            >
              Proceed to checkout →
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="mt-2 w-full rounded-full border border-line py-2.5 text-[13px] font-bold text-dim transition hover:border-gold/60 hover:text-gold-dark"
            >
              Continue shopping
            </button>
            <p className="mt-3 text-[11px] leading-snug text-dim">
              Final price settles on hub weight. Prototype checkout — no real M-Pesa prompt and no money moves.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
