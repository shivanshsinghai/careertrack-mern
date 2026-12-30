import { Router } from 'express';
import authRoutes from './authRoutes.js';
import applicationRoutes from './applicationRoutes.js';
import { sendResponse } from '../utils/ApiResponse.js';

const router = Router();

router.get('/health', (_req, res) => {
  sendResponse(res, 200, 'CareerTrack API is running.', {
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/applications', applicationRoutes);

export default router;
