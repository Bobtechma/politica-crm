import { Router } from 'express';
import { PesquisaController } from '../controllers/PesquisaController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, PesquisaController.listar);
router.post('/', authenticate, PesquisaController.criar);
router.get('/intencoes', authenticate, PesquisaController.obterUltimasIntencoes);
router.get('/:id/analise', authenticate, PesquisaController.obterAnalise);
router.delete('/:id', authenticate, PesquisaController.deletar);

export default router;
