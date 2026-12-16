import { getPublishedAchievements, getPublishedCertifications } from './certificationsData';
import { getEducationEntries } from './educationData';
import { profileData } from './profileData';
import { getPublishedProjects } from './projectsData';
import { SKILL_CATEGORIES, SKILLS_DATA } from './skillsData';

/**
 * Live portfolio data now comes from the database through the Express API.
 * This file is kept as the seed source and schema reference.
 *
 * Experience remains empty until verified entries are added.
 * Education, certifications, achievements, and projects are imported from their
 * respective data files so updates stay synchronized automatically.
 */
const resumeEducation = Object.freeze(
  getEducationEntries().map((entry) => ({
    id: entry.id,
    degree: entry.field ? `${entry.degree} in ${entry.field}` : entry.degree,
    college: entry.institution,
    academicYear: entry.currentYearLabel,
  }))
);

export const resumeData = Object.freeze({
  header: Object.freeze({
    name: profileData.name,
    title: profileData.title,
    email: profileData.social.email,
    github: profileData.social.github,
    linkedin: profileData.social.linkedin,
  }),
  summary: profileData.shortIntro,
  careerGoals: profileData.careerGoals,
  education: resumeEducation,
  experience: Object.freeze([]),
  certifications: Object.freeze(getPublishedCertifications()),
  achievements: Object.freeze(getPublishedAchievements()),
});

/**
 * Returns skills grouped by category with skill names only (levels omitted).
 */
export function getGroupedResumeSkills() {
  return SKILL_CATEGORIES.map((category) => ({
    category,
    skills: SKILLS_DATA.filter((skill) => skill.category === category).map((skill) => skill.name),
  }));
}

/**
 * Returns published projects that have real content (excludes empty placeholders).
 */
export function getResumeProjects() {
  return getPublishedProjects().filter(
    (project) =>
      (typeof project.shortDescription === 'string' && project.shortDescription.trim().length > 0) ||
      (Array.isArray(project.technologies) && project.technologies.length > 0)
  );
}
