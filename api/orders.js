import supabase, { hasSupabase } from './db-client.js';
import demo from './_demo-data.js';

const HUBS = ['Kiambu hub', 'Ruiru hub', 'Thika hub', 'Limuru hub', 'Naivasha hub', 'Kajiado hub', 'Athi River hub'];
const BUYER_TYPES = ['Occasion', 'Broker', 'Hotel & Large Buyer', 'Home'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const round = (n) => Math.round(Number(n) || 0);
const isKg = (unit) => typeof unit === 'string' && unit.startsWith('kg');
const fmt = (n) => Math.round(Number(n) || 0).toLocaleString('en-KE');
const lineEst = (it) => (isKg(it.unit) ? it.unitPrice * (Number(it.avgKg) || 0) * it.qty : it.unitPrice * it.qty);

function nairobiNow() {
  return new Date(Date.now() + 3 * 3600 * 1000);
}
function stamp() {
  const d = nairobiNow();
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} · ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}
function nextMorning() {
  const d = nairobiNow();
  d.setUTCDate(d.getUTCDate() + 1);
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} · 07:00`;
}

const STEP_DEFS = [
  ['paid', 'Paid into escrow'],
  ['dropoff', 'Drop-off instructed'],
  ['weighed', 'Weighed at hub'],
  ['payout', 'Money ready to pick'],
  ['completed', 'Completed'],
];

function buildTimeline(stage, info = {}) {
  return STEP_DEFS.map(([key, label], i) => ({
    key, label, note: info[key] || '', at: i < stage ? (info.at || '') : '', done: i < stage,
  }));
}

function mergeTimeline(prev, stage, info = {}) {
  const next = buildTimeline(stage, info);
  return next.map((step) => {
    const old = Array.isArray(prev) ? prev.find((p) => p.key === step.key) : null;
    if (step.done && old && old.done) {
      return { ...step, at: old.at || step.at, note: step.note || old.note || '' };
    }
    return step;
  });
}

const mapOrder = (r) => ({
  id: r.id, orderNo: r.order_no, buyerName: r.buyer_name, buyerPhone: r.buyer_phone, buyerType: r.buyer_type,
  hub: r.hub, items: Array.isArray(r.items) ? r.items : [], subtotal: Number(r.subtotal), coupon: Number(r.coupon),
  total: Number(r.total), status: r.status, dropOffPlace: r.drop_off_place, dropOffTime: r.drop_off_time,
  actualKg: r.actual_kg === null || r.actual_kg === undefined ? null : Number(r.actual_kg),
  adjustedTotal: r.adjusted_total === null || r.adjusted_total === undefined ? null : Number(r.adjusted_total),
  payoutStatus: r.payout_status,
  escrowDeposit: r.escrow_deposit === null || r.escrow_deposit === undefined ? null : Number(r.escrow_deposit),
  timeline: Array.isArray(r.timeline) ? r.timeline : [], createdAt: r.created_at, updatedAt: r.updated_at,
});

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (!hasSupabase) {
    if (req.method === 'GET') {
      const id = Number(req.query.id);
      if (id) {
        const r = demo.getOrder(id);
        return res.status(r.status).json(r.body);
      }
      return res.status(200).json(demo.getOrders());
    }
    if (req.method === 'POST') {
      const r = demo.createOrder(req.body || {});
      return res.status(r.status).json(r.body);
    }
    if (req.method === 'PUT') {
      const r = demo.updateOrder(req.body || {});
      return res.status(r.status).json(r.body);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    if (req.method === 'GET') {
      const id = Number(req.query.id);
      if (id) {
        const { data, error } = await supabase.from('orders').select('*').eq('id', id).single();
        if (error || !data) return res.status(404).json({ error: 'Order not found.' });
        return res.status(200).json(mapOrder(data));
      }
      const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).order('id', { ascending: false });
      if (error) throw error;
      return res.status(200).json((data || []).map(mapOrder));
    }

    if (req.method === 'POST') {
      const b = req.body || {};
      const rawItems = Array.isArray(b.items) ? b.items : [];
      if (!rawItems.length) return res.status(400).json({ error: 'Your cart is empty.' });
      const phone = String(b.buyerPhone || '');
      if (phone.replace(/\D/g, '').length < 9) return res.status(400).json({ error: 'Enter a phone number with at least 9 digits.' });
      const buyerName = String(b.buyerName || '').trim();
      if (buyerName.length < 2) return res.status(400).json({ error: 'Tell us who is buying.' });
      const hub = HUBS.includes(b.hub) ? b.hub : HUBS[0];
      const buyerType = BUYER_TYPES.includes(b.buyerType) ? b.buyerType : 'Home';

      const items = rawItems.map((it) => {
        const qty = Math.max(1, round(it.qty) || 1);
        const unit = String(it.unit || 'bird');
        const avgKg = it.avgKg === null || it.avgKg === undefined ? null : Number(it.avgKg);
        return {
          listingId: it.listingId ?? null, title: String(it.title || 'Listing').slice(0, 220),
          breed: String(it.breed || '').slice(0, 120), species: String(it.species || 'CHICHO'),
          image: String(it.image || '/images/weigh.jpg').slice(0, 400), variant: String(it.variant || 'As listed').slice(0, 60),
          qty, unit: unit.slice(0, 30), unitPrice: Math.max(1, round(it.unitPrice)), avgKg,
          estKg: isKg(unit) ? Math.round((avgKg || 0) * qty * 10) / 10 : null,
          storeName: String(it.storeName || '').slice(0, 80), storeId: it.storeId ?? null,
          location: String(it.location || '').slice(0, 80),
        };
      });

      const subtotal = round(items.reduce((a, it) => a + lineEst(it), 0));
      const coupon = Math.min(round(b.coupon), subtotal >= 2000 ? 300 : 0);
      const total = Math.max(0, subtotal - coupon);

      const row = {
        order_no: '', buyer_name: buyerName.slice(0, 80), buyer_phone: phone.slice(0, 30), buyer_type: buyerType, hub,
        items, subtotal, coupon, total, status: 'to_pay', drop_off_place: null, drop_off_time: null,
        actual_kg: null, adjusted_total: null, payout_status: 'pending', escrow_deposit: null, timeline: buildTimeline(0),
      };
      const { data, error } = await supabase.from('orders').insert(row).select().single();
      if (error) throw error;
      const { data: updated, error: e2 } = await supabase.from('orders').update({ order_no: `CH-${1000 + data.id}` }).eq('id', data.id).select().single();
      if (e2) throw e2;
      return res.status(201).json(mapOrder(updated));
    }

    if (req.method === 'PUT') {
      const { id, action, weights } = req.body || {};
      const orderId = Number(id);
      if (!orderId) return res.status(400).json({ error: 'Order id is required.' });
      const { data: row, error } = await supabase.from('orders').select('*').eq('id', orderId).single();
      if (error || !row) return res.status(404).json({ error: 'Order not found.' });
      const items = Array.isArray(row.items) ? row.items : [];
      const now = stamp();
      let patch = null;

      if (action === 'pay') {
        if (row.status !== 'to_pay') return res.status(400).json({ error: 'This order is already past payment.' });
        const deposit = round(Number(row.total) * 0.3);
        const dropOffPlace = `${row.hub} — CHICHO weighing bay, Gate B`;
        const dropOffTime = nextMorning();
        const qty = items.reduce((a, it) => a + (it.qty || 0), 0);
        patch = {
          status: 'to_drop', payout_status: 'held', escrow_deposit: deposit, drop_off_place: dropOffPlace, drop_off_time: dropOffTime,
          timeline: mergeTimeline(row.timeline, 2, {
            at: now,
            paid: `KES ${fmt(deposit)} held in escrow — 30% deposit (placeholder, no real money moved).`,
            dropoff: `Drop at ${row.hub}, ${dropOffTime}. Bring ${qty} head in crates and quote ${row.order_no}.`,
          }),
        };
      } else if (action === 'weigh') {
        if (row.status !== 'to_drop') return res.status(400).json({ error: 'This order is not awaiting drop-off.' });
        const list = Array.isArray(weights) ? weights : [];
        let adjusted = 0;
        let actualTotal = 0;
        let anyKg = false;
        items.forEach((it, i) => {
          if (isKg(it.unit)) {
            anyKg = true;
            const w = Number(list[i]);
            const kg = w > 0 ? w : (Number(it.avgKg) || 0) * (it.qty || 1);
            actualTotal += kg;
            adjusted += it.unitPrice * kg;
          } else {
            adjusted += it.unitPrice * (it.qty || 1);
          }
        });
        const adjustedTotal = Math.max(0, round(adjusted - (Number(row.coupon) || 0)));
        const estTotal = Number(row.total) || 0;
        const diff = adjustedTotal - estTotal;
        const diffNote = diff === 0 ? 'No change to the estimate.' : diff < 0 ? `Short weight — KES ${fmt(Math.abs(diff))} refunded to the buyer.` : `Over weight — buyer tops up KES ${fmt(diff)}.`;
        const estKgTotal = items.reduce((a, it) => a + (Number(it.estKg) || 0), 0);
        const qty = items.reduce((a, it) => a + (it.qty || 0), 0);
        const actualKg = anyKg ? Math.round(actualTotal * 10) / 10 : null;
        patch = {
          status: 'to_confirm', payout_status: 'ready', actual_kg: actualKg, adjusted_total: adjustedTotal,
          timeline: mergeTimeline(row.timeline, 4, {
            at: now,
            weighed: anyKg
              ? `Scale read ${actualKg}kg against ${estKgTotal}kg estimated. ${diffNote}`
              : `Count verified at the hub — ${qty} units graded. ${diffNote}`,
            payout: `KES ${fmt(adjustedTotal)} ready to pick at ${row.hub}. Show order ${row.order_no} at the payout desk.`,
          }),
        };
      } else if (action === 'complete') {
        if (row.status !== 'to_confirm') return res.status(400).json({ error: 'This order is not awaiting confirmation.' });
        const paid = Number(row.adjusted_total ?? row.total) || 0;
        patch = {
          status: 'completed', payout_status: 'picked',
          timeline: mergeTimeline(row.timeline, 5, {
            at: now,
            completed: `Buyer confirmed. KES ${fmt(paid)} picked by the seller.`,
          }),
        };
      }

      if (!patch) return res.status(400).json({ error: 'Unknown order action.' });
      patch.updated_at = new Date().toISOString();
      const { data: updated, error: e2 } = await supabase.from('orders').update(patch).eq('id', orderId).select().single();
      if (e2) throw e2;
      return res.status(200).json(mapOrder(updated));
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message || 'Something went wrong.' });
  }
}
