import { ArrowLeft, Compass } from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import LoadingIndicator from '../components/common/LoadingIndicator';
import PrimaryButton from '../components/common/PrimaryButton';
import SecondaryButton from '../components/common/SecondaryButton';
import SectionHeading from '../components/common/SectionHeading';
import SectionWrapper from '../components/common/SectionWrapper';

/**
 * Reusable Phase 02 route scaffold for top-level navigation pages prior to feature implementation.
 */
export default function SectionPage({ id, title }) {
  return (
    <SectionWrapper id={`${id}-page`} ariaLabelledBy={`${id}-route-heading`}>
      <GlassCard className="space-y-6">
        <SectionHeading
          as="h1"
          headingId={`${id}-route-heading`}
          eyebrow={`ROUTE // /${id}`}
          title={title}
          description={`Dedicated React Router view for ${title}. Page content will be built in a subsequent phase.`}
        />

        <div className="flex flex-wrap items-center gap-3">
          <PrimaryButton to="/" icon={ArrowLeft} iconPosition="left">
            Back to Home
          </PrimaryButton>
          <SecondaryButton to={`/#${id}`} icon={Compass}>
            Jump to #{id} Section
          </SecondaryButton>
        </div>

        <div className="border-t border-[var(--color-border-subtle)] pt-4">
          <LoadingIndicator size="sm" label="Route shell active" />
        </div>
      </GlassCard>
    </SectionWrapper>
  );
}
