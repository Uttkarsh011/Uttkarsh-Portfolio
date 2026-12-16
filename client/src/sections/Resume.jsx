import { useState } from 'react';
import {
  Award,
  Briefcase,
  Cpu,
  Download,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Loader2,
  Mail,
  Sparkles,
  Trophy,
} from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import PrimaryButton from '../components/common/PrimaryButton';
import SectionHeading from '../components/common/SectionHeading';
import { SectionErrorCard, SectionLoadingSkeleton } from '../components/common/SectionStatus';
import SectionWrapper from '../components/common/SectionWrapper';
import { GitHubIcon, LinkedInIcon } from '../components/common/SocialIcons';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { getResume } from '../services/portfolioService';

const DEFAULT_PDF_FILE_NAME = 'Uttkarsh_Bhandari_Resume.pdf';

/**
 * Digital Resume section (#resume) rendering an API-backed web resume
 * and lazy-loaded ATS PDF download.
 */
export default function Resume({ headingAs = 'h2' }) {
  const { data: resume, loading, error, retry } = usePortfolioData(getResume, {
    key: 'resume',
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  const header = resume?.header || null;
  const summary = resume?.summary || '';
  const careerGoals = resume?.careerGoals || [];
  const education = resume?.education || [];
  const skillGroups = resume?.skillGroups || [];
  const projects = resume?.projects || [];
  const experience = resume?.experience || [];
  const certifications = resume?.certifications || [];
  const achievements = resume?.achievements || [];
  const pdfFileName = resume?.meta?.fileName || DEFAULT_PDF_FILE_NAME;

  const canDownload = !loading && !error && Boolean(resume);

  const handleDownloadPdf = async () => {
    if (!canDownload) {
      return;
    }

    setIsGenerating(true);
    setDownloadError('');

    let objectUrl = null;

    try {
      const [{ pdf }, { default: ResumePdf }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('../components/resume/ResumePdf'),
      ]);

      const blob = await pdf(
        <ResumePdf data={resume} skillGroups={skillGroups} projects={projects} />
      ).toBlob();

      objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = pdfFileName;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    } catch (err) {
      console.error('Resume PDF generation failed:', err);
      setDownloadError('Unable to generate the PDF right now. Please try again.');
    } finally {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
      setIsGenerating(false);
    }
  };

  return (
    <SectionWrapper
      id="resume"
      ariaLabelledBy="resume-heading"
      className="border-t border-[var(--color-border-subtle)]"
    >
      <div className="space-y-8">
        {/* Heading + Download CTA */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            as={headingAs}
            headingId="resume-heading"
            eyebrow="Resume"
            title="Digital Resume"
          />

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <PrimaryButton
              onClick={handleDownloadPdf}
              disabled={!canDownload || isGenerating}
              icon={isGenerating ? Loader2 : Download}
              iconPosition="left"
            >
              {isGenerating
                ? 'Generating PDF...'
                : loading
                  ? 'Loading Resume...'
                  : 'Download PDF'}
            </PrimaryButton>

            {downloadError ? (
              <p role="alert" className="text-xs text-rose-300">
                {downloadError}
              </p>
            ) : null}
          </div>
        </div>

        {loading ? (
          <SectionLoadingSkeleton label="Loading digital resume" rows={5} minHeightClass="min-h-[340px]" />
        ) : error || !resume || !header ? (
          <SectionErrorCard
            message={error?.message || 'Unable to load the digital resume right now.'}
            onRetry={retry}
          />
        ) : (
          <div className="space-y-5">
            {/* Header & Contact */}
            <GlassCard hoverable={false} className="space-y-4">
              <div className="space-y-1">
                <p className="font-[family-name:var(--font-heading)] text-[length:var(--text-2xl)] font-bold text-[var(--color-text-primary)]">
                  {header.name}
                </p>
                <p className="text-sm font-medium text-[var(--color-accent)]">{header.title}</p>
              </div>

              <ul className="flex flex-wrap gap-x-6 gap-y-2.5 border-t border-[var(--color-border-subtle)] pt-4 text-xs sm:text-sm">
                {header.email ? (
                  <li>
                    <a
                      href={`mailto:${header.email}`}
                      className="inline-flex items-center gap-2 text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-accent)]"
                    >
                      <Mail className="size-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                      <span className="break-all">{header.email}</span>
                    </a>
                  </li>
                ) : null}
                {header.linkedin ? (
                  <li>
                    <a
                      href={header.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-accent)]"
                    >
                      <LinkedInIcon className="size-4 shrink-0 text-[var(--color-accent)]" />
                      <span>LinkedIn</span>
                      <ExternalLink className="size-3 shrink-0 opacity-70" aria-hidden="true" />
                    </a>
                  </li>
                ) : null}
                {header.github ? (
                  <li>
                    <a
                      href={header.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-accent)]"
                    >
                      <GitHubIcon className="size-4 shrink-0 text-[var(--color-accent)]" />
                      <span>GitHub</span>
                      <ExternalLink className="size-3 shrink-0 opacity-70" aria-hidden="true" />
                    </a>
                  </li>
                ) : null}
              </ul>
            </GlassCard>

            {/* Summary & Career Goals */}
            <GlassCard hoverable={false} className="space-y-4">
              <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
                <Sparkles className="size-5 shrink-0" aria-hidden="true" />
                <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
                  Summary
                </h3>
              </div>

              <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">{summary}</p>

              {careerGoals.length > 0 ? (
                <div className="space-y-2 border-t border-[var(--color-border-subtle)] pt-3">
                  <p className="font-mono text-[11px] tracking-wider text-[var(--color-text-secondary)] uppercase">
                    Career Focus
                  </p>
                  <ul className="space-y-1.5 text-sm text-[var(--color-text-secondary)]">
                    {careerGoals.map((goal) => (
                      <li key={goal} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--color-accent)]"
                          aria-hidden="true"
                        />
                        <span>{goal}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </GlassCard>

            {/* Education */}
            <GlassCard hoverable={false} className="space-y-4">
              <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
                <GraduationCap className="size-5 shrink-0" aria-hidden="true" />
                <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
                  Education
                </h3>
              </div>

              {education.length === 0 ? (
                <p className="text-sm text-[var(--color-text-secondary)]">No entries added yet.</p>
              ) : (
                <ul className="space-y-3">
                  {education.map((edu) => (
                    <li key={edu.id || `${edu.degree}-${edu.college}`} className="space-y-1">
                      <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                        {edu.degree}
                      </p>
                      <p className="text-sm text-[var(--color-text-secondary)]">
                        {edu.college} &bull; {edu.academicYear}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </GlassCard>

            {/* Skills (Names Only) */}
            <GlassCard hoverable={false} className="space-y-4">
              <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
                <Cpu className="size-5 shrink-0" aria-hidden="true" />
                <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
                  Skills
                </h3>
              </div>

              <ul className="space-y-3">
                {skillGroups.map((group) => (
                  <li
                    key={group.category}
                    className="flex flex-col gap-1 text-sm sm:flex-row sm:items-baseline sm:gap-3"
                  >
                    <span className="shrink-0 font-mono text-xs font-semibold text-[var(--color-accent)] sm:w-44">
                      {group.category}:
                    </span>
                    <span className="text-[var(--color-text-secondary)]">
                      {(group.skills || []).join(', ')}
                    </span>
                  </li>
                ))}
              </ul>
            </GlassCard>

            {/* Projects */}
            <GlassCard hoverable={false} className="space-y-3">
              <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
                <FolderGit2 className="size-5 shrink-0" aria-hidden="true" />
                <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
                  Projects
                </h3>
              </div>

              {projects.length === 0 ? (
                <p className="text-sm text-[var(--color-text-secondary)]">No entries added yet.</p>
              ) : (
                <ul className="space-y-4">
                  {projects.map((project) => (
                    <li key={project.id || project.slug} className="space-y-1">
                      <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                        {project.title}
                      </p>
                      {project.shortDescription ? (
                        <p className="text-sm text-[var(--color-text-secondary)]">
                          {project.shortDescription}
                        </p>
                      ) : null}
                      {Array.isArray(project.technologies) && project.technologies.length > 0 ? (
                        <p className="text-xs text-[var(--color-text-secondary)]">
                          Technologies: {project.technologies.join(', ')}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </GlassCard>

            {/* Experience, Certifications, Achievements */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <GlassCard hoverable={false} className="space-y-3">
                <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
                  <Briefcase className="size-5 shrink-0" aria-hidden="true" />
                  <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
                    Experience
                  </h3>
                </div>

                {experience.length === 0 ? (
                  <p className="text-sm text-[var(--color-text-secondary)]">No entries added yet.</p>
                ) : (
                  <ul className="space-y-3 text-sm text-[var(--color-text-secondary)]">
                    {experience.map((exp, idx) => (
                      <li key={exp.id || `${exp.role}-${idx}`}>
                        <p className="font-semibold text-[var(--color-text-primary)]">{exp.role}</p>
                        <p>{exp.organization}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </GlassCard>

              <GlassCard hoverable={false} className="space-y-3">
                <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
                  <Award className="size-5 shrink-0" aria-hidden="true" />
                  <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
                    Certifications
                  </h3>
                </div>

                {certifications.length === 0 ? (
                  <p className="text-sm text-[var(--color-text-secondary)]">No entries added yet.</p>
                ) : (
                  <ul className="space-y-2 text-sm text-[var(--color-text-secondary)]">
                    {certifications.map((cert, idx) => (
                      <li key={cert.id || `${cert.title}-${idx}`}>{cert.title}</li>
                    ))}
                  </ul>
                )}
              </GlassCard>

              <GlassCard hoverable={false} className="space-y-3">
                <div className="flex items-center gap-2.5 text-[var(--color-accent)]">
                  <Trophy className="size-5 shrink-0" aria-hidden="true" />
                  <h3 className="font-[family-name:var(--font-heading)] text-[length:var(--text-lg)] font-semibold text-[var(--color-text-primary)]">
                    Achievements
                  </h3>
                </div>

                {achievements.length === 0 ? (
                  <p className="text-sm text-[var(--color-text-secondary)]">No entries added yet.</p>
                ) : (
                  <ul className="space-y-2 text-sm text-[var(--color-text-secondary)]">
                    {achievements.map((item, idx) => (
                      <li key={item.id || `${item.title}-${idx}`}>{item.title}</li>
                    ))}
                  </ul>
                )}
              </GlassCard>
            </div>
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
