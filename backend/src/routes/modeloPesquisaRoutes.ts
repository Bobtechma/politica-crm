import { Router } from 'express';
import { ModeloPesquisaController } from '../controllers/ModeloPesquisaController';
import { authenticate } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';

const router = Router();

router.use(authenticate);

router.get('/', ModeloPesquisaController.listar);
router.get('/:id', ModeloPesquisaController.buscar);
router.post('/', requireRole(['ADMIN', 'COORDENADOR']), ModeloPesquisaController.criar);
router.put('/:id', requireRole(['ADMIN', 'COORDENADOR']), ModeloPesquisaController.atualizar);
router.delete('/:id', requireRole(['ADMIN']), ModeloPesquisaController.deletar);

router.get('/:id/respostas', ModeloPesquisaController.listarRespostas);
router.post('/:id/respostas', ModeloPesquisaController.registrarResposta);
router.get('/:id/estatisticas', ModeloPesquisaController.obterEstatisticas);

export default router;