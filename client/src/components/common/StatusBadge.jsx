import { cn } from '../../utils/cn';

const VARIANT_CLASSES = {
  neon: 'border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]',
  neutral: 'border-[var(--color-border-subtle)] bg-[var(--color-bg-card)] text-[var(--color-text-secondary)]',
  error: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
};

/**
 * Reusable status badge pill with optional leading icon.
 */
export default function StatusBadge({ icon: Icon, label, variant = 'neon', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs tracking-wider uppercase',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neon,
        className
      )}
    >
      {Icon ? <Icon className="size-3.5 shrink-0" aria-hidden="true" /> : null}
      <span>{label}</span>
    </span>
  );
}
