import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error('Configuration Supabase manquante.');
}

export const supabase = createBrowserClient(
  supabaseUrl,
  supabasePublishableKey,
  { db: { schema: 'fabrique_impact' } }
);
