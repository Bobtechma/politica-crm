import { Router } from 'express';
import RegiaoController from '../controllers/RegiaoController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { validate } from '../middleware/validation.js';
import { regiaoSchema } from '../validators/schemas.js';

const router = Router();

router.post('/', authenticate, authorize('regioes:write'), validate(regiaoSchema), RegiaoController.criar);
router.get('/', authenticate, authorize('regioes:read'), RegiaoController.listar);
router.get('/proximas', authenticate, authorize('regioes:read'), RegiaoController.buscarPorCoordenadas);
router.get('/:id', authenticate, authorize('regioes:read'), RegiaoController.buscarPorId);
router.put('/:id', authenticate, authorize('regioes:write'), validate(regiaoSchema), RegiaoController.atualizar);
router.delete('/:id', authenticate, authorize('regioes:write'), RegiaoController.excluir);

export default router;
