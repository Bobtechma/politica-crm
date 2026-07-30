import { Router } from 'express';
import EventoController from '../controllers/EventoController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { validate } from '../middleware/validation.js';
import { eventoSchema } from '../validators/schemas.js';

const router = Router();

router.post('/', authenticate, authorize('eventos:write'), validate(eventoSchema), EventoController.criar);
router.get('/', authenticate, authorize('eventos:read'), EventoController.listar);
router.get('/proximos', authenticate, authorize('eventos:read'), EventoController.proximos);
router.get('/export', authenticate, authorize('eventos:read'), EventoController.export);
router.get('/:id', authenticate, authorize('eventos:read'), EventoController.buscarPorId);
router.put('/:id', authenticate, authorize('eventos:write'), validate(eventoSchema), EventoController.atualizar);
router.delete('/:id', authenticate, authorize('eventos:write'), EventoController.excluir);

export default router;
