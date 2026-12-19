import supabase, { hasSupabase } from './db-client.js';
import demo from './_demo-data.js';

const mapStore = (s) => ({
  id: s.id, slug: s.slug, name: s.name, ownerName: s.owner_name, county: s.county, location: s.location,
  phone: s.phone, rating: Number(s.rating), sold: s.sold, verified: !!s.verified, founding: !!s.founding,
  official: !!s.official, since: s.since, bio: s.bio, avatar: s.avatar, cover: s.cover,
});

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
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    const slug = req.query.slug;
    if (slug) {
      const r = demo.getStore(String(slug));
      return res.status(r.status).json(r.body);
    }
    return res.status(200).json(demo.getStores());
  }

  try {
    if (req.method === 'GET') {
      const slug = req.query.slug;
      if (slug) {
        const { data: store, error } = await supabase.from('stores').select('*').eq('slug', String(slug)).single();
        if (error || !store) return res.status(404).json({ error: 'Store not found.' });
        const { data: rows, error: e2 } = await supabase
          .from('listings')
          .select('*, stores(*)')
          .eq('store_id', store.id)
          .eq('status', 'active')
          .order('sort_order', { ascending: true })
          .order('id', { ascending: false });
        if (e2) throw e2;
        return res.status(200).json({ store: mapStore(store), listings: (rows || []).map(mapListing) });
      }
      const { data, error } = await supabase.from('stores').select('*').order('id', { ascending: true });
      if (error) throw error;
      return res.status(200).json((data || []).map(mapStore));
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message || 'Something went wrong.' });
  }
}
