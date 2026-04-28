import express from 'express';
import {
  getJobs,
  createJob,
  getMyJobs,
  getJobById,
  applyToJob,
  updateApplication,
  updateJobStatus,
} from '../controllers/job.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', authenticate, getJobs);
router.post('/', authenticate, createJob);
router.get('/my', authenticate, getMyJobs);
router.get('/:id', authenticate, getJobById);
router.post('/:id/apply', authenticate, applyToJob);
router.put('/:id/applications/:appId', authenticate, updateApplication);
router.put('/:id/status', authenticate, updateJobStatus);

export default router;
