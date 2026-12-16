import { lazy, Suspense } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Code2,
  Cpu,
  ExternalLink,
  FolderGit2,
  GitBranch,
  GraduationCap,
} from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import SecondaryButton from '../components/common/SecondaryButton';
import SectionHeading from '../components/common/SectionHeading';
import { SectionErrorCard, SectionLoadingSkeleton } from '../components/common/SectionStatus';
import SectionWrapper from '../components/common/SectionWrapper';
import { GitHubIcon } from '../components/common/SocialIcons';
import { usePortfolioData } from '../hooks/usePortfolioData';
import {
  getAchievements,
  getCertifications,
  getGithubProgress,
  getLearning,
  getProjects,
  getSkills,
} from '../services/portfolioService';

const GithubLanguageChart = lazy(() => import('../components/progress/GithubLanguageChart'));

function formatShortDate(iso) {
  if (!iso) return 'Not available';
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return String(iso);
  return new Date(parsed).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function StatTile({ icon: Icon, label, value, helper }) {
  return (
    <GlassCard className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[var(--color-text-secondary)]">
        <span className="font-mono text-xs tracking-wider uppercase">{label}</span>
        <Icon className="size-4 text-[var(--color-accent)]" aria-hidden="true" />
      </div>
      <p className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--color-text-primary)]">
        {value}
      </p>
      {helper ? <p className="text-xs text-[var(--color-text-secondary)]">{helper}</p> : null}
    </GlassCard>
  );
}

/**
 * Progress Dashboard (#progress / /progress):
 * Combines real server-cached public GitHub API data with honest manual learning logs
 * and published portfolio record counts.
 */
