import express from 'express';
import { syncUser, setRole } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/sync', syncUser);
router.put('/role', authenticate, setRole);

export default router;
