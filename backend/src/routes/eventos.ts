import { Router } from 'express';
import EventoController from '../controllers/EventoController';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { validate } from '../middleware/validation';
import { eventoSchema } from '../validators/schemas';

const router = Router();

router.post('/', authenticate, authorize('eventos:write'), validate(eventoSchema), EventoController.criar);
router.get('/', authenticate, authorize('eventos:read'), EventoController.listar);
router.get('/proximos', authenticate, authorize('eventos:read'), EventoController.proximos);
router.get('/export', authenticate, authorize('eventos:read'), EventoController.export);
router.get('/:id', authenticate, authorize('eventos:read'), EventoController.buscarPorId);
router.put('/:id', authenticate, authorize('eventos:write'), validate(eventoSchema), EventoController.atualizar);
router.delete('/:id', authenticate, authorize('eventos:write'), EventoController.excluir);

export default router;