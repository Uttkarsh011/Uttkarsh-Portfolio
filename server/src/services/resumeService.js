import { supabase } from '../config/supabase.js';
import { createHttpError } from '../utils/httpError.js';
import { getAchievements, getCertifications, getExperience } from './credentialsService.js';
import { getEducation, getProfile, getSkills } from './profileService.js';
import { getPublishedProjects } from './projectsService.js';

/**
 * Builds the public digital resume payload from verified database tables.
 * Skills remain names-only and projects without descriptions/technologies stay omitted.
 */
export async function getResume() {
  const [
    resumeMetaRes,
    profile,
    educationRows,
    skillGroups,
    projectRows,
    experience,
    certifications,
    achievements,
  ] = await Promise.all([
    supabase
      .from('resume')
      .select('id, slug, headline, summary_override, file_name, last_updated_label')
      .eq('slug', 'main')
      .eq('published', true)
      .maybeSingle(),
    getProfile(),
    getEducation(),
    getSkills(),
    getPublishedProjects(),
    getExperience(),
    getCertifications(),
    getAchievements(),
  ]);

  if (resumeMetaRes.error) {
    throw createHttpError(502, 'Failed to fetch resume metadata');
  }

  const meta = resumeMetaRes.data
    ? {
        id: resumeMetaRes.data.id,
        slug: resumeMetaRes.data.slug,
        headline: resumeMetaRes.data.headline,
        summaryOverride: resumeMetaRes.data.summary_override,
        fileName: resumeMetaRes.data.file_name,
        lastUpdatedLabel: resumeMetaRes.data.last_updated_label,
      }
    : null;

  const education = educationRows.map((entry) => ({
    id: entry.id,
    degree: entry.field ? `${entry.degree} in ${entry.field}` : entry.degree,
    college: entry.institution,
    academicYear: entry.currentYearLabel,
  }));

  const resumeProjects = projectRows.filter(
    (project) =>
      (typeof project.shortDescription === 'string' && project.shortDescription.trim().length > 0) ||
      (Array.isArray(project.technologies) && project.technologies.length > 0)
  );

  return {
    meta,
    header: profile
      ? {
          name: profile.name,
          title: meta?.headline || profile.title,
          email: profile.social.email,
          github: profile.social.github,
          linkedin: profile.social.linkedin,
        }
      : null,
    summary: meta?.summaryOverride || profile?.shortIntro || '',
    careerGoals: profile?.careerGoals || [],
    education,
    skillGroups,
    projects: resumeProjects,
    experience,
    certifications,
    achievements,
  };
}
