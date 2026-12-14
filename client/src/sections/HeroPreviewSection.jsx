import { motion } from 'framer-motion';
import { Activity, AlertCircle, CheckCircle2, Cpu, Layers } from 'lucide-react';
import NeonCard from '../components/common/NeonCard';
import StatusBadge from '../components/common/StatusBadge';
import { siteMeta } from '../data/siteMeta';
import { useServerHealth } from '../hooks/useServerHealth';

/**
 * Temporary Phase 01 landing section confirming frontend setup and optional API health check.
 */
export default function HeroPreviewSection() {
  const { status, payload, error, checkHealth } = useServerHealth();

  return (
    <section aria-labelledby="hero-heading" className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="space-y-5"
      >
        <StatusBadge icon={Cpu} label={siteMeta.title} />

        <h1
          id="hero-heading"
          className="font-bold tracking-tight text-zinc-50"
          style={{ fontSize: 'clamp(2rem, 1.3rem + 3vw, 3.75rem)', lineHeight: 1.08 }}
        >
          {siteMeta.developerName}
          <span className="block text-[var(--color-accent)]">Portfolio Foundation</span>
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-zinc-400">
          {siteMeta.summary}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <NeonCard className="space-y-3">
          <div className="flex items-center gap-2 text-[var(--color-accent)]">
            <Layers className="size-4 shrink-0" aria-hidden="true" />
            <h2 className="font-mono text-sm font-semibold uppercase tracking-wider">
              Frontend Ready
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-zinc-400">
            React, Vite, Tailwind CSS, React Router, Framer Motion, Lucide React, and Recharts
            are configured inside a modular component architecture.
          </p>
        </NeonCard>

        <NeonCard className="flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[var(--color-accent)]">
                <Activity className="size-4 shrink-0" aria-hidden="true" />
                <h2 className="font-mono text-sm font-semibold uppercase tracking-wider">
                  Backend Health Check
                </h2>
              </div>

              {status === 'online' ? (
                <StatusBadge icon={CheckCircle2} label="API Online" variant="neon" />
              ) : null}
              {status === 'offline' ? (
                <StatusBadge icon={AlertCircle} label="API Unreachable" variant="error" />
              ) : null}
            </div>

            <p className="text-sm leading-relaxed text-zinc-400">
              {status === 'online' && payload
                ? `${payload.message}${payload.environment ? ` (${payload.environment})` : ''}`
                : status === 'offline' && error
                  ? `Backend not connected: ${error}. Frontend continues running independently.`
                  : 'Verify the Express server independently via GET /api/health.'}
            </p>
          </div>

          <div>
            <button
              type="button"
              onClick={checkHealth}
              disabled={status === 'loading'}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] px-4 py-2 font-mono text-xs font-semibold tracking-wider text-[var(--color-accent)] uppercase transition hover:bg-[var(--color-accent-glow)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {status === 'loading' ? 'Checking API...' : 'Ping /api/health'}
            </button>
          </div>
        </NeonCard>
      </div>
    </section>
  );
}
