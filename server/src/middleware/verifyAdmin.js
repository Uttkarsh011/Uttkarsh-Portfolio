import { createUserSupabaseClient, supabase } from '../config/supabase.js';

/**
 * Middleware validating a Supabase Auth Bearer token and confirming `public.is_admin()`.
 * Attaches `req.user` and a per-request RLS-scoped `req.supabase` client.
 */
export async function verifyAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token',
      });
    }

    const userClient = createUserSupabaseClient(token);
    const { data: isAdmin, error: adminError } = await userClient.rpc('is_admin');

    if (adminError || isAdmin !== true) {
      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }

    req.user = {
      id: user.id,
      email: user.email || '',
    };
    req.supabase = userClient;
    return next();
  } catch (error) {
    return next(error);
  }
}
