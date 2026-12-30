import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationById,
  getApplications,
  getDashboardStats,
  getSchedule,
  updateApplication,
  updateApplicationStatus,
} from '../controllers/applicationController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createApplicationSchema,
  idParamSchema,
  listApplicationsQuerySchema,
  updateApplicationSchema,
  updateStatusSchema,
} from '../validation/applicationSchemas.js';

const router = Router();

router.use(authenticate);

router.get('/stats/dashboard', getDashboardStats);
router.get('/stats/schedule', getSchedule);
router.get('/', validate(listApplicationsQuerySchema), getApplications);
router.post('/', validate(createApplicationSchema), createApplication);
router.get('/:id', validate(idParamSchema), getApplicationById);
router.patch('/:id', validate(updateApplicationSchema), updateApplication);
router.patch('/:id/status', validate(updateStatusSchema), updateApplicationStatus);
router.delete('/:id', validate(idParamSchema), deleteApplication);

export default router;
