import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

const clientOptions = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};

/**
 * Public-facing Supabase client using ONLY the publishable key (`sb_publishable_...`),
 * keeping PostgreSQL Row Level Security (RLS) strictly enforced.
 */
export const supabase = createClient(
  env.supabaseUrl,
  env.supabasePublishableKey,
  clientOptions
);

/**
 * Creates a request-scoped Supabase client bound to a verified user JWT
 * for RLS-aware admin checks (`is_admin()`).
 */
export function createUserSupabaseClient(accessToken) {
  return createClient(env.supabaseUrl, env.supabasePublishableKey, {
    ...clientOptions,
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}
