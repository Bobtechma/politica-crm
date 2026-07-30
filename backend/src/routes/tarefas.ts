import { Router } from 'express';
import TarefaController from '../controllers/TarefaController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { validate } from '../middleware/validation.js';
import { tarefaSchema } from '../validators/schemas.js';

const router = Router();

router.post('/', authenticate, authorize('tarefas:write'), validate(tarefaSchema), TarefaController.criar);
router.get('/', authenticate, authorize('tarefas:read'), TarefaController.listar);
router.get('/minhas', authenticate, authorize('tarefas:read'), TarefaController.minhasTarefas);
router.get('/export', authenticate, authorize('tarefas:read'), TarefaController.export);
router.get('/:id', authenticate, authorize('tarefas:read'), TarefaController.buscarPorId);
router.put('/:id', authenticate, authorize('tarefas:write'), validate(tarefaSchema), TarefaController.atualizar);
router.patch('/:id/status', authenticate, authorize('tarefas:write'), TarefaController.alterarStatus);
router.delete('/:id', authenticate, authorize('tarefas:write'), TarefaController.excluir);

export default router;
