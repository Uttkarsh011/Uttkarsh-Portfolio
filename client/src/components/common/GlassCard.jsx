import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

/**
 * Translucent dark glass card built on design-token surfaces with subtle hover lift.
 */
export default function GlassCard({ children, hoverable = true, className, ...rest }) {
  return (
    <motion.div
      whileHover={hoverable ? { y: -3 } : undefined}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'portfolio-glass-surface min-w-0 rounded-[var(--radius-lg)] p-[var(--space-card-pad)] transition-[border-color,box-shadow] duration-[var(--transition-base)]',
        hoverable && 'hover:border-[var(--color-border-accent)] hover:shadow-[var(--shadow-accent-glow)]',
        className
      )}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
