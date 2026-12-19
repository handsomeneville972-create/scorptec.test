import supabase, { hasSupabase } from './db-client.js';
import demo from './_demo-data.js';

const mapReport = (r) => ({
  id: r.id, species: r.species, price: Number(r.price), unit: r.unit, place: r.place, name: r.name, note: r.note, createdAt: r.created_at,
});

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (!hasSupabase) {
    if (req.method === 'GET') return res.status(200).json(demo.getPriceReports());
    if (req.method === 'POST') {
      const r = demo.createPriceReport(req.body || {});
      return res.status(r.status).json(r.body);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('price_reports').select('*').order('created_at', { ascending: false }).order('id', { ascending: false }).limit(30);
      if (error) throw error;
      return res.status(200).json((data || []).map(mapReport));
    }

    if (req.method === 'POST') {
      const b = req.body || {};
      const price = Number(b.price);
      if (!(price > 0)) return res.status(400).json({ error: 'Enter the price you were paid.' });
      const row = {
        species: String(b.species || 'Broiler').slice(0, 40), price,
        unit: String(b.unit || 'kg live').slice(0, 30), place: String(b.place || 'Kiambu').slice(0, 60),
        name: String(b.name || 'Farmer').slice(0, 60), note: String(b.note || '').slice(0, 240),
      };
      const { data, error } = await supabase.from('price_reports').insert(row).select().single();
      if (error) throw error;
      return res.status(201).json(mapReport(data));
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message || 'Something went wrong.' });
  }
}
