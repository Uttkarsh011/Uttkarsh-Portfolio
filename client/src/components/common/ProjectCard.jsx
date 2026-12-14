import { ArrowRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import GlassCard from './GlassCard';
import SecondaryButton from './SecondaryButton';
import { GitHubIcon } from './SocialIcons';

/**
 * Built-in lime-on-dark placeholder visual rendered when a project has no previewImage yet.
 */
export function ProjectPreviewFrame({ project, className = '' }) {
  const numberLabel = String(project.order ?? '').padStart(2, '0') || '--';

  if (project.previewImage) {
    return (
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] ${className}`}
      >
        <img
          src={project.previewImage}
          alt={`${project.title} preview`}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] ${className}`}
    >
      <svg
        viewBox="0 0 320 200"
        aria-hidden="true"
        className="h-full w-full"
      >
        <defs>
          <pattern
            id={`proj-grid-${project.slug}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="var(--color-grid-line)"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect width="320" height="200" fill={`url(#proj-grid-${project.slug})`} />

        {/* Subtle corner brackets */}
        <path
          d="M 24 44 L 24 24 L 44 24 M 276 24 L 296 24 L 296 44 M 24 156 L 24 176 L 44 176 M 276 176 L 296 176 L 296 156"
          fill="none"
          stroke="var(--color-border-accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Center geometric badge */}
        <rect
          x="108"
          y="64"
          width="104"
          height="72"
          rx="14"
          fill="var(--color-bg-card)"
          stroke="var(--color-border-accent)"
          strokeWidth="1.2"
        />
        <text
          x="160"
          y="108"
          textAnchor="middle"
          fill="var(--color-accent)"
          fontFamily="var(--font-mono)"
          fontSize="26"
          fontWeight="700"
          letterSpacing="2"
        >
          {numberLabel}
        </text>
      </svg>
    </div>
  );
}

/**
 * Reusable portfolio project card displaying preview, title, status,
 * optional technology tags, optional external links, and case study link.
 */
export default function ProjectCard({ project }) {
  const hasTechnologies =
    Array.isArray(project.technologies) && project.technologies.length > 0;
  const hasGithub = Boolean(project.githubUrl);
  const hasLive = Boolean(project.liveUrl);

  return (
    <GlassCard className="flex h-full flex-col justify-between gap-5">
      <div className="space-y-4">
        <ProjectPreviewFrame project={project} />

        <div className="flex items-start justify-between gap-3">
          <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
            {project.title}
          </h3>

          {project.status ? (
            <span className="shrink-0 rounded-[var(--radius-pill)] border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-medium whitespace-nowrap text-[var(--color-accent)]">
              {project.status}
            </span>
          ) : null}
        </div>

        <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
          {project.shortDescription || 'Project details coming soon.'}
        </p>

        {hasTechnologies ? (
          <ul aria-label={`${project.title} technologies`} className="flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <li
                key={tech}
                className="rounded-[var(--radius-pill)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-primary)]"
              >
                {tech}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border-subtle)] pt-4">
        <Link
          to={`/projects/${project.slug}`}
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-accent)] transition-colors hover:text-[var(--color-accent-hover)]"
        >
          <span>View case study</span>
          <ArrowRight
            className="size-4 shrink-0 transition-transform duration-[var(--transition-fast)] group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>

        {hasGithub || hasLive ? (
          <div className="flex flex-wrap items-center gap-2">
            {hasGithub ? (
              <SecondaryButton
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                size="sm"
                icon={GitHubIcon}
                iconPosition="left"
              >
                GitHub
              </SecondaryButton>
            ) : null}

            {hasLive ? (
              <SecondaryButton
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                size="sm"
                icon={ExternalLink}
              >
                Live Demo
              </SecondaryButton>
            ) : null}
          </div>
        ) : null}
      </div>
    </GlassCard>
  );
}
