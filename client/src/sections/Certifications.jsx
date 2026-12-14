import { motion } from 'framer-motion';
import { Award, ExternalLink, Trophy } from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import SecondaryButton from '../components/common/SecondaryButton';
import SectionHeading from '../components/common/SectionHeading';
import SectionWrapper from '../components/common/SectionWrapper';
import {
  achievements as defaultAchievements,
  certifications as defaultCertifications,
  getPublishedAchievements,
  getPublishedCertifications,
} from '../data/certificationsData';

const cardEntrance = {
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

function CredentialCard({ item, index }) {
  const hasUrl = hasText(item.credentialUrl);
  const hasMeta = hasText(item.issuer) || hasText(item.date);

  return (
    <motion.li
      custom={index}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={cardEntrance}
      className="min-w-0"
    >
      <GlassCard className="flex h-full flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <h4 className="font-[family-name:var(--font-heading)] text-[length:var(--text-base)] font-semibold text-[var(--color-text-primary)]">
              {item.title}
            </h4>
            {hasText(item.type) ? (
              <span className="shrink-0 rounded-[var(--radius-pill)] border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-medium capitalize text-[var(--color-accent)]">
                {item.type}
              </span>
            ) : null}
          </div>

          {hasMeta ? (
            <p className="font-mono text-xs text-[var(--color-text-secondary)]">
              {[item.issuer, item.date].filter(hasText).join(' • ')}
            </p>
          ) : null}

          {hasText(item.description) ? (
            <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {item.description}
            </p>
          ) : null}
        </div>

        {hasUrl ? (
          <div className="border-t border-[var(--color-border-subtle)] pt-3">
            <SecondaryButton
              href={item.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              size="sm"
              icon={ExternalLink}
            >
              View Credential
            </SecondaryButton>
          </div>
        ) : null}
      </GlassCard>
    </motion.li>
  );
}

function CredentialGroup({ title, icon: Icon, items, emptyMessage }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
        <Icon className="size-5 shrink-0" aria-hidden="true" />
        <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
          {title}
        </h3>
      </div>

      {items.length === 0 ? (
        <GlassCard hoverable={false} className="flex items-center gap-3 py-5">
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)]"
          >
            <Icon className="size-4" />
          </span>
          <p className="text-sm text-[var(--color-text-secondary)]">{emptyMessage}</p>
        </GlassCard>
      ) : (
        <ul className="grid grid-cols-1 gap-4">
          {items.map((item, index) => (
            <CredentialCard key={item.id || `${item.title}-${index}`} item={item} index={index} />
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Certifications and Achievements section (#certifications).
 */
export default function Certifications({
  headingAs = 'h2',
  certifications = defaultCertifications,
  achievements = defaultAchievements,
}) {
  const publishedCertifications = getPublishedCertifications(certifications);
  const publishedAchievements = getPublishedAchievements(achievements);

  return (
    <SectionWrapper
      id="certifications"
      ariaLabelledBy="certifications-heading"
      className="border-t border-[var(--color-border-subtle)]"
    >
      <div className="space-y-8">
        <SectionHeading
          as={headingAs}
          headingId="certifications-heading"
          eyebrow="Credentials"
          title="Certifications and Achievements"
          description="Verified certifications, courses, competitions, and hackathons."
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <CredentialGroup
            title="Certifications and Courses"
            icon={Award}
            items={publishedCertifications}
            emptyMessage="No certifications added yet."
          />

          <CredentialGroup
            title="Achievements, Competitions and Hackathons"
            icon={Trophy}
            items={publishedAchievements}
            emptyMessage="No achievements added yet."
          />
        </div>
      </div>
    </SectionWrapper>
  );
}
