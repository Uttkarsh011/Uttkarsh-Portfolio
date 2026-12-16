import { AlertCircle, RotateCcw } from 'lucide-react';
import GlassCard from './GlassCard';
import LoadingIndicator from './LoadingIndicator';
import SecondaryButton from './SecondaryButton';

/**
 * Tasteful loading card matching the portfolio glass aesthetic to minimize layout jump.
 */
export function SectionLoadingSkeleton({ label = 'Loading section data', rows = 2, minHeightClass = '' }) {
  return (
    <GlassCard hoverable={false} className={`space-y-5 ${minHeightClass}`}>
      <LoadingIndicator size="sm" label={label} />
      <div aria-hidden="true" className="space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="h-4 animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-bg-secondary)]"
            style={{ width: index % 2 === 0 ? '78%' : '56%' }}
          />
        ))}
      </div>
    </GlassCard>
  );
}

/**
 * Inline section-scoped error card with a retry trigger when an API call fails.
 */
export function SectionErrorCard({
  message = 'Unable to load this section right now. Please try again.',
  onRetry,
}) {
  return (
    <GlassCard hoverable={false} role="alert" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-rose-400/30 bg-rose-500/10 text-rose-300"
        >
          <AlertCircle className="size-4" />
        </span>
        <div className="space-y-1">
          <p className="text-sm font-medium text-[var(--color-text-primary)]">
            Unable to load section
          </p>
          <p className="text-sm text-[var(--color-text-secondary)]">{message}</p>
        </div>
      </div>

      {typeof onRetry === 'function' ? (
        <div className="shrink-0">
          <SecondaryButton size="sm" onClick={onRetry} icon={RotateCcw} iconPosition="left">
            Try again
          </SecondaryButton>
        </div>
      ) : null}
    </GlassCard>
  );
}
