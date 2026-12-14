import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (req.headers['x-vercel-ip-country'] !== 'IN') return res.status(204).end();

  const visitor = req.body?.visitor;
  if (typeof visitor !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(visitor)) {
    return res.status(400).end();
  }

  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(503).end();

  const region = req.headers['x-vercel-ip-country-region'];
  const cityHeader = req.headers['x-vercel-ip-city'];
  let city = '';
  if (typeof cityHeader === 'string') {
    try {
      city = decodeURIComponent(cityHeader).trim().slice(0, 100);
    } catch {
      city = cityHeader.trim().slice(0, 100);
    }
  }

  const database = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await database.from('india_visitor_locations').upsert({
    visitor,
    region: typeof region === 'string' && /^[A-Z]{2}$/.test(region) ? region : '',
    city,
    visit_date: new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/New_York' }).format(new Date()),
  }, { ignoreDuplicates: true });
  return res.status(error ? 500 : 204).end();
}
