import { motion } from 'framer-motion';
import { Calendar, GraduationCap, MapPin } from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import SectionHeading from '../components/common/SectionHeading';
import { SectionErrorCard, SectionLoadingSkeleton } from '../components/common/SectionStatus';
import SectionWrapper from '../components/common/SectionWrapper';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { getEducation } from '../services/portfolioService';

const cardEntrance = {
  hidden: { opacity: 0, y: 14 },
  visible: (index) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.36,
      delay: Math.min(index, 4) * 0.08,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

/**
 * Education section (#education) displaying API-backed academic background details.
 */
export default function Education({ headingAs = 'h2', items }) {
  const hasOverride = Array.isArray(items);
  const { data, loading, error, retry } = usePortfolioData(getEducation, {
    key: 'education',
    enabled: !hasOverride,
  });

  const entries = hasOverride ? items : data || [];

  return (
    <SectionWrapper
      id="education"
      ariaLabelledBy="education-heading"
      className="border-t border-[var(--color-border-subtle)]"
    >
      <div className="space-y-8">
        <SectionHeading
          as={headingAs}
          headingId="education-heading"
          eyebrow="Education"
          title="Academic Background"
          description="Current formal education and degree program."
        />

        {!hasOverride && loading ? (
          <SectionLoadingSkeleton label="Loading education" rows={2} minHeightClass="min-h-[160px]" />
        ) : !hasOverride && error ? (
          <SectionErrorCard
            message={error.message || 'Unable to load education details right now.'}
            onRetry={retry}
          />
        ) : entries.length === 0 ? (
          <GlassCard hoverable={false}>
            <p className="text-sm text-[var(--color-text-secondary)]">
              No education entries added yet.
            </p>
          </GlassCard>
        ) : (
          <ul className="relative space-y-5 border-l border-[var(--color-border-accent)] pl-6">
            {entries.map((entry, index) => {
              const fullDegree = entry.field
                ? `${entry.degree} in ${entry.field}`
                : entry.degree;

              return (
                <motion.li
                  key={entry.id}
                  custom={index}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  variants={cardEntrance}
                  className="relative"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-6 -left-[30px] size-3 rounded-full border-2 border-[var(--color-bg-main)] bg-[var(--color-accent)] shadow-[var(--shadow-lime-glow)]"
                  />

                  <GlassCard className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                          <GraduationCap className="size-5" aria-hidden="true" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
                            {fullDegree}
                          </h3>
                          {entry.field ? (
                            <p className="text-sm text-[var(--color-text-secondary)]">
                              {entry.degree} &bull; {entry.field}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      {entry.status ? (
                        <span className="shrink-0 rounded-[var(--radius-pill)] border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--color-accent)]">
                          {entry.status}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--color-border-subtle)] pt-3 text-sm text-[var(--color-text-secondary)]">
                      <span className="inline-flex items-center gap-2">
                        <MapPin className="size-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                        <span>{entry.institution}</span>
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <Calendar className="size-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                        <span>{entry.currentYearLabel}</span>
                      </span>
                    </div>
                  </GlassCard>
                </motion.li>
              );
            })}
          </ul>
        )}
      </div>
    </SectionWrapper>
  );
}
