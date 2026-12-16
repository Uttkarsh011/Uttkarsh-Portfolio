import { motion } from 'framer-motion';
import { BarChart3, BrainCircuit, Code2, Database, Layout } from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import SectionHeading from '../components/common/SectionHeading';
import { SectionErrorCard, SectionLoadingSkeleton } from '../components/common/SectionStatus';
import SectionWrapper from '../components/common/SectionWrapper';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { getSkills } from '../services/portfolioService';
import { cn } from '../utils/cn';

const CATEGORY_ICONS = {
  Programming: Code2,
  Frontend: Layout,
  'Data Science': BarChart3,
  'AI/ML': BrainCircuit,
  'Database and Tools': Database,
};

const cardEntrance = {
  hidden: { opacity: 0, y: 16 },
  visible: (index) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.36,
      delay: index * 0.07,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

/**
 * Technical Skills section (#skills) grouping API-backed skills by category (names only).
 */
export default function Skills({ headingAs = 'h2' }) {
  const { data, loading, error, retry } = usePortfolioData(getSkills, { key: 'skills' });
  const groupedCategories = Array.isArray(data) ? data : [];

  return (
    <SectionWrapper
      id="skills"
      ariaLabelledBy="skills-heading"
      className="border-t border-[var(--color-border-subtle)]"
    >
      <div className="space-y-8">
        <SectionHeading
          as={headingAs}
          headingId="skills-heading"
          eyebrow="Skills"
          title="Technical Skills"
        />

        {loading ? (
          <SectionLoadingSkeleton label="Loading skills" rows={3} minHeightClass="min-h-[260px]" />
        ) : error ? (
          <SectionErrorCard
            message={error.message || 'Unable to load skills right now.'}
            onRetry={retry}
          />
        ) : groupedCategories.length === 0 ? (
          <GlassCard hoverable={false}>
            <p className="text-sm text-[var(--color-text-secondary)]">No skills added yet.</p>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {groupedCategories.map((group, index) => {
              const Icon = CATEGORY_ICONS[group.category] || Code2;
              const isFullWidthRow =
                groupedCategories.length % 2 === 1 && index === groupedCategories.length - 1;

              return (
                <motion.div
                  key={group.category}
                  custom={index}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.12 }}
                  variants={cardEntrance}
                  className={cn('flex min-w-0', isFullWidthRow && 'md:col-span-2')}
                >
                  <GlassCard className="flex w-full flex-col gap-5">
                    <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
                      <Icon className="size-5 shrink-0" aria-hidden="true" />
                      <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
                        {group.category}
                      </h3>
                    </div>

                    <ul className="flex flex-wrap gap-2.5">
                      {(group.skills || []).map((skillName) => (
                        <li
                          key={`${group.category}-${skillName}`}
                          className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)]/80 px-3.5 py-2 text-sm font-medium text-[var(--color-text-primary)] transition-colors duration-[var(--transition-fast)] hover:border-[var(--color-border-accent)]"
                        >
                          {skillName}
                        </li>
                      ))}
                    </ul>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
