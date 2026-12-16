import { ExternalLink, Mail } from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import PrimaryButton from '../components/common/PrimaryButton';
import SecondaryButton from '../components/common/SecondaryButton';
import SectionHeading from '../components/common/SectionHeading';
import { SectionErrorCard, SectionLoadingSkeleton } from '../components/common/SectionStatus';
import SectionWrapper from '../components/common/SectionWrapper';
import { GitHubIcon, LinkedInIcon } from '../components/common/SocialIcons';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { getProfile } from '../services/portfolioService';

/**
 * Contact section (#contact / /contact):
 * Direct verified communication links (Email, LinkedIn, GitHub) without a backend form.
 */
export default function Contact({ headingAs = 'h2' }) {
  const { data: profile, loading, error, retry: reload } = usePortfolioData(getProfile, {
    key: 'profile',
  });

  const social = profile?.social || {};

  return (
    <SectionWrapper
      id="contact"
      ariaLabelledBy="contact-heading"
      className="border-t border-[var(--color-border-subtle)]"
    >
      <div className="space-y-10">
        <SectionHeading
          as={headingAs}
          headingId="contact-heading"
          eyebrow="Contact"
          title="Get in Touch"
          description="Open to AI/ML Engineering, Machine Learning, and Software Engineering internships, as well as collaborative development opportunities."
        />

        {loading ? (
          <SectionLoadingSkeleton cards={3} />
        ) : error ? (
          <SectionErrorCard error={error} onRetry={reload} />
        ) : !profile ? (
          <SectionErrorCard
            error={new Error('Contact details are currently unavailable.')}
            onRetry={reload}
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            <GlassCard className="flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="inline-flex size-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                  <Mail className="size-5" aria-hidden="true" />
                </div>
                <h3 className="font-[family-name:var(--font-heading)] text-base font-bold text-[var(--color-text-primary)]">
                  Email
                </h3>
                <p className="break-all font-mono text-xs text-[var(--color-text-secondary)]">
                  {social.email}
                </p>
              </div>
              {social.email ? (
                <PrimaryButton href={`mailto:${social.email}`} size="sm" icon={Mail}>
                  Send Email
                </PrimaryButton>
              ) : null}
            </GlassCard>

            <GlassCard className="flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="inline-flex size-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                  <LinkedInIcon className="size-5" />
                </div>
                <h3 className="font-[family-name:var(--font-heading)] text-base font-bold text-[var(--color-text-primary)]">
                  LinkedIn
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Connect for internships, engineering roles, and professional updates.
                </p>
              </div>
              {social.linkedin ? (
                <SecondaryButton href={social.linkedin} size="sm" icon={ExternalLink}>
                  Open LinkedIn
                </SecondaryButton>
              ) : null}
            </GlassCard>

            <GlassCard className="flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="inline-flex size-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                  <GitHubIcon className="size-5" />
                </div>
                <h3 className="font-[family-name:var(--font-heading)] text-base font-bold text-[var(--color-text-primary)]">
                  GitHub
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Explore repositories, implementations, and ongoing engineering work.
                </p>
              </div>
              {social.github ? (
                <SecondaryButton href={social.github} size="sm" icon={ExternalLink}>
                  Open GitHub
                </SecondaryButton>
              ) : null}
            </GlassCard>
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
