import { Router } from 'express';
import { PropostasController } from '../controllers/PropostasController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/gerar', authenticate, PropostasController.gerarPropostas);

export default router;
