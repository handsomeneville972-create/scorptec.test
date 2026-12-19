import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BadgeCheck, ClipboardList, MapPin, Pencil, Trash2, Wallet } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { COUNTIES } from '../lib/catalog';
import { kes, orderTitle } from '../lib/format';
import type { Order, OrderStatus } from '../lib/types';
import ProductCard from '../components/ProductCard';
import { ErrorCard, Spinner, StatusChip } from '../components/ui';

const ORDER_TABS: Array<{ id: 'all' | OrderStatus; label: string }> = [
  { id: 'all', label: 'All orders' },
  { id: 'to_pay', label: 'To Pay' },
  { id: 'to_drop', label: 'To Drop Off' },
  { id: 'to_confirm', label: 'To Confirm' },
  { id: 'completed', label: 'Completed' },
];

const ACTION_LABEL: Record<OrderStatus, string> = {
  to_pay: 'Pay into escrow →',
  to_drop: 'Weigh at hub →',
  to_confirm: 'Confirm & complete →',
  completed: 'View order',
};

export default function Yard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile, listings, refreshListings, refreshProfile } = useShop();
  const { notify } = useToast();
  const ordersRef = useRef<HTMLElement>(null);
  const listingsRef = useRef<HTMLElement>(null);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'all' | OrderStatus>('all');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', storeName: '', county: 'Kiambu', phone: '' });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setOrders(await api.orders());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load your orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    if (profile) {
      setForm({ name: profile.name, storeName: profile.storeName, county: profile.county, phone: profile.phone });
    }
  }, [profile]);

  const wantedTab = searchParams.get('tab');
  useEffect(() => {
    if (wantedTab === 'orders') {
      window.setTimeout(() => ordersRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    }
    if (wantedTab === 'listings') {
      window.setTimeout(() => listingsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    }
  }, [wantedTab]);

  const mine = listings.filter((l) => l.isUserUpload);

  const sum = (list: Order[]) => list.reduce((a, o) => a + (o.adjustedTotal ?? o.total), 0);
  const byStatus = (s: OrderStatus) => orders.filter((o) => o.status === s);
  const toPay = byStatus('to_pay');
  const toDrop = byStatus('to_drop');
  const toConfirm = byStatus('to_confirm');
  const completed = byStatus('completed');
  const pendingEscrow = sum(toDrop);
  const readyToPick = sum(toConfirm);
  const paidOut = sum(completed);
  const shown = tab === 'all' ? orders : orders.filter((o) => o.status === tab);

  const deleteListing = async (id: number) => {
    setDeleting(id);
    try {
      await api.deleteListing(id);
      await refreshListings();
      notify('Listing deleted — it is gone from the Market and My Yard.');
      setConfirmDelete(null);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not delete the listing.', 'error');
    } finally {
      setDeleting(null);
    }
  };

  const saveProfile = async () => {
    if (!form.name.trim() || !form.storeName.trim()) {
      notify('Name and store name are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.updateProfile({
        name: form.name.trim(),
        storeName: form.storeName.trim(),
        county: form.county,
        phone: form.phone.trim(),
      });
      await Promise.all([refreshProfile(), refreshListings()]);
      notify('Yard profile saved.');
      setEditing(false);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not save the profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-3 pb-8 sm:px-4">
      {/* HERO */}
      <section className="mt-3 overflow-hidden rounded-lg bg-night text-[#F3EAD2] shadow-sm">
        <div className="flex flex-wrap items-center gap-4 bg-gradient-to-r from-night via-night to-[#2A2210] p-5">
          <img
            src={profile?.avatar || '/images/farmer2.jpg'}
            alt={profile ? `${profile.name}, farmer in ${profile.county}` : 'Farmer'}
            className="h-16 w-16 rounded-full border-2 border-gold object-cover"
          />
          <div className="min-w-0">
            <h1 className="flex items-center gap-1.5 font-display text-[30px] font-extrabold uppercase leading-none tracking-wide">
              My Yard — {profile?.name ?? '…'} <BadgeCheck size={20} className="shrink-0 text-gold-bright" />
            </h1>
            <p className="mt-1 text-[13px] text-[#D8CCAA]">
              {profile?.storeName ?? '…'} · {profile?.county ?? '…'} · {profile?.phone ?? '…'} ·{' '}
              {profile ? profile.rating.toFixed(1) : '—'} store rating
            </p>
          </div>
          <div className="ml-auto flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate('/sell')}
              className="rounded-full bg-gold px-4 py-2 text-[13px] font-extrabold text-black transition hover:bg-gold-bright"
            >
              + Upload product
            </button>
            {profile?.storeSlug && (
              <button
                type="button"
                onClick={() => navigate(`/store/${profile.storeSlug}`)}
                className="rounded-full border border-white/60 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-white/10"
              >
                View my store
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/live')}
              className="rounded-full border border-white/60 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-white/10"
            >
              Live Floor
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 divide-x divide-white/15 border-t border-white/10 bg-black/30 text-center sm:grid-cols-4">
          {[
            [mine.length.toLocaleString(), 'Listings live'],
            [kes(paidOut), 'Paid out all time'],
            [kes(readyToPick), 'Ready to pick'],
            [`${profile ? profile.rating.toFixed(1) : '—'} / 5`, 'Store rating'],
          ].map(([v, l]) => (
            <div key={l} className="px-2 py-3">
              <p className="truncate font-display text-xl font-extrabold leading-none text-gold-bright tnum sm:text-2xl">{v}</p>
              <p className="mt-1 text-[11px] text-white/70">{l}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-3 grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          {/* ORDERS */}
          <section ref={ordersRef} className="scroll-mt-48 rounded-lg bg-white p-4 shadow-sm" aria-label="My orders">
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold uppercase tracking-wide">
              <ClipboardList size={18} className="text-gold-dark" /> My orders
            </h2>
            <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto" role="tablist" aria-label="Order status">
              {ORDER_TABS.map((t) => {
                const count = t.id === 'all' ? orders.length : orders.filter((o) => o.status === t.id).length;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === t.id}
                    onClick={() => setTab(t.id)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-bold transition ${
                      tab === t.id ? 'bg-night text-gold-bright' : 'bg-bone text-dim hover:text-gold-dark'
                    }`}
                  >
                    {t.label}
                    {count > 0 && (
                      <span
                        className={`ml-1.5 rounded-full px-1.5 font-mono text-[11px] ${
                          tab === t.id ? 'bg-gold text-black' : 'bg-gold/20 text-gold-dark'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {loading ? (
              <div className="mt-4 space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-3">
                    <div className="skeleton h-[72px] w-[72px] shrink-0 rounded-md" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-3 w-3/4 rounded" />
                      <div className="skeleton h-3 w-1/2 rounded" />
                      <div className="skeleton h-5 w-24 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="mt-3">
                <ErrorCard message={error} onRetry={loadOrders} />
              </div>
            ) : shown.length === 0 ? (
              <p className="py-10 text-center text-sm text-dim">
                {tab === 'all'
                  ? 'No orders yet. When you buy or sell, everything shows up here.'
                  : 'No orders in this tab yet.'}
              </p>
            ) : (
              <div className="mt-1">
                {shown.map((o) => (
                  <article key={o.id} className="flex gap-3 border-b border-line/70 py-3.5 last:border-0">
                    <img
                      src={o.items[0]?.image || '/images/weigh.jpg'}
                      alt=""
                      className="h-[72px] w-[72px] shrink-0 rounded-md object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="clamp2 text-[13px] font-semibold leading-snug">{orderTitle(o)}</p>
                      <p className="mt-0.5 text-xs text-dim">
                        {o.buyerType} · {o.hub} · {o.orderNo}
                      </p>
                      {o.status === 'to_drop' && o.dropOffPlace && (
                        <p className="mt-1 flex items-start gap-1 text-[11px] font-semibold leading-snug text-[#8A4B00]">
                          <MapPin size={12} className="mt-0.5 shrink-0" /> Drop at {o.dropOffPlace} · {o.dropOffTime}
                        </p>
                      )}
                      <div className="mt-1.5">
                        <StatusChip status={o.status} />
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[11px] text-dim">
                        {o.status === 'to_confirm'
                          ? 'Ready to pick'
                          : o.status === 'completed'
                            ? 'Paid out'
                            : o.status === 'to_pay'
                              ? 'Total est.'
                              : 'In escrow'}
                      </p>
                      <p className="font-display text-2xl font-extrabold leading-tight text-gold-dark tnum">
                        {kes(o.adjustedTotal ?? o.total)}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate(`/orders/${o.id}`)}
                        className="mt-1.5 rounded-full bg-night px-3 py-1.5 text-[11px] font-extrabold text-gold-bright transition hover:bg-night2"
                      >
                        {ACTION_LABEL[o.status]}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* MY LISTINGS */}
          <section ref={listingsRef} className="scroll-mt-48" aria-label="My listings">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold uppercase tracking-wide">My listings ({mine.length})</h2>
              <button
                type="button"
                onClick={() => navigate('/sell')}
                className="text-xs font-bold text-gold-dark hover:underline"
              >
                Upload a batch →
              </button>
            </div>
            {mine.length === 0 ? (
              <div className="mt-2 rounded-lg bg-white px-4 py-8 text-center shadow-sm">
                <p className="text-sm text-dim">
                  Nothing in the yard yet. Upload your first batch and it appears here and in the Market instantly.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/sell')}
                  className="mt-3 rounded-full bg-gold px-5 py-2.5 text-[13px] font-extrabold text-black hover:bg-gold-bright"
                >
                  + Upload your first batch
                </button>
              </div>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {mine.map((l) => (
                  <div key={l.id} className="flex flex-col gap-1.5">
                    <ProductCard l={l} />
                    {confirmDelete === l.id ? (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => deleteListing(l.id)}
                          disabled={deleting === l.id}
                          className="flex flex-1 items-center justify-center gap-1 rounded-full bg-flash py-1.5 text-[11px] font-bold text-white disabled:opacity-50"
                        >
                          {deleting === l.id ? <Spinner className="h-3 w-3" /> : <Trash2 size={12} />} Tap to confirm delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(null)}
                          className="rounded-full border border-line px-3 py-1.5 text-[11px] font-bold text-dim"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(l.id)}
                        className="inline-flex items-center justify-center gap-1 rounded-full border border-flash/50 bg-white py-1.5 text-[11px] font-bold text-flash transition hover:bg-[#FDECEC]"
                      >
                        <Trash2 size={12} /> Delete my listing
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* BATCHES */}
          <section aria-label="My animals and batches">
            <h2 className="font-display text-xl font-extrabold uppercase tracking-wide">Animals & batches</h2>
            {mine.length === 0 ? (
              <p className="mt-2 rounded-lg bg-white px-4 py-6 text-center text-sm text-dim shadow-sm">
                Each upload becomes a batch here — quantity, age, average weight and ready date at a glance.
              </p>
            ) : (
              <div className="mt-2 overflow-x-auto rounded-lg bg-white shadow-sm">
                <table className="w-full min-w-[600px] text-left text-[12.5px]">
                  <thead className="border-b border-line bg-bone text-[11px] uppercase tracking-wide text-dim">
                    <tr>
                      <th className="px-3 py-2.5 font-bold">Batch</th>
                      <th className="px-3 py-2.5 font-bold">Qty</th>
                      <th className="px-3 py-2.5 font-bold">Avg kg</th>
                      <th className="px-3 py-2.5 font-bold">Age</th>
                      <th className="px-3 py-2.5 font-bold">Ready</th>
                      <th className="px-3 py-2.5 font-bold">Price</th>
                      <th className="px-3 py-2.5 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mine.map((l) => (
                      <tr key={l.id} className="border-b border-line/60 last:border-0">
                        <td className="px-3 py-2.5">
                          <span className="block font-semibold">{l.breed}</span>
                          <span className="block text-[11px] text-dim">
                            {l.location} · {l.hub}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 tnum">{l.qty.toLocaleString()}</td>
                        <td className="px-3 py-2.5 tnum">{l.avgKg ? `${l.avgKg}kg` : '—'}</td>
                        <td className="px-3 py-2.5">{l.age || '—'}</td>
                        <td className="px-3 py-2.5">{l.readyDate}</td>
                        <td className="px-3 py-2.5 font-semibold text-gold-dark tnum">
                          {kes(l.price)} / {l.unit}
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="rounded bg-[#E8F6EE] px-1.5 py-0.5 text-[11px] font-bold text-leaf">
                            Live in Market
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <aside className="space-y-3 lg:sticky lg:top-44">
          <div className="rounded-lg bg-white p-4 shadow-sm">
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold uppercase tracking-wide">
              <Wallet size={18} className="text-gold-dark" /> Wallet
            </h2>
            <p className="mt-3 text-[11px] font-bold uppercase tracking-wide text-dim">Pending in escrow</p>
            <p className="font-display text-[42px] font-extrabold leading-none text-gold-dark tnum">{kes(pendingEscrow)}</p>
            <p className="mt-1 text-xs text-dim">
              {toDrop.length} order{toDrop.length === 1 ? '' : 's'} paid, waiting for drop-off & weighing
            </p>
            <div className="mt-3 space-y-2 border-t border-line pt-3 text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-dim">Money ready to pick</span>
                <span className="font-display text-xl font-extrabold text-leaf tnum">{kes(readyToPick)}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-dim">Paid out (completed)</span>
                <span className="font-bold tnum">{kes(paidOut)}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-dim">To pay (buyer)</span>
                <span className="font-bold tnum">{kes(sum(toPay))}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setTab('to_drop');
                ordersRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="mt-3.5 w-full rounded-full border-2 border-gold py-2.5 text-[13px] font-extrabold text-gold-dark transition hover:bg-cream"
            >
              See drop-offs to make →
            </button>
          </div>

          <div className="rounded-lg bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-extrabold">Yard profile</h2>
              {!editing && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="ml-auto inline-flex items-center gap-1 rounded-full border border-gold px-3 py-1.5 text-xs font-extrabold text-gold-dark hover:bg-cream"
                >
                  <Pencil size={12} /> Edit profile
                </button>
              )}
            </div>
            {editing ? (
              <div className="mt-3 space-y-3">
                <label className="block">
                  <span className="text-xs font-bold text-dim">Your name</span>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-dim">Store name</span>
                  <input
                    value={form.storeName}
                    onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-dim">County</span>
                  <select
                    value={form.county}
                    onChange={(e) => setForm({ ...form, county: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm"
                  >
                    {COUNTIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-dim">Phone label (placeholder — no OTP yet)</span>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-sm"
                  />
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={saveProfile}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-full bg-night px-5 py-2 text-[13px] font-extrabold text-gold-bright disabled:opacity-50"
                  >
                    {saving && <Spinner className="h-3 w-3" />} {saving ? 'Saving…' : 'Save profile'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      if (profile) {
                        setForm({ name: profile.name, storeName: profile.storeName, county: profile.county, phone: profile.phone });
                      }
                    }}
                    className="rounded-full border border-line px-5 py-2 text-[13px] font-bold text-dim"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="mt-2 text-[13px] text-dim">
                  {profile?.name} · {profile?.storeName} · {profile?.county} County · {profile?.phone}
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-dim">
                  Prototype profile saved to the database — phone-number placeholder only, no OTP yet. Real auth can be added
                  later.
                </p>
              </>
            )}
          </div>

          <div className="rounded-lg bg-white p-4 shadow-sm">
            <p className="text-[13px] leading-relaxed text-dim">
              “I used to wait for a broker to name my price. Now the scale names it, and the whole yard can see.”
              <span className="mt-1 block font-bold text-ink">— Wanjiru M., Kiambu</span>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
