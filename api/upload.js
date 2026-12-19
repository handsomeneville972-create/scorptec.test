import supabase, { hasSupabase } from './db-client.js';

const BUCKET = 'chicho-media';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  // Without Supabase storage configured, return an inline data URL so the
  // prototype photo upload still previews and attaches to listings.
  if (!hasSupabase) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const { fileBase64, contentType } = req.body || {};
    if (!fileBase64 || typeof fileBase64 !== 'string') return res.status(400).json({ error: 'No image data received.' });
    if (!contentType || !String(contentType).startsWith('image/')) return res.status(400).json({ error: 'Only image files can be uploaded.' });
    const buffer = Buffer.from(fileBase64, 'base64');
    if (buffer.length > 6 * 1024 * 1024) return res.status(400).json({ error: 'Image is larger than 6MB.' });
    return res.status(200).json({ url: `data:${contentType};base64,${fileBase64}` });
  }

  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const { fileName, fileBase64, contentType } = req.body || {};
    if (!fileBase64 || typeof fileBase64 !== 'string') return res.status(400).json({ error: 'No image data received.' });
    if (!contentType || !String(contentType).startsWith('image/')) return res.status(400).json({ error: 'Only image files can be uploaded.' });
    const buffer = Buffer.from(fileBase64, 'base64');
    if (buffer.length > 6 * 1024 * 1024) return res.status(400).json({ error: 'Image is larger than 6MB.' });
    const safe = String(fileName || 'photo.jpg').toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '').slice(-40) || 'photo.jpg';
    const path = `listings/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safe}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, buffer, { contentType, upsert: false });
    if (error) throw error;
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return res.status(200).json({ url: data.publicUrl });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: err.message || 'Upload failed.' });
  }
}
