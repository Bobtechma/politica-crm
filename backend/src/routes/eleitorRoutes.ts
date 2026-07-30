import { Router } from 'express';
import { EleitorController } from '../controllers/EleitorController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', EleitorController.list);
router.post('/', EleitorController.create);
router.put('/:id', EleitorController.update);
router.get('/heatmap', EleitorController.getHeatmap);
router.get('/heatmap-bairro', EleitorController.getHeatmapByBairro);
router.post('/suggest-sentiment', EleitorController.suggestSentiment);
router.get('/sentiment-summary', EleitorController.getSentimentSummary);
router.get('/dashboard/estatisticas', EleitorController.estatisticas);
router.get('/report', EleitorController.generateReport);

export default router;
