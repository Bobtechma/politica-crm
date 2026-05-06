import { Router } from 'express';
import { PesquisaController } from '../controllers/PesquisaController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, PesquisaController.listar);
router.post('/', authenticate, PesquisaController.criar);
router.get('/intencoes', authenticate, PesquisaController.obterUltimasIntencoes);
router.delete('/:id', authenticate, PesquisaController.deletar);

export default router;
