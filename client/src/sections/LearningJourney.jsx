import { motion } from 'framer-motion';
import {
  BookOpen,
  Compass,
  ExternalLink,
  FileText,
  Sparkles,
  Target,
} from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import SecondaryButton from '../components/common/SecondaryButton';
import SectionHeading from '../components/common/SectionHeading';
import { SectionErrorCard, SectionLoadingSkeleton } from '../components/common/SectionStatus';
import SectionWrapper from '../components/common/SectionWrapper';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { getLearning } from '../services/portfolioService';

const blockEntrance = {
  hidden: { opacity: 0, y: 14 },
  visible: (index) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      delay: Math.min(index, 5) * 0.06,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function SubBlockCard({ title, icon: Icon, index, empty, className = '', children }) {
  return (
    <motion.div
      custom={index}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={blockEntrance}
      className={`min-w-0 ${className}`}
    >
      <GlassCard hoverable={false} className="flex h-full flex-col gap-4">
        <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
          <Icon className="size-5 shrink-0" aria-hidden="true" />
          <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-base)] font-semibold text-[var(--color-text-primary)]">
            {title}
          </h3>
        </div>

        {empty ? (
          <p className="text-sm text-[var(--color-text-secondary)]">Nothing added yet.</p>
        ) : (
          children
        )}
      </GlassCard>
    </motion.div>
  );
}

/**
 * Learning Journey section (#learning) backed by Express API.
 */
