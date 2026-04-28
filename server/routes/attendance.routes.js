import express from 'express';
import { markAttendance, getJobAttendance, getLaborerAttendance } from '../controllers/attendance.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/', authenticate, markAttendance);
router.get('/job/:jobId', authenticate, getJobAttendance);
router.get('/my', authenticate, getLaborerAttendance);

export default router;
