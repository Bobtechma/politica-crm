import { Router } from 'express';
import DoadorController from '../controllers/DoadorController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/stats', DoadorController.getStats);
router.get('/', DoadorController.listar);
router.post('/', DoadorController.criar);
router.get('/:id', DoadorController.buscarPorId);
router.post('/contribuicao', DoadorController.registrarContribuicao);

export default router;
