import supabase, { hasSupabase } from './db-client.js';
import demo from './_demo-data.js';

const mapStore = (s) => s ? {
  id: s.id, slug: s.slug, name: s.name, ownerName: s.owner_name, county: s.county, location: s.location,
  phone: s.phone, rating: Number(s.rating), sold: s.sold, verified: !!s.verified, founding: !!s.founding,
  official: !!s.official, since: s.since, bio: s.bio, avatar: s.avatar, cover: s.cover,
} : null;

const mapProfile = (r) => ({
  id: r.id, name: r.name, storeName: r.store_name, county: r.county, phone: r.phone, avatar: r.avatar,
  storeId: r.store_id, storeSlug: r.stores ? r.stores.slug : null, couponClaimed: !!r.coupon_claimed,
  joined: r.joined, rating: r.stores ? Number(r.stores.rating) : 5.0, store: mapStore(r.stores),
});

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (!hasSupabase) {
    if (req.method === 'GET') return res.status(200).json(demo.getProfile());
    if (req.method === 'PUT') {
      const r = demo.updateProfile(req.body || {});
      return res.status(r.status).json(r.body);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('profiles').select('*, stores(*)').order('id', { ascending: true }).limit(1).single();
      if (error || !data) return res.status(404).json({ error: 'Profile not set up yet.' });
      return res.status(200).json(mapProfile(data));
    }

    if (req.method === 'PUT') {
      const b = req.body || {};
      const { data: row, error } = await supabase.from('profiles').select('*').order('id', { ascending: true }).limit(1).single();
      if (error || !row) return res.status(404).json({ error: 'Profile not found.' });

      const patch = {};
      if (typeof b.name === 'string' && b.name.trim()) patch.name = b.name.trim().slice(0, 80);
      if (typeof b.storeName === 'string' && b.storeName.trim()) patch.store_name = b.storeName.trim().slice(0, 80);
      if (typeof b.county === 'string' && b.county.trim()) patch.county = b.county.trim().slice(0, 60);
      if (typeof b.phone === 'string' && b.phone.trim()) patch.phone = b.phone.trim().slice(0, 30);
      if (typeof b.couponClaimed === 'boolean') patch.coupon_claimed = b.couponClaimed;
      if (!Object.keys(patch).length) return res.status(400).json({ error: 'Nothing to update.' });

      const { error: ue } = await supabase.from('profiles').update(patch).eq('id', row.id);
      if (ue) throw ue;

      if (row.store_id && (patch.store_name || patch.county)) {
        const sp = {};
        if (patch.store_name) sp.name = patch.store_name;
        if (patch.county) { sp.county = patch.county; sp.location = patch.county; }
        await supabase.from('stores').update(sp).eq('id', row.store_id);
      }

      const { data: full, error: e2 } = await supabase.from('profiles').select('*, stores(*)').eq('id', row.id).single();
      if (e2) throw e2;
      return res.status(200).json(mapProfile(full));
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message || 'Something went wrong.' });
  }
}
