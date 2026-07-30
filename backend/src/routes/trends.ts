import { Router } from 'express';
import { trendsService } from '../services/trendsService.js';

const router = Router();

/**
 * @swagger
 * /api/trends/pulse:
 *   get:
 *     summary: Get real-time digital pulse for candidates
 *     tags: [Trends]
 *     parameters:
 *       - in: query
 *         name: candidates
 *         schema:
 *           type: string
 *         description: Comma separated list of candidate names
 *     responses:
 *       200:
 *         description: Live trends data
 */
router.get('/pulse', (req, res) => {
  const candidatesParam = req.query.candidates as string;
  
  if (!candidatesParam) {
    return res.status(400).json({ success: false, error: 'Lista de candidatos Ã© obrigatÃ³ria' });
  }

  const names = candidatesParam.split(',').map(n => n.trim());
  const trends = trendsService.getLiveTrends(names);

  res.json({
    success: true,
    data: trends,
    pollingInterval: 5000 // Hint for frontend
  });
});

export default router;
