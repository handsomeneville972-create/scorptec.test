import supabase, { hasSupabase } from './db-client.js';
import demo from './_demo-data.js';

const ROOMS = ['Prices', 'Poultry', 'Goats', 'Vets', 'Messages'];

const mapMessage = (r) => ({
  id: r.id, room: r.room, name: r.name, place: r.place, text: r.text, time: r.time, createdAt: r.created_at,
});

function nairobiTime() {
  const d = new Date(Date.now() + 3 * 3600 * 1000);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (!hasSupabase) {
    if (req.method === 'GET') return res.status(200).json(demo.getMessages());
    if (req.method === 'POST') {
      const r = demo.createMessage(req.body || {});
      return res.status(r.status).json(r.body);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase.from('messages').select('*').order('created_at', { ascending: true }).order('id', { ascending: true });
      if (error) throw error;
      return res.status(200).json((data || []).map(mapMessage));
    }

    if (req.method === 'POST') {
      const b = req.body || {};
      const room = ROOMS.includes(b.room) ? b.room : 'Prices';
      const text = String(b.text || '').trim();
      if (!text) return res.status(400).json({ error: 'Write a message first.' });
      if (text.length > 600) return res.status(400).json({ error: 'Keep messages under 600 characters.' });
      const row = {
        room, name: String(b.name || 'Farmer').trim().slice(0, 60) || 'Farmer',
        place: String(b.place || 'the yard').trim().slice(0, 60) || 'the yard',
        text, time: nairobiTime(),
      };
      const { data, error } = await supabase.from('messages').insert(row).select().single();
      if (error) throw error;
      return res.status(201).json(mapMessage(data));
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message || 'Something went wrong.' });
  }
}
