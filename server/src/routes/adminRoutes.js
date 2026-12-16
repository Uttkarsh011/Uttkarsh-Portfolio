import { Router } from 'express';
import {
  addProjectImage,
  createCollectionHandlers,
  getMe,
  getOverview,
  getProfile,
  getResume,
  listProjectImages,
  listSiteSettings,
  removeProjectImage,
  updateProfile,
  updateResume,
  updateSiteSetting,
} from '../controllers/adminController.js';

const router = Router();

router.get('/me', getMe);
router.get('/overview', getOverview);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);

router.get('/resume', getResume);
router.put('/resume', updateResume);

router.get('/site-settings', listSiteSettings);
router.put('/site-settings/:key', updateSiteSetting);

const COLLECTION_ROUTES = [
  ['education', 'education'],
  ['skills', 'skills'],
  ['projects', 'projects'],
  ['certifications', 'certifications'],
  ['achievements', 'achievements'],
  ['experience', 'experience'],
  ['milestones', 'milestones'],
  ['learning-records', 'learningRecords'],
];

for (const [routePath, resourceKey] of COLLECTION_ROUTES) {
  const handlers = createCollectionHandlers(resourceKey);
  router.get(`/${routePath}`, handlers.list);
  router.post(`/${routePath}`, handlers.create);
  router.put(`/${routePath}/:id`, handlers.update);
  router.patch(`/${routePath}/:id/publish`, handlers.togglePublish);
  router.delete(`/${routePath}/:id`, handlers.remove);
}

router.get('/projects/:id/images', listProjectImages);
router.post('/projects/:id/images', addProjectImage);
router.delete('/projects/:id/images/:imageId', removeProjectImage);

export default router;
