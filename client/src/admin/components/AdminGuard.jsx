import { Navigate, Outlet, useLocation } from 'react-router-dom';
import GlassCard from '../../components/common/GlassCard';
import LoadingIndicator from '../../components/common/LoadingIndicator';
import PageContainer from '../../components/common/PageContainer';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { useAdminNoIndex } from '../hooks/useAdminUi';

/**
 * Protects `/admin/*` routes until Supabase Auth + `GET /api/admin/me` verify admin access.
 */
export default function AdminGuard() {
  useAdminNoIndex();
  const location = useLocation();
  const { user, isAdmin, loading, error, signOut } = useAdminAuth();

  if (loading) {
    return (
      <section aria-label="Verifying admin access" className="py-16 sm:py-24">
        <PageContainer size="narrow">
          <GlassCard hoverable={false} className="flex justify-center py-10">
            <LoadingIndicator size="md" label="Checking admin session" />
          </GlassCard>
        </PageContainer>
      </section>
    );
  }

  if (error || !user || !isAdmin) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname, authError: error || '' }}
      />
    );
  }

  return <Outlet context={{ user, signOut }} />;
}
