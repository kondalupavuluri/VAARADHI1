import express from 'express';
import { getCropPrices, recommendCrops } from '../controllers/crop.controller.js';

const router = express.Router();

// Public routes - no auth required
router.get('/prices', getCropPrices);
router.post('/recommend', recommendCrops);

export default router;
