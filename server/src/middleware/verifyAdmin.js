import { createUserSupabaseClient, supabase } from '../config/supabase.js';

/**
 * Middleware skeleton reserved for Phase 9 admin write routes.
 * NOT attached to any route in Phase 8.
 *
 * Validates a Supabase Auth Bearer token and checks `public.is_admin()`.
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

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}
