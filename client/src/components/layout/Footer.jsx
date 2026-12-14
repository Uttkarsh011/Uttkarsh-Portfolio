import { ArrowUpRight, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND_MARK, NAV_ITEMS } from '../../data/navigation';
import { siteMeta } from '../../data/siteMeta';
import PageContainer from '../common/PageContainer';

function LinkedInIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function GitHubIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    label: 'LinkedIn',
    href: siteMeta.links.linkedin,
    icon: LinkedInIcon,
    external: true,
  },
  {
    label: 'GitHub',
    href: siteMeta.links.github,
    icon: GitHubIcon,
    external: true,
  },
  {
    label: siteMeta.links.email,
    href: `mailto:${siteMeta.links.email}`,
    icon: Mail,
    external: false,
  },
];

/**
 * Shared site footer with identity, safe external links, internal navigation,
 * and automatically updated copyright year.
 */
export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)]/90 backdrop-blur-sm">
      <PageContainer className="pt-10 pb-24">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
          {/* Identity & Role */}
          <div className="space-y-2 md:col-span-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-[family-name:var(--font-heading)] text-base font-bold tracking-[0.06em] text-[var(--color-text-primary)] uppercase"
            >
              <span
                className="size-2 shrink-0 rounded-full bg-[var(--color-accent)]"
                aria-hidden="true"
              />
              <span>{BRAND_MARK}</span>
            </Link>
            <p className="text-sm font-medium text-[var(--color-text-primary)]">
              {siteMeta.developerName}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">{siteMeta.title}</p>
          </div>

          {/* Navigation */}
          <nav aria-label="Footer navigation" className="md:col-span-4">
            <h2 className="mb-3 font-mono text-[11px] tracking-[0.16em] text-[var(--color-text-secondary)] uppercase">
              Navigation
            </h2>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.path}
                    className="text-xs font-medium text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:text-[var(--color-accent)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Connect */}
          <div className="md:col-span-4">
            <h2 className="mb-3 font-mono text-[11px] tracking-[0.16em] text-[var(--color-text-secondary)] uppercase">
              Connect
            </h2>
            <ul className="space-y-2">
              {SOCIAL_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.label} className="min-w-0">
                    <a
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      className="group inline-flex max-w-full items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)] hover:text-[var(--color-accent)]"
                    >
                      <Icon className="size-3.5 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                      <span className="break-all">{item.label}</span>
                      {item.external ? (
                        <ArrowUpRight
                          className="size-3 shrink-0 opacity-70 transition-transform duration-[var(--transition-fast)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      ) : null}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[var(--color-border-subtle)] pt-5 font-mono text-[11px] text-[var(--color-text-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <span>
            &copy; {currentYear} {siteMeta.developerName}. All rights reserved.
          </span>
          <span>{siteMeta.title}</span>
        </div>
      </PageContainer>
    </footer>
  );
}
