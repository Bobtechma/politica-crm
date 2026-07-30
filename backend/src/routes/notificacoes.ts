import { Router } from 'express';
import NotificacaoController from '../controllers/NotificacaoController.js';
import { authenticate } from '../middleware/auth.js';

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
