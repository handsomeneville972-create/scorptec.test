import supabase, { hasSupabase } from './db-client.js';
import demo from './_demo-data.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (!hasSupabase) {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    return res.status(200).json(demo.getPricePoints());
  }

  try {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    const { data, error } = await supabase.from('price_points').select('*').order('day_index', { ascending: true });
    if (error) throw error;
    return res.status(200).json((data || []).map((r) => ({
      id: r.id, series: r.series, label: r.label, unit: r.unit, dayIndex: r.day_index,
      price: Number(r.price), recordedOn: r.recorded_on,
    })));
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message || 'Something went wrong.' });
  }
}
