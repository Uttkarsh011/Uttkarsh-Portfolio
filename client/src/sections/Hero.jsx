import { motion } from 'framer-motion';
import { ArrowRight, FileText, Mail } from 'lucide-react';
import DeveloperAvatar from '../components/common/DeveloperAvatar';
import PageContainer from '../components/common/PageContainer';
import PrimaryButton from '../components/common/PrimaryButton';
import SecondaryButton from '../components/common/SecondaryButton';
import { SectionErrorCard, SectionLoadingSkeleton } from '../components/common/SectionStatus';
import { GitHubIcon, LinkedInIcon } from '../components/common/SocialIcons';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { getProfile } from '../services/portfolioService';
import { scrollToSectionById } from '../utils/scroll';

/**
 * Scroll smoothly (or instantly under reduced motion) to a section ID on the page.
 */
function scrollToSection(event, sectionId) {
  if (!scrollToSectionById(sectionId)) {
    return;
  }
  event.preventDefault();
  window.history.replaceState(null, '', `/#${sectionId}`);
}

function buildSocialLinks(profile) {
  if (!profile?.social) return [];
  const items = [];
  if (profile.social.github) {
    items.push({
      label: `${profile.name} on GitHub`,
      href: profile.social.github,
      icon: GitHubIcon,
      external: true,
    });
  }
  if (profile.social.linkedin) {
    items.push({
      label: `${profile.name} on LinkedIn`,
      href: profile.social.linkedin,
      icon: LinkedInIcon,
      external: true,
    });
  }
  if (profile.social.email) {
    items.push({
      label: `Email ${profile.name}`,
      href: `mailto:${profile.social.email}`,
      icon: Mail,
      external: false,
    });
  }
  return items;
}

/**
 * Primary Hero section (#home) featuring API-backed identity, intro, CTAs,
 * social links, and stylized geometric developer SVG avatar.
 */
export default function Hero() {
  const { data: profile, loading, error, retry } = usePortfolioData(getProfile, {
    key: 'profile',
  });

  const socialLinks = buildSocialLinks(profile);

  return (
    <section
      id="home"
      tabIndex={-1}
      aria-labelledby="hero-heading"
      className="scroll-mt-32 py-12 outline-none sm:py-16 lg:flex lg:min-h-[calc(100dvb-4rem)] lg:items-center lg:py-14"
    >
      <PageContainer>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Intro & Actions */}
          <div className="min-w-0 lg:col-span-7">
            {loading ? (
              <SectionLoadingSkeleton label="Loading profile" rows={4} minHeightClass="min-h-[290px]" />
            ) : error || !profile ? (
              <SectionErrorCard
                message={error?.message || 'Unable to load profile information right now.'}
                onRetry={retry}
              />
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                {profile.eyebrow ? (
                  <div className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] px-3.5 py-1.5 font-mono text-xs font-medium tracking-[0.14em] text-[var(--color-accent)] uppercase">
                    <span
                      className="size-1.5 rounded-full bg-[var(--color-accent)] shadow-[0_0_10px_var(--color-accent)]"
                      aria-hidden="true"
                    />
                    <span>{profile.eyebrow}</span>
                  </div>
                ) : null}

                <div className="space-y-3">
                  <h1
                    id="hero-heading"
                    className="font-[family-name:var(--font-heading)] text-[2.5rem] font-bold leading-[1.03] tracking-[-0.03em] text-[var(--color-text-primary)] sm:text-[3.5rem] lg:text-[4.5rem] xl:text-[5rem]"
                  >
                    {profile.firstName}{' '}
                    <span className="text-[var(--color-accent)]">{profile.lastName}</span>
                  </h1>

                  <p className="font-[family-name:var(--font-heading)] text-xl font-medium text-[var(--color-text-primary)] sm:text-2xl">
                    {profile.title}
                  </p>
                </div>

                <p className="max-w-xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
                  {profile.shortIntro}
                </p>

                {/* Primary & Secondary CTAs */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <PrimaryButton
                    href="#projects"
                    onClick={(event) => scrollToSection(event, 'projects')}
                    icon={ArrowRight}
                  >
                    View Projects
                  </PrimaryButton>

                  <SecondaryButton
                    href="#contact"
                    onClick={(event) => scrollToSection(event, 'contact')}
                  >
                    Contact Me
                  </SecondaryButton>

                  <SecondaryButton
                    href="#resume"
                    onClick={(event) => scrollToSection(event, 'resume')}
                    icon={FileText}
                    iconPosition="left"
                  >
                    Resume
                  </SecondaryButton>
                </div>

                {/* Social Links */}
                {socialLinks.length > 0 ? (
                  <div className="flex items-center gap-3 pt-2">
                    <span className="font-mono text-xs tracking-wider text-[var(--color-text-secondary)] uppercase">
                      Connect
                    </span>
                    <span className="h-px w-6 bg-[var(--color-border-strong)]" aria-hidden="true" />
                    <ul className="flex items-center gap-2.5">
                      {socialLinks.map((item) => {
                        const Icon = item.icon;
                        return (
                          <li key={item.label}>
                            <motion.a
                              href={item.href}
                              target={item.external ? '_blank' : undefined}
                              rel={item.external ? 'noopener noreferrer' : undefined}
                              aria-label={item.label}
                              whileHover={{ y: -2 }}
                              whileTap={{ scale: 0.96 }}
                              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                              className="inline-flex size-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:border-[var(--color-border-accent)] hover:text-[var(--color-accent)]"
                            >
                              <Icon className="size-4" aria-hidden="true" />
                            </motion.a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}
              </motion.div>
            )}
          </div>

          {/* Stylized Inline SVG Avatar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0 lg:col-span-5"
          >
            <DeveloperAvatar />
          </motion.div>
        </div>
      </PageContainer>
    </section>
  );
}