export default function LearningJourney({ headingAs = 'h2' }) {
  const { data, loading, error, retry } = usePortfolioData(getLearning, { key: 'learning' });

  const activeLearning = data?.currentlyLearning || [];
  const milestoneItems = data?.milestones || [];
  const courseItems = data?.completedCourses || [];
  const recordItems = data?.learningRecords || [];
  const goalItems = data?.technicalGoals || [];
  const lastUpdated = data?.lastUpdated ?? null;

  const anyEntries =
    activeLearning.length > 0 ||
    milestoneItems.length > 0 ||
    courseItems.length > 0 ||
    recordItems.length > 0 ||
    goalItems.length > 0;

  return (
    <SectionWrapper
      id="learning"
      ariaLabelledBy="learning-heading"
      className="border-t border-[var(--color-border-subtle)]"
    >
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            as={headingAs}
            headingId="learning-heading"
            eyebrow="Growth"
            title="Learning Journey"
            description="Ongoing learning topics, milestones, courses, study notes, and technical goals."
          />

          {!loading && !error && anyEntries ? (
            <p className="inline-flex w-fit items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)] px-3 py-1 font-mono text-xs text-[var(--color-text-secondary)]">
              <span>Manually updated</span>
              {hasText(lastUpdated) ? (
                <>
                  <span aria-hidden="true">&bull;</span>
                  <span className="text-[var(--color-text-primary)]">{lastUpdated}</span>
                </>
              ) : null}
            </p>
          ) : null}
        </div>

        {loading ? (
          <SectionLoadingSkeleton label="Loading learning journey" rows={4} minHeightClass="min-h-[260px]" />
        ) : error ? (
          <SectionErrorCard
            message={error.message || 'Unable to load learning journey right now.'}
            onRetry={retry}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {/* Currently Learning */}
            <SubBlockCard
              title="Currently Learning"
              icon={Sparkles}
              index={0}
              empty={activeLearning.length === 0}
            >
              <ul className="space-y-3">
                {activeLearning.map((item, idx) => (
                  <li
                    key={item.id || `${item.title}-${idx}`}
                    className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                        {item.title}
                      </span>
                      {hasText(item.category) ? (
                        <span className="rounded-[var(--radius-pill)] border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-accent)]">
                          {item.category}
                        </span>
                      ) : null}
                    </div>
                    {hasText(item.focus) ? (
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {item.focus}
                      </p>
                    ) : null}
                    {hasText(item.startedAt) ? (
                      <p className="mt-1.5 font-mono text-[11px] text-[var(--color-text-secondary)]">
                        Started: {item.startedAt}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </SubBlockCard>

            {/* Learning Milestones */}
            <SubBlockCard
              title="Learning Milestones"
              icon={Compass}
              index={1}
              empty={milestoneItems.length === 0}
            >
              <ul className="relative space-y-4 border-l border-[var(--color-border-accent)] pl-4">
                {milestoneItems.map((item, idx) => (
                  <li key={item.id || `${item.title}-${idx}`} className="relative space-y-1">
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 -left-[21px] size-2.5 rounded-full bg-[var(--color-accent)]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                        {item.title}
                      </span>
                      {hasText(item.category) ? (
                        <span className="rounded-[var(--radius-pill)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-text-secondary)]">
                          {item.category}
                        </span>
                      ) : null}
                    </div>
                    {hasText(item.date) ? (
                      <p className="font-mono text-[11px] text-[var(--color-accent)]">
                        {item.date}
                      </p>
                    ) : null}
                    {hasText(item.description) ? (
                      <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {item.description}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </SubBlockCard>

            {/* Completed Courses */}
            <SubBlockCard
              title="Completed Courses"
              icon={BookOpen}
              index={2}
              empty={courseItems.length === 0}
            >
              <ul className="space-y-3">
                {courseItems.map((item, idx) => (
                  <li
                    key={item.id || `${item.title}-${idx}`}
                    className="space-y-1.5 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-3.5"
                  >
                    <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                      {item.title}
                    </p>
                    {hasText(item.provider) || hasText(item.date) ? (
                      <p className="font-mono text-[11px] text-[var(--color-text-secondary)]">
                        {[item.provider, item.date].filter(hasText).join(' • ')}
                      </p>
                    ) : null}
                    {hasText(item.description) ? (
                      <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {item.description}
                      </p>
                    ) : null}
                    {hasText(item.credentialUrl) ? (
                      <div className="pt-1">
                        <SecondaryButton
                          href={item.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          size="sm"
                          icon={ExternalLink}
                        >
                          Certificate
                        </SecondaryButton>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            </SubBlockCard>

            {/* Learning Records */}
            <SubBlockCard
              title="Learning Records"
              icon={FileText}
              index={3}
              empty={recordItems.length === 0}
            >
              <ul className="space-y-3">
                {recordItems.map((item, idx) => (
                  <li
                    key={item.id || `${item.title}-${idx}`}
                    className="space-y-1.5 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                        {item.title}
                      </span>
                      {hasText(item.topic) ? (
                        <span className="rounded-[var(--radius-pill)] border border-[var(--color-border-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-text-secondary)]">
                          {item.topic}
                        </span>
                      ) : null}
                    </div>
                    {hasText(item.date) ? (
                      <p className="font-mono text-[11px] text-[var(--color-text-secondary)]">
                        {item.date}
                      </p>
                    ) : null}
                    {hasText(item.summary) ? (
                      <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {item.summary}
                      </p>
                    ) : null}
                    {hasText(item.referenceUrl) ? (
                      <div className="pt-1">
                        <SecondaryButton
                          href={item.referenceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          size="sm"
                          icon={ExternalLink}
                        >
                          Reference
                        </SecondaryButton>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            </SubBlockCard>

            {/* Technical Goals */}
            <SubBlockCard
              title="Technical Goals"
              icon={Target}
              index={4}
              empty={goalItems.length === 0}
              className="md:col-span-2"
            >
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {goalItems.map((item, idx) => (
                  <li
                    key={item.id || `${item.title}-${idx}`}
                    className="space-y-1.5 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                        {item.title}
                      </span>
                      {hasText(item.area) ? (
                        <span className="rounded-[var(--radius-pill)] border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-accent)]">
                          {item.area}
                        </span>
                      ) : null}
                    </div>
                    {hasText(item.description) ? (
                      <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {item.description}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </SubBlockCard>
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
