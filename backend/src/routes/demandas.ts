import { Router } from 'express';
import DemandaController from '../controllers/DemandaController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { validate } from '../middleware/validation.js';
import { demandaSchema } from '../validators/schemas.js';

const router = Router();

router.post(
  '/',
  authenticate,
  authorize('demandas:write'),
  validate(demandaSchema),
  DemandaController.criar
);

router.get(
  '/',
  authenticate,
  authorize('demandas:read'),
  DemandaController.listar
);

router.get(
  '/estatisticas',
  authenticate,
  authorize('demandas:read'),
  DemandaController.estatisticas
);

router.get(
  '/proximas',
  authenticate,
  authorize('demandas:read'),
  DemandaController.buscarProximas
);

router.get(
  '/export',
  authenticate,
  authorize('demandas:read'),
  DemandaController.export
);

router.get(
  '/:id',
  authenticate,
  authorize('demandas:read'),
  DemandaController.buscarPorId
);

router.put(
  '/:id',
  authenticate,
  authorize('demandas:write'),
  validate(demandaSchema),
  DemandaController.atualizar
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('demandas:write'),
  DemandaController.alterarStatus
);

router.delete(
  '/:id',
  authenticate,
  authorize('demandas:write'),
  DemandaController.excluir
);

export default router;
