import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../supabase/database.types';

let supabaseClient: SupabaseClient<Database> | null = null;

export function getSupabaseClient() {
  if (supabaseClient) {
    return supabaseClient;
  }

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error(
      'Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the extension .env.local file.',
    );
  }

  supabaseClient = createClient<Database>(supabaseUrl, supabasePublishableKey);
  return supabaseClient;
}

export function getDashboardUrl() {
  return import.meta.env.VITE_DASHBOARD_URL || 'http://localhost:3000';
}
