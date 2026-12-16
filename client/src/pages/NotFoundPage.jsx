import { ArrowLeft, FolderGit2 } from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import PrimaryButton from '../components/common/PrimaryButton';
import SecondaryButton from '../components/common/SecondaryButton';
import SectionWrapper from '../components/common/SectionWrapper';

/**
 * Friendly 404 page for unknown public routes.
 */
export default function NotFoundPage() {
  return (
    <SectionWrapper id="not-found" ariaLabelledBy="not-found-heading">
      <GlassCard hoverable={false} className="mx-auto max-w-xl space-y-6 text-center">
        <div className="space-y-2">
          <p className="font-mono text-xs tracking-wider text-[var(--color-accent)] uppercase">
            404 · Page Not Found
          </p>
          <h1
            id="not-found-heading"
            className="font-[family-name:var(--font-heading)] text-[length:var(--text-3xl)] font-bold text-[var(--color-text-primary)]"
          >
            Route Does Not Exist
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            The page you requested could not be found on this portfolio.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <PrimaryButton to="/" icon={ArrowLeft} iconPosition="left">
            Back to Home
          </PrimaryButton>
          <SecondaryButton to="/#projects" icon={FolderGit2}>
            View Projects
          </SecondaryButton>
        </div>
      </GlassCard>
    </SectionWrapper>
  );
}