export default function Progress({ headingAs = 'h2' }) {
  const {
    data: github,
    loading: loadingGithub,
    error: githubError,
    retry: reloadGithub,
  } = usePortfolioData(getGithubProgress, { key: 'github' });

  const { data: learning } = usePortfolioData(getLearning, { key: 'learning' });
  const { data: skills } = usePortfolioData(getSkills, { key: 'skills' });
  const { data: projects } = usePortfolioData(getProjects, { key: 'projects' });
  const { data: certifications } = usePortfolioData(getCertifications, { key: 'certifications' });
  const { data: achievements } = usePortfolioData(getAchievements, { key: 'achievements' });

  const totalSkills = Array.isArray(skills)
    ? skills.reduce((sum, cat) => sum + (Array.isArray(cat.skills) ? cat.skills.length : 0), 0)
    : 0;

  const learningCount =
    (learning?.currentlyLearning?.length || 0) +
    (learning?.milestones?.length || 0) +
    (learning?.completedCourses?.length || 0) +
    (learning?.learningRecords?.length || 0) +
    (learning?.technicalGoals?.length || 0);

  return (
    <SectionWrapper
      id="progress"
      ariaLabelledBy="progress-heading"
      className="border-t border-[var(--color-border-subtle)]"
    >
      <div className="space-y-10">
        <SectionHeading
          as={headingAs}
          headingId="progress-heading"
          eyebrow="Progress"
          title="Engineering & GitHub Progress"
          description="Live public GitHub metrics cached by the backend, paired with manually updated portfolio logs."
        />

        {/* Portfolio Snapshot (exact counts from published database records) */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile icon={FolderGit2} label="Published Projects" value={String(projects?.length ?? 0)} />
          <StatTile icon={Cpu} label="Technical Skills" value={String(totalSkills)} helper="Names only" />
          <StatTile
            icon={Award}
            label="Credentials"
            value={String((certifications?.length ?? 0) + (achievements?.length ?? 0))}
            helper="Certifications & achievements"
          />
          <StatTile
            icon={BookOpen}
            label="Learning Logs"
            value={String(learningCount)}
            helper={
              learning?.lastUpdated
                ? `Manually updated · ${formatShortDate(learning.lastUpdated)}`
                : 'Manually updated'
            }
          />
        </div>

        {/* GitHub Public API Dashboard */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <GitHubIcon className="size-5 text-[var(--color-accent)]" />
              <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-xl)] font-bold text-[var(--color-text-primary)]">
                Public GitHub Activity
              </h3>
            </div>
            {github?.fetchedAt ? (
              <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                Last updated: {formatShortDate(github.fetchedAt)}
                {github.stale ? ' (cached)' : ''}
              </span>
            ) : null}
          </div>

          {loadingGithub ? (
            <SectionLoadingSkeleton cards={3} />
          ) : githubError ? (
            <SectionErrorCard error={githubError} onRetry={reloadGithub} />
          ) : !github?.available ? (
            <GlassCard hoverable={false} className="space-y-2">
              <p className="text-sm font-medium text-[var(--color-text-primary)]">
                GitHub statistics are temporarily unavailable.
              </p>
              <p className="text-xs text-[var(--color-text-secondary)]">
                {github?.reason || 'The unauthenticated public GitHub API could not be reached right now.'}
              </p>
            </GlassCard>
          ) : (
            <div className="space-y-6">
              {/* Public profile metrics + honest Not available notes */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatTile
                  icon={FolderGit2}
                  label="Public Repositories"
                  value={String(github.profile?.publicRepos ?? github.repositories?.length ?? 0)}
                  helper={github.profile?.login ? `@${github.profile.login}` : undefined}
                />
                <StatTile
                  icon={Code2}
                  label="Languages Detected"
                  value={String(github.languages?.length ?? 0)}
                  helper="Across public repositories"
                />
                <StatTile
                  icon={GitBranch}
                  label="Contributions"
                  value={github.contributionsNote || 'Not available'}
                  helper="Requires authenticated GraphQL API"
                />
                <StatTile
                  icon={Activity}
                  label="Commit Count"
                  value={github.commitsNote || 'Not available'}
                  helper="Private & multi-branch commits excluded"
                />
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                {/* Language breakdown chart */}
                <GlassCard hoverable={false} className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-[family-name:var(--font-heading)] text-base font-bold text-[var(--color-text-primary)]">
                      Repository Languages
                    </h4>
                    <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                      By repo count
                    </span>
                  </div>

                  {github.languages?.length > 0 ? (
                    <Suspense
                      fallback={
                        <div className="flex h-44 items-center justify-center text-xs text-[var(--color-text-secondary)]">
                          Loading chart...
                        </div>
                      }
                    >
                      <GithubLanguageChart languages={github.languages} />
                    </Suspense>
                  ) : (
                    <p className="text-sm text-[var(--color-text-secondary)]">
                      No primary languages reported on public repositories.
                    </p>
                  )}
                </GlassCard>

                {/* Recent public events */}
                <GlassCard hoverable={false} className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-[family-name:var(--font-heading)] text-base font-bold text-[var(--color-text-primary)]">
                      Recent Public Events
                    </h4>
                    {github.profile?.htmlUrl ? (
                      <a
                        href={github.profile.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-[var(--color-accent)] hover:underline"
                      >
                        GitHub Profile
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>

                  {github.recentActivity?.length > 0 ? (
                    <ul className="space-y-2.5">
                      {github.recentActivity.slice(0, 6).map((event) => (
                        <li
                          key={event.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-mono text-[var(--color-accent)]">{event.type}</span>
                            {event.repo ? (
                              <span className="ml-2 text-[var(--color-text-primary)]">{event.repo}</span>
                            ) : null}
                          </div>
                          {event.createdAt ? (
                            <span className="font-mono text-[var(--color-text-secondary)]">
                              {formatShortDate(event.createdAt)}
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-[var(--color-text-secondary)]">
                      No recent public events returned by GitHub.
                    </p>
                  )}
                </GlassCard>
              </div>

              {/* Public repositories preview */}
              {github.repositories?.length > 0 ? (
                <GlassCard hoverable={false} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h4 className="font-[family-name:var(--font-heading)] text-base font-bold text-[var(--color-text-primary)]">
                      Recent Public Repositories
                    </h4>
                    {github.profile?.htmlUrl ? (
                      <SecondaryButton
                        href={github.profile.htmlUrl}
                        size="sm"
                        icon={ExternalLink}
                      >
                        View All on GitHub
                      </SecondaryButton>
                    ) : null}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {github.repositories.slice(0, 6).map((repo) => (
                      <a
                        key={repo.name}
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-3.5 transition-colors hover:border-[var(--color-border-accent)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-mono text-xs font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-accent)]">
                            {repo.name}
                          </span>
                          <ExternalLink className="size-3.5 shrink-0 text-[var(--color-text-secondary)]" aria-hidden="true" />
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-[11px] text-[var(--color-text-secondary)]">
                          <span>{repo.language || 'Language not set'}</span>
                          <span>Stars: {repo.stars}</span>
                          {repo.pushedAt ? <span>Pushed {formatShortDate(repo.pushedAt)}</span> : null}
                        </div>
                      </a>
                    ))}
                  </div>
                </GlassCard>
              ) : null}
            </div>
          )}
        </div>

        {/* Manual Learning Status Summary */}
        <GlassCard hoverable={false} className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <GraduationCap className="mt-0.5 size-5 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-[family-name:var(--font-heading)] text-sm font-bold text-[var(--color-text-primary)]">
                Learning Progress — Manually updated
              </p>
              <p className="text-xs text-[var(--color-text-secondary)]">
                {learningCount > 0
                  ? `${learningCount} learning record(s) published. Last updated: ${
                      learning?.lastUpdated ? formatShortDate(learning.lastUpdated) : 'Not recorded'
                    }.`
                  : 'No learning logs or milestones have been published yet.'}
              </p>
            </div>
          </div>
          <SecondaryButton to="/#learning" size="sm">
            View Learning Section
          </SecondaryButton>
        </GlassCard>
      </div>
    </SectionWrapper>
  );
}
