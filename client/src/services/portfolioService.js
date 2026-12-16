import { apiRequest } from './apiClient';

async function fetchData(path, { signal } = {}) {
  const payload = await apiRequest(path, { method: 'GET', signal });
  return payload?.data ?? null;
}

/**
 * Fetches public profile metadata used by Hero and About.
 * @returns {Promise<{
 *   id: string,
 *   slug: string,
 *   name: string,
 *   firstName: string,
 *   lastName: string,
 *   title: string,
 *   eyebrow: string | null,
 *   shortIntro: string,
 *   aboutSummary: string,
 *   technicalInterests: string[],
 *   careerGoals: string[],
 *   social: { email: string, github: string, linkedin: string }
 * } | null>}
 */
export function getProfile(options) {
  return fetchData('/profile', options);
}

/**
 * Fetches published education entries ordered by sort_order.
 * @returns {Promise<Array<{
 *   id: string,
 *   slug: string,
 *   degree: string,
 *   field: string,
 *   institution: string,
 *   currentYearLabel: string,
 *   status: string | null
 * }>>}
 */
export async function getEducation(options) {
  const data = await fetchData('/education', options);
  return Array.isArray(data) ? data : [];
}

/**
 * Fetches published skills grouped by category (names only, no level field).
 * @returns {Promise<Array<{ category: string, skills: string[] }>>}
 */
export async function getSkills(options) {
  const data = await fetchData('/skills', options);
  return Array.isArray(data) ? data : [];
}

/**
 * Fetches published projects ordered by sort_order.
 * @returns {Promise<Array<{
 *   id: string,
 *   slug: string,
 *   order: number,
 *   title: string,
 *   shortDescription: string | null,
 *   previewImage: string | null,
 *   technologies: string[],
 *   githubUrl: string | null,
 *   liveUrl: string | null,
 *   status: string,
 *   published: boolean,
 *   caseStudy: object | null
 * }>>}
 */
export async function getProjects(options) {
  const data = await fetchData('/projects', options);
  return Array.isArray(data) ? data : [];
}

/**
 * Fetches a single published project by slug. Throws with `error.status === 404` if not found.
 * @param {string} slug
 */
export function getProject(slug, options) {
  return fetchData(`/projects/${encodeURIComponent(slug)}`, options);
}

/**
 * Fetches published certifications and courses.
 */
export async function getCertifications(options) {
  const data = await fetchData('/certifications', options);
  return Array.isArray(data) ? data : [];
}

/**
 * Fetches published achievements, competitions, and hackathons.
 */
export async function getAchievements(options) {
  const data = await fetchData('/achievements', options);
  return Array.isArray(data) ? data : [];
}

/**
 * Fetches published experience entries.
 */
export async function getExperience(options) {
  const data = await fetchData('/experience', options);
  return Array.isArray(data) ? data : [];
}

/**
 * Fetches Learning Journey lists and adapts API keys to the component prop shape.
 * @returns {Promise<{
 *   currentlyLearning: Array<object>,
 *   milestones: Array<object>,
 *   completedCourses: Array<object>,
 *   learningRecords: Array<object>,
 *   technicalGoals: Array<object>,
 *   lastUpdated: string | null
 * }>}
 */
export async function getLearning(options) {
  const data = await fetchData('/learning', options);
  return {
    currentlyLearning: Array.isArray(data?.currentlyLearning) ? data.currentlyLearning : [],
    milestones: Array.isArray(data?.milestones) ? data.milestones : [],
    completedCourses: Array.isArray(data?.completedCourses) ? data.completedCourses : [],
    learningRecords: Array.isArray(data?.records) ? data.records : [],
    technicalGoals: Array.isArray(data?.goals) ? data.goals : [],
    lastUpdated: data?.lastUpdated ?? null,
  };
}

/**
 * Fetches composed resume payload for the Web Resume and ATS PDF generator.
 */
export function getResume(options) {
  return fetchData('/resume', options);
}

/**
 * Fetches public site settings metadata.
 */
export async function getSiteSettings(options) {
  const data = await fetchData('/site-settings', options);
  return Array.isArray(data) ? data : [];
}

/**
 * Fetches server-cached public GitHub stats (repositories, languages, recent activity).
 */
export function getGithubProgress(options) {
  return fetchData('/github', options);
}
