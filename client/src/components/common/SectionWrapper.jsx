import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';
import PageContainer from './PageContainer';

/**
 * Semantic section wrapper providing consistent vertical rhythm, anchor scroll margin,
 * and smooth viewport entrance animations.
 */
export default function SectionWrapper({
  id,
  children,
  containerSize = 'default',
  className,
  innerClassName,
  ariaLabelledBy,
}) {
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={ariaLabelledBy}
      className={cn(
        'scroll-mt-32 py-[var(--space-section-y)] outline-none',
        className
      )}
    >
      <PageContainer size={containerSize} className={innerClassName}>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </PageContainer>
    </section>
  );
}
