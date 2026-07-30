import { Router } from 'express';
import { UsuarioController } from '../controllers/UsuarioController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';

const router = Router();

router.use(authenticate);

router.get('/', requireRole(['Administrador']), UsuarioController.list);
router.get('/:id', requireRole(['Administrador']), UsuarioController.getById);
router.post('/', requireRole(['Administrador']), UsuarioController.create);
router.put('/:id', requireRole(['Administrador', 'Coordenador']), UsuarioController.update);
router.put('/:id/role', requireRole(['Administrador']), UsuarioController.updateRole);
router.put('/:id/permissoes', requireRole(['Administrador']), UsuarioController.updatePermissoes);
router.put('/:id/senha', requireRole(['Administrador']), UsuarioController.updatePassword);
router.delete('/:id', requireRole(['Administrador']), UsuarioController.delete);

export default router;
