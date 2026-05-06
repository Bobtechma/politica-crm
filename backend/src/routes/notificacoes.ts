import { Router } from 'express';
import NotificacaoController from '../controllers/NotificacaoController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get(
  '/',
  authenticate,
  NotificacaoController.listar
);

router.put(
  '/:id/lida',
  authenticate,
  NotificacaoController.marcarLida
);

router.post(
  '/',
  authenticate,
  NotificacaoController.criar
);

export default router;