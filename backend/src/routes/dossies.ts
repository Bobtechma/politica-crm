import { Router } from 'express';
import { DossieController } from '../controllers/DossieController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Routes for Dossier/OSINT
router.get('/patrimonio', authenticate, DossieController.buscarPatrimonio);
router.get('/noticias', authenticate, DossieController.buscarNoticias);
router.post('/sintetizar', authenticate, DossieController.sintetizarDossie);

export default router;
