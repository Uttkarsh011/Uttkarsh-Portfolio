import { useCallback, useEffect, useState } from 'react';
import {
  getAdminSessionStatus,
  signInAdmin,
  signOutAdmin,
  subscribeToAdminAuth,
} from '../services/adminAuthService';

/**
 * Manages lazy-loaded Supabase Auth + `GET /api/admin/me` session verification.
 */
export function useAdminAuth() {
  const [state, setState] = useState({
    session: null,
    user: null,
    isAdmin: false,
    loading: true,
    error: '',
  });

  const loadSession = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const status = await getAdminSessionStatus();
      setState({
        session: status.session,
        user: status.user,
        isAdmin: status.isAdmin,
        loading: false,
        error: '',
      });
      return status;
    } catch (error) {
      setState({
        session: null,
        user: null,
        isAdmin: false,
        loading: false,
        error: error?.message || 'Unable to verify admin session',
      });
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    let unsubscribe = null;

    loadSession().then((status) => {
      if (!active || !status) return;
      subscribeToAdminAuth((nextSession) => {
        if (!active) return;
        if (!nextSession) {
          setState({
            session: null,
            user: null,
            isAdmin: false,
            loading: false,
            error: '',
          });
        } else {
          loadSession();
        }
      }).then((unsub) => {
        if (active) {
          unsubscribe = unsub;
        } else if (typeof unsub === 'function') {
          unsub();
        }
      });
    });

    return () => {
      active = false;
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [loadSession]);

  const signIn = useCallback(async (email, password) => {
    setState((prev) => ({ ...prev, error: '' }));
    const result = await signInAdmin(email, password);
    setState({
      session: result.session,
      user: result.user,
      isAdmin: true,
      loading: false,
      error: '',
    });
    return result;
  }, []);

  const signOut = useCallback(async () => {
    await signOutAdmin();
    setState({
      session: null,
      user: null,
      isAdmin: false,
      loading: false,
      error: '',
    });
  }, []);

  return {
    ...state,
    signIn,
    signOut,
    refreshSession: loadSession,
  };
}
