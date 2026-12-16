import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import portfolioRoutes from './portfolioRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/', portfolioRoutes);

export default router;
