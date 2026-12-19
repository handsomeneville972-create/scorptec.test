import supabase, { hasSupabase } from './db-client.js';
import demo from './_demo-data.js';

const SPECIES = ['CHICHO', 'GIGO', 'DIDO', 'TITO', 'EGGS', 'CHICKS', 'CUTS'];

const mapStore = (s) => s ? {
  id: s.id, slug: s.slug, name: s.name, ownerName: s.owner_name, county: s.county, location: s.location,
  phone: s.phone, rating: Number(s.rating), sold: s.sold, verified: !!s.verified, founding: !!s.founding,
  official: !!s.official, since: s.since, bio: s.bio, avatar: s.avatar, cover: s.cover,
} : null;

const mapListing = (r) => {
  const badges = [];
  if (r.choice) badges.push('choice');
  if (r.official) badges.push('official');
  if (r.founding) badges.push('founding');
  return {
    id: r.id, species: r.species, breed: r.breed, title: r.title, qty: r.qty,
    avgKg: r.avg_kg === null || r.avg_kg === undefined ? null : Number(r.avg_kg),
    price: Number(r.price), unit: r.unit,
    oldPrice: r.old_price === null || r.old_price === undefined ? null : Number(r.old_price),
    discount: r.discount ?? 0, location: r.location, county: r.county, hub: r.hub,
    readyDate: r.ready_date, age: r.age, details: r.details, variant: r.variant,
    image: r.image, gallery: Array.isArray(r.gallery) ? r.gallery : [],
    rating: Number(r.rating), sold: r.sold, badges, flash: !!r.flash, choice: !!r.choice,
    official: !!r.official, founding: !!r.founding, storeId: r.store_id, store: mapStore(r.stores),
    intents: Array.isArray(r.intents) ? r.intents : [], isUserUpload: !!r.is_user_upload,
    status: r.status, createdAt: r.created_at,
  };
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (!hasSupabase) {
    if (req.method === 'GET') return res.status(200).json(demo.getListings());
    if (req.method === 'POST') {
      const r = demo.createListing(req.body || {});
      return res.status(r.status).json(r.body);
    }
    if (req.method === 'DELETE') {
      const r = demo.deleteListing(req.query.id || (req.body && req.body.id));
      return res.status(r.status).json(r.body);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('listings')
        .select('*, stores(*)')
        .eq('status', 'active')
        .order('sort_order', { ascending: true })
        .order('id', { ascending: false });
      if (error) throw error;
      return res.status(200).json((data || []).map(mapListing));
    }

    if (req.method === 'POST') {
      const b = req.body || {};
      const species = String(b.species || '').toUpperCase();
      if (!SPECIES.includes(species)) return res.status(400).json({ error: 'Choose a valid species section.' });
      const title = String(b.title || '').trim();
      if (title.length < 8) return res.status(400).json({ error: 'Give the listing a descriptive title.' });
      const price = Number(b.price);
      const qty = Math.round(Number(b.qty));
      if (!(price > 0)) return res.status(400).json({ error: 'Enter a price above zero.' });
      if (!(qty >= 1)) return res.status(400).json({ error: 'Enter a quantity of at least 1.' });
      const unit = String(b.unit || '').trim();
      if (!unit) return res.status(400).json({ error: 'Unit is required.' });
      const storeId = Number(b.storeId);
      if (!storeId) return res.status(400).json({ error: 'Seller store is missing. Reload and try again.' });
      const { data: store, error: se } = await supabase.from('stores').select('id').eq('id', storeId).single();
      if (se || !store) return res.status(400).json({ error: 'Seller store not found.' });

      const avgKg = b.avgKg === null || b.avgKg === undefined || b.avgKg === '' ? null : Number(b.avgKg);
      if (avgKg !== null && !(avgKg > 0)) return res.status(400).json({ error: 'Average weight must be above zero.' });

      const suggested = Number(b.suggestedRate) || 0;
      let discount = 0;
      let oldPrice = null;
      let flash = false;
      if (suggested > price) {
        discount = Math.max(1, Math.round((1 - price / suggested) * 100));
        oldPrice = suggested;
        flash = discount >= 8;
      }

      const row = {
        species, breed: String(b.breed || title).slice(0, 120), title: title.slice(0, 220), qty,
        avg_kg: avgKg, price, unit: unit.slice(0, 30), old_price: oldPrice, discount,
        location: String(b.location || 'Kiambu').slice(0, 80), county: String(b.county || 'Kiambu').slice(0, 60),
        hub: String(b.hub || 'Kiambu hub').slice(0, 60), ready_date: String(b.readyDate || 'Now').slice(0, 30),
        age: String(b.age || '').slice(0, 40), details: String(b.details || '').slice(0, 400),
        variant: String(b.variant || 'live').slice(0, 20), image: String(b.image || '/images/weigh.jpg').slice(0, 400),
        gallery: Array.isArray(b.gallery) ? b.gallery.slice(0, 6).map(String) : [],
        rating: 5.0, sold: 0, flash, choice: true, official: false, founding: true,
        store_id: storeId, intents: Array.isArray(b.intents) ? b.intents : [],
        is_user_upload: true, status: 'active', sort_order: 0,
      };

      const { data, error } = await supabase.from('listings').insert(row).select('*, stores(*)').single();
      if (error) throw error;
      return res.status(201).json(mapListing(data));
    }

    if (req.method === 'DELETE') {
      const id = Number(req.query.id || (req.body && req.body.id));
      if (!id) return res.status(400).json({ error: 'Listing id is required.' });
      const { data: row, error } = await supabase.from('listings').select('id, is_user_upload').eq('id', id).single();
      if (error || !row) return res.status(404).json({ error: 'Listing not found.' });
      if (!row.is_user_upload) return res.status(403).json({ error: 'Only your own uploads can be deleted.' });
      const { error: de } = await supabase.from('listings').delete().eq('id', id);
      if (de) throw de;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message || 'Something went wrong.' });
  }
}
