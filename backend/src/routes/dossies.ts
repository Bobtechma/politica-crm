import { Router } from 'express';
import { DossieController } from '../controllers/DossieController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Routes for Dossier/OSINT
router.get('/patrimonio', authenticate, DossieController.buscarPatrimonio);
router.get('/noticias', authenticate, DossieController.buscarNoticias);
router.post('/sintetizar', authenticate, DossieController.sintetizarDossie);
router.get('/:id/versoes', authenticate, DossieController.listarVersoes);

export default router;
