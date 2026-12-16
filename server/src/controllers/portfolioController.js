import * as credentialsService from '../services/credentialsService.js';
import * as learningService from '../services/learningService.js';
import * as profileService from '../services/profileService.js';
import * as projectsService from '../services/projectsService.js';
import * as resumeService from '../services/resumeService.js';

function createGetHandler(fetcher) {
  return async (req, res, next) => {
    try {
      const data = await fetcher(req);
      res.set('Cache-Control', 'public, max-age=60, s-maxage=300');
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };
}

export const getProfile = createGetHandler(() => profileService.getProfile());
export const getEducation = createGetHandler(() => profileService.getEducation());
export const getSkills = createGetHandler(() => profileService.getSkills());
export const getSiteSettings = createGetHandler(() => profileService.getSiteSettings());
export const getProjects = createGetHandler(() => projectsService.getPublishedProjects());
export const getProjectBySlug = createGetHandler((req) =>
  projectsService.getPublishedProjectBySlug(req.params.slug)
);
export const getCertifications = createGetHandler(() => credentialsService.getCertifications());
export const getAchievements = createGetHandler(() => credentialsService.getAchievements());
export const getExperience = createGetHandler(() => credentialsService.getExperience());
export const getLearning = createGetHandler(() => learningService.getLearningJourney());
export const getResume = createGetHandler(() => resumeService.getResume());
