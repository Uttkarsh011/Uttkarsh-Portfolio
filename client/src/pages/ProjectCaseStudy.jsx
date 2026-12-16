import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import GlassCard from '../components/common/GlassCard';
import PageContainer from '../components/common/PageContainer';
import PrimaryButton from '../components/common/PrimaryButton';
import { ProjectPreviewFrame } from '../components/common/ProjectCard';
import SecondaryButton from '../components/common/SecondaryButton';
import { SectionErrorCard, SectionLoadingSkeleton } from '../components/common/SectionStatus';
import { GitHubIcon } from '../components/common/SocialIcons';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { getProject, getProjects } from '../services/portfolioService';

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function normalizeLinks(links) {
  if (!links) return [];
  if (Array.isArray(links)) {
    return links.filter((item) => item && hasText(item.url));
  }
  if (typeof links === 'object') {
    return Object.entries(links)
      .filter(([, url]) => hasText(url))
      .map(([label, url]) => ({ label, url }));
  }
  return [];
}

/**
 * Dynamic project case-study route (/projects/:slug) backed by the Express API.
 * Distinguishes 404 not-found responses from transient API errors.
 */
export default function ProjectCaseStudy({ items }) {
  const { slug } = useParams();
  const hasOverride = Array.isArray(items);

  const {
    data: apiProject,
    loading,
    error,
    retry,
  } = usePortfolioData(() => getProject(slug), {
    key: `project:${slug || ''}`,
    enabled: !hasOverride && Boolean(slug),
  });

  const { data: apiProjectsList } = usePortfolioData(getProjects, {
    key: 'projects',
    enabled: !hasOverride,
  });

  const publishedProjects = hasOverride
    ? items.filter((item) => item && item.published === true)
    : Array.isArray(apiProjectsList)
      ? apiProjectsList
      : [];

  const overrideIndex = hasOverride
    ? publishedProjects.findIndex((item) => item.slug === slug)
    : -1;
  const project = hasOverride
    ? overrideIndex >= 0
      ? publishedProjects[overrideIndex]
      : null
    : apiProject;

  if (!hasOverride && loading) {
    return (
      <section aria-label="Loading project case study" className="py-12 sm:py-16">
        <PageContainer size="narrow">
          <SectionLoadingSkeleton label="Loading project case study" rows={5} minHeightClass="min-h-[320px]" />
        </PageContainer>
      </section>
    );
  }

  const isNotFoundError = error?.status === 404 || error?.status === 400;

  if (!hasOverride && error && !isNotFoundError) {
    return (
      <section aria-label="Project load error" className="py-16 sm:py-24">
        <PageContainer size="narrow">
          <div className="space-y-5">
            <SecondaryButton to="/#projects" size="sm" icon={ArrowLeft} iconPosition="left">
              Back to Projects
            </SecondaryButton>
            <SectionErrorCard
              message={error.message || 'Unable to load this project case study right now.'}
              onRetry={retry}
            />
          </div>
        </PageContainer>
      </section>
    );
  }

  if (!project || isNotFoundError) {
    return (
      <section aria-labelledby="not-found-heading" className="py-16 sm:py-24">
        <PageContainer size="narrow">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <GlassCard className="space-y-6 text-center">
              <p className="font-mono text-xs tracking-[0.18em] text-[var(--color-accent)] uppercase">
                404 // CASE STUDY
              </p>
              <h1
                id="not-found-heading"
                className="font-[family-name:var(--font-heading)] text-[length:var(--text-3xl)] font-bold text-[var(--color-text-primary)]"
              >
                Project not found
              </h1>
              <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--color-text-secondary)]">
                The requested project case study does not exist or has not been published yet.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <PrimaryButton to="/#projects" icon={ArrowLeft} iconPosition="left">
                  Back to Projects
                </PrimaryButton>
                <SecondaryButton to="/projects">View All Projects</SecondaryButton>
              </div>
            </GlassCard>
          </motion.div>
        </PageContainer>
      </section>
    );
  }

  const currentIndex = publishedProjects.findIndex((item) => item.slug === project.slug);
  const prevProject = currentIndex > 0 ? publishedProjects[currentIndex - 1] : null;
  const nextProject =
    currentIndex >= 0 && currentIndex < publishedProjects.length - 1
      ? publishedProjects[currentIndex + 1]
      : null;

  const cs = project.caseStudy || {};
  const features = Array.isArray(cs.features) ? cs.features.filter(hasText) : [];
  const technologies =
    Array.isArray(cs.technologies) && cs.technologies.length > 0
      ? cs.technologies.filter(hasText)
      : Array.isArray(project.technologies)
        ? project.technologies.filter(hasText)
        : [];
  const extraLinks = normalizeLinks(cs.links);

  const textSections = [
    { key: 'overview', title: 'Overview', content: cs.overview },
    { key: 'problem', title: 'Problem', content: cs.problem },
    { key: 'approach', title: 'Approach', content: cs.approach },
    { key: 'challenges', title: 'Challenges', content: cs.challenges },
    { key: 'outcome', title: 'Outcome', content: cs.outcome },
  ].filter((sec) => hasText(sec.content));

  const hasAnyCaseStudyContent =
    textSections.length > 0 ||
    features.length > 0 ||
    technologies.length > 0 ||
    extraLinks.length > 0;

  const hasGithub = hasText(project.githubUrl);
  const hasLive = hasText(project.liveUrl);

  return (
    <article aria-labelledby="case-study-heading" className="py-12 sm:py-16">
      <PageContainer size="narrow">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-8"
        >
          {/* Back link */}
          <div>
            <SecondaryButton to="/#projects" size="sm" icon={ArrowLeft} iconPosition="left">
              Back to Projects
            </SecondaryButton>
          </div>

          {/* Header */}
          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              {project.status ? (
                <span className="rounded-[var(--radius-pill)] border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] px-3 py-1 font-mono text-xs font-medium text-[var(--color-accent)]">
                  {project.status}
                </span>
              ) : null}
              <span className="font-mono text-xs tracking-wider text-[var(--color-text-secondary)]">
                /{project.slug}
              </span>
            </div>

            <h1
              id="case-study-heading"
              className="font-[family-name:var(--font-heading)] text-[length:var(--text-3xl)] font-bold leading-[1.12] text-[var(--color-text-primary)]"
            >
              {project.title}
            </h1>

            {hasText(project.shortDescription) ? (
              <p className="text-[length:var(--text-base)] leading-relaxed text-[var(--color-text-secondary)]">
                {project.shortDescription}
              </p>
            ) : null}

            {hasGithub || hasLive ? (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {hasGithub ? (
                  <SecondaryButton
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="sm"
                    icon={GitHubIcon}
                    iconPosition="left"
                  >
                    GitHub Repository
                  </SecondaryButton>
                ) : null}
                {hasLive ? (
                  <PrimaryButton
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="sm"
                    icon={ExternalLink}
                  >
                    Live Demo
                  </PrimaryButton>
                ) : null}
              </div>
            ) : null}
          </header>

          {/* Preview area */}
          <ProjectPreviewFrame project={project} />

          {/* Case study body */}
          {!hasAnyCaseStudyContent ? (
            <GlassCard hoverable={false}>
              <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                Project details coming soon.
              </p>
            </GlassCard>
          ) : (
            <div className="space-y-6">
              {textSections.slice(0, 3).map((sec) => (
                <GlassCard key={sec.key} hoverable={false} className="space-y-2.5">
                  <h2 className="font-[family-name:var(--font-heading)] text-[length:var(--text-xl)] font-semibold text-[var(--color-text-primary)]">
                    {sec.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {sec.content}
                  </p>
                </GlassCard>
              ))}

              {features.length > 0 ? (
                <GlassCard hoverable={false} className="space-y-3">
                  <h2 className="font-[family-name:var(--font-heading)] text-[length:var(--text-xl)] font-semibold text-[var(--color-text-primary)]">
                    Features
                  </h2>
                  <ul className="space-y-2 text-sm text-[var(--color-text-secondary)]">
                    {features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--color-accent)]"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              ) : null}

              {technologies.length > 0 ? (
                <GlassCard hoverable={false} className="space-y-3">
                  <h2 className="font-[family-name:var(--font-heading)] text-[length:var(--text-xl)] font-semibold text-[var(--color-text-primary)]">
                    Technologies
                  </h2>
                  <ul className="flex flex-wrap gap-2">
                    {technologies.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-[var(--radius-pill)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] px-3 py-1 text-xs font-medium text-[var(--color-text-primary)]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              ) : null}

              {textSections.slice(3).map((sec) => (
                <GlassCard key={sec.key} hoverable={false} className="space-y-2.5">
                  <h2 className="font-[family-name:var(--font-heading)] text-[length:var(--text-xl)] font-semibold text-[var(--color-text-primary)]">
                    {sec.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {sec.content}
                  </p>
                </GlassCard>
              ))}

              {extraLinks.length > 0 ? (
                <GlassCard hoverable={false} className="space-y-3">
                  <h2 className="font-[family-name:var(--font-heading)] text-[length:var(--text-xl)] font-semibold text-[var(--color-text-primary)]">
                    Links
                  </h2>
                  <ul className="flex flex-wrap gap-3">
                    {extraLinks.map((link) => (
                      <li key={`${link.label}-${link.url}`}>
                        <SecondaryButton
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          size="sm"
                          icon={ExternalLink}
                        >
                          {link.label}
                        </SecondaryButton>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              ) : null}
            </div>
          )}

          {/* Previous / Next Navigation */}
          {prevProject || nextProject ? (
            <nav
              aria-label="Project pagination"
              className="grid grid-cols-1 gap-4 border-t border-[var(--color-border-subtle)] pt-8 sm:grid-cols-2"
            >
              <div>
                {prevProject ? (
                  <Link
                    to={`/projects/${prevProject.slug}`}
                    className="portfolio-glass-surface group flex flex-col gap-1 rounded-[var(--radius-lg)] p-4 transition-colors hover:border-[var(--color-border-accent)]"
                  >
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--color-text-secondary)] uppercase">
                      <ArrowLeft className="size-3.5" aria-hidden="true" />
                      Previous Project
                    </span>
                    <span className="font-[family-name:var(--font-heading)] text-base font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-accent)]">
                      {prevProject.title}
                    </span>
                  </Link>
                ) : null}
              </div>

              <div>
                {nextProject ? (
                  <Link
                    to={`/projects/${nextProject.slug}`}
                    className="portfolio-glass-surface group flex flex-col items-start gap-1 rounded-[var(--radius-lg)] p-4 text-left transition-colors hover:border-[var(--color-border-accent)] sm:items-end sm:text-right"
                  >
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--color-text-secondary)] uppercase">
                      Next Project
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </span>
                    <span className="font-[family-name:var(--font-heading)] text-base font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-accent)]">
                      {nextProject.title}
                    </span>
                  </Link>
                ) : null}
              </div>
            </nav>
          ) : null}
        </motion.div>
      </PageContainer>
    </article>
  );
}
