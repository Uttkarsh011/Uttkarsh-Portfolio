import { cn } from '../../utils/cn';

/**
 * Reusable dark futuristic card container with subtle neon-lime border highlight.
 */
export default function NeonCard({ children, className }) {
  return (
    <div
      className={cn(
        'min-w-0 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-card-glass)] p-6 shadow-[var(--shadow-card)] backdrop-blur-sm transition-colors duration-200 hover:border-[var(--color-border-accent)]',
        className
      )}
    >
      {children}
    </div>
  );
}
