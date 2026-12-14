import { cn } from '../../utils/cn';

const SPINNER_SIZES = {
  sm: 'size-4 border-2',
  md: 'size-6 border-2',
  lg: 'size-9 border-[3px]',
};

/**
 * Accessible loading indicator styled with the neon-lime accent token.
 */
export default function LoadingIndicator({ label = 'Loading', size = 'md', showLabel = true, className }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('inline-flex items-center gap-3 text-[var(--color-text-secondary)]', className)}
    >
      <span
        className={cn(
          'portfolio-spinner inline-block shrink-0 rounded-full',
          SPINNER_SIZES[size] || SPINNER_SIZES.md
        )}
        aria-hidden="true"
      />
      {showLabel ? (
        <span className="font-mono text-xs tracking-wider uppercase">{label}</span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </div>
  );
}
