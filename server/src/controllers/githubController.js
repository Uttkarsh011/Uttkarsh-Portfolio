import { getGithubProgress } from '../services/githubService.js';

/**
 * Handles GET /api/github requests for the public Progress dashboard.
 */
export async function getGithub(_req, res, next) {
  try {
    const data = await getGithubProgress();
    res.set('Cache-Control', 'public, max-age=120, s-maxage=300');
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
