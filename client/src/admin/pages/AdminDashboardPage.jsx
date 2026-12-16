import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GlassCard from '../../components/common/GlassCard';
import LoadingIndicator from '../../components/common/LoadingIndicator';
import SecondaryButton from '../../components/common/SecondaryButton';
import { AdminAlert } from '../components/AdminFormFields';
import { adminApi } from '../services/adminApiClient';

const OVERVIEW_ITEMS = [
  { key: 'projects', label: 'Projects', to: '/admin/projects' },
  { key: 'skills', label: 'Skills', to: '/admin/skills' },
  { key: 'education', label: 'Education', to: '/admin/education' },
  { key: 'certifications', label: 'Certifications', to: '/admin/certifications' },
  { key: 'achievements', label: 'Achievements', to: '/admin/achievements' },
  { key: 'experience', label: 'Experience', to: '/admin/experience' },
  { key: 'milestones', label: 'Milestones', to: '/admin/learning' },
  { key: 'learningRecords', label: 'Learning Records', to: '/admin/learning' },
  { key: 'resume', label: 'Resume Metadata', to: '/admin/resume' },
];

/**
 * Admin overview dashboard showing live published & draft counts from PostgreSQL.
 */
export default function AdminDashboardPage() {
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getOverview();
      setCounts(data || {});
    } catch (err) {
      setError(err?.message || 'Unable to load dashboard counts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.16em] text-[var(--color-accent)] uppercase">
            Overview
          </p>
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--color-text-primary)]">
            Portfolio Content Summary
          </h1>
        </div>

        <SecondaryButton size="sm" onClick={loadOverview} disabled={loading}>
          Refresh Counts
        </SecondaryButton>
      </div>

      <AdminAlert type="error" message={error} onDismiss={() => setError('')} />

      {loading ? (
        <GlassCard hoverable={false} className="flex justify-center py-10">
          <LoadingIndicator label="Loading overview counts" />
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {OVERVIEW_ITEMS.map((item) => {
            const stat = counts?.[item.key] || { total: 0, published: 0, draft: 0 };
            return (
              <Link key={item.key} to={item.to} className="block">
                <GlassCard className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-[family-name:var(--font-heading)] text-base font-semibold text-[var(--color-text-primary)]">
                      {item.label}
                    </h2>
                    <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                      Total: {stat.total}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 border-t border-[var(--color-border-subtle)] pt-3 text-xs">
                    <span className="text-[var(--color-accent)]">
                      Published: <strong>{stat.published}</strong>
                    </span>
                    <span className="text-[var(--color-text-secondary)]">
                      Draft: <strong>{stat.draft}</strong>
                    </span>
                  </div>
                </GlassCard>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
