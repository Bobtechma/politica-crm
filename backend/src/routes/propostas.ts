import { Router } from 'express';
import { PropostasController } from '../controllers/PropostasController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/gerar', authenticate, PropostasController.gerarPropostas);

export default router;
