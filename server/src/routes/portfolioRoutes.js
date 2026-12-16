import { Router } from 'express';
import {
  getAchievements,
  getCertifications,
  getEducation,
  getExperience,
  getLearning,
  getProfile,
  getProjectBySlug,
  getProjects,
  getResume,
  getSiteSettings,
  getSkills,
} from '../controllers/portfolioController.js';

const router = Router();

router.get('/profile', getProfile);
router.get('/education', getEducation);
router.get('/skills', getSkills);
router.get('/projects', getProjects);
router.get('/projects/:slug', getProjectBySlug);
router.get('/certifications', getCertifications);
router.get('/achievements', getAchievements);
router.get('/experience', getExperience);
router.get('/learning', getLearning);
router.get('/resume', getResume);
router.get('/site-settings', getSiteSettings);

export default router;
