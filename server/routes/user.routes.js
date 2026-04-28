import express from 'express';
import { getMe, updateMe, getLaborers, getUserById } from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/me', authenticate, getMe);
router.put('/me', authenticate, updateMe);
router.get('/laborers', authenticate, getLaborers);
router.get('/:id', authenticate, getUserById);

export default router;
