import { ArrowRight, Layers } from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import SecondaryButton from '../components/common/SecondaryButton';
import SectionWrapper from '../components/common/SectionWrapper';
import { NAV_ITEMS } from '../data/navigation';
import About from '../sections/About';
import Hero from '../sections/Hero';
import Projects from '../sections/Projects';
import Skills from '../sections/Skills';

const UPCOMING_SECTIONS = NAV_ITEMS.filter(
  (item) =>
    item.id !== 'home' &&
    item.id !== 'about' &&
    item.id !== 'skills' &&
    item.id !== 'projects'
);

/**
 * Main portfolio page rendering Hero (#home), About (#about), Skills (#skills),
 * Projects (#projects), and Phase 2 placeholder anchors for upcoming sections.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Projects />

      {UPCOMING_SECTIONS.map((section) => (
        <SectionWrapper
          key={section.id}
          id={section.id}
          ariaLabelledBy={`section-heading-${section.id}`}
          className="border-t border-[var(--color-border-subtle)]"
        >
          <GlassCard className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-[var(--color-accent)] uppercase">
                <Layers className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Section Anchor #{section.id}</span>
              </div>
              <h2
                id={`section-heading-${section.id}`}
                className="font-[family-name:var(--font-heading)] text-[length:var(--text-2xl)] font-bold text-[var(--color-text-primary)]"
              >
                {section.label}
              </h2>
              <p className="max-w-xl text-sm text-[var(--color-text-secondary)]">
                Layout anchor and scrollspy target reserved for upcoming implementation phases.
              </p>
            </div>

            <div className="shrink-0">
              <SecondaryButton to={section.path} size="sm" icon={ArrowRight}>
                View {section.label} Route
              </SecondaryButton>
            </div>
          </GlassCard>
        </SectionWrapper>
      ))}
    </>
  );
}
