let supabaseClientPromise = null;

function requireClientEnv(name) {
  const value = import.meta.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

/**
 * Lazily initializes the Supabase browser client strictly inside `client/src/admin/`
 * using ONLY the publishable key (`sb_publishable_...`).
 */
export async function getAdminSupabaseClient() {
  if (!supabaseClientPromise) {
    supabaseClientPromise = (async () => {
      const url = requireClientEnv('VITE_SUPABASE_URL');
      const publishableKey = requireClientEnv('VITE_SUPABASE_PUBLISHABLE_KEY');
      const { createClient } = await import('@supabase/supabase-js');

      return createClient(url, publishableKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
    })().catch((error) => {
      supabaseClientPromise = null;
      throw error;
    });
  }

  return supabaseClientPromise;
}

function resolveApiBaseUrl() {
  const rawBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').trim();
  const withoutTrailing = rawBase.replace(/\/+$/, '');
  return withoutTrailing.endsWith('/api') ? withoutTrailing : `${withoutTrailing}/api`;
}

async function verifyAdminViaServer(accessToken) {
  if (!accessToken) return false;
  const response = await fetch(`${resolveApiBaseUrl()}/admin/me`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    return false;
  }

  const payload = await response.json().catch(() => null);
  return payload?.success === true && payload?.data?.isAdmin === true;
}

export async function getAdminAccessToken() {
  const client = await getAdminSupabaseClient();
  const { data } = await client.auth.getSession();
  return data?.session?.access_token || '';
}

/**
 * Verifies the active Supabase session against both `public.is_admin()`
 * and `GET /api/admin/me`. Non-admins are signed out immediately.
 */
export async function getAdminSessionStatus() {
  const client = await getAdminSupabaseClient();
  const { data, error } = await client.auth.getSession();

  if (error) {
    throw new Error('Unable to verify admin session');
  }

  const session = data?.session ?? null;
  if (!session?.user || !session?.access_token) {
    return { session: null, user: null, isAdmin: false };
  }

  const { data: dbAdmin, error: rpcError } = await client.rpc('is_admin');
  const serverAdmin = !rpcError && dbAdmin === true
    ? await verifyAdminViaServer(session.access_token)
    : false;

  if (!serverAdmin) {
    await client.auth.signOut();
    return { session: null, user: null, isAdmin: false };
  }

  return { session, user: session.user, isAdmin: true };
}

/**
 * Signs in via Supabase Auth with generic error messaging and verifies admin status.
 */
export async function signInAdmin(email, password) {
  const client = await getAdminSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data?.session?.access_token) {
    throw new Error('Invalid email or password');
  }

  const { data: dbAdmin, error: rpcError } = await client.rpc('is_admin');
  const serverAdmin = !rpcError && dbAdmin === true
    ? await verifyAdminViaServer(data.session.access_token)
    : false;

  if (!serverAdmin) {
    await client.auth.signOut();
    throw new Error('Invalid email or password');
  }

  return {
    session: data.session,
    user: data.user,
    isAdmin: true,
  };
}

export async function signOutAdmin() {
  const client = await getAdminSupabaseClient();
  await client.auth.signOut();
}

export async function subscribeToAdminAuth(onChange) {
  const client = await getAdminSupabaseClient();
  const {
    data: { subscription },
  } = client.auth.onAuthStateChange((_event, session) => {
    onChange(session ?? null);
  });

  return () => {
    subscription.unsubscribe();
  };
}
