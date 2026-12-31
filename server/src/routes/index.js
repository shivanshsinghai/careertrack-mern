import { Router } from 'express';
import { databaseReady } from '../config/db.js';
import authRoutes from './authRoutes.js';
import applicationRoutes from './applicationRoutes.js';
import { sendResponse } from '../utils/ApiResponse.js';

const router = Router();

router.get('/health', async (_req, res) => {
  res.set('Cache-Control', 'no-store');
  const ready = await databaseReady();
  const message = ready ? 'CareerTrack API is running.' : 'Service temporarily unavailable.';
  sendResponse(res, ready ? 200 : 503, message, {
    status: ready ? 'ok' : 'unavailable',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/applications', applicationRoutes);

export default router;
