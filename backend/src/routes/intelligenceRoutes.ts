import { Router } from 'express';
import { IntelligenceController } from '../controllers/IntelligenceController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/candidatos', authenticate, IntelligenceController.getCandidatosOposicao);
router.get('/regional', authenticate, IntelligenceController.getIntelligenceRegional);
router.get('/temas', authenticate, IntelligenceController.getTemasEmAlta);

export default router;
