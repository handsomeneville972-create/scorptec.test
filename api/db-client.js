import { createClient } from '@supabase/supabase-js';
import { triggerRestore } from './db-wake.js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// When the Supabase env vars are absent (for example on a preview deployment),
// fall back to the in-memory demo data in _demo-data.js instead of crashing.
export const hasSupabase = Boolean(supabaseUrl && serviceRoleKey);

const supabase = hasSupabase
  ? createClient(supabaseUrl, serviceRoleKey, {
      global: {
        fetch: async (url, options) => {
          const res = await fetch(url, options);
          if (!res.ok && res.status >= 500) triggerRestore();
          return res;
        },
      },
    })
  : null;

export default supabase;
