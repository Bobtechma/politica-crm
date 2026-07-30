import { Router } from 'express';
import { ConfigController } from '../controllers/ConfigController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';

const router = Router();

router.use(authenticate);

router.get('/audit', requireRole(['ADMIN']), ConfigController.listAuditLogs);
router.get('/roles', requireRole(['ADMIN']), ConfigController.listRoles);
router.post('/roles', requireRole(['ADMIN']), ConfigController.createRole);
router.put('/roles/:id', requireRole(['ADMIN']), ConfigController.updateRole);
router.get('/usuarios', requireRole(['ADMIN', 'COORDENADOR']), ConfigController.listUsuarios);
router.get('/usuarios/:id', requireRole(['ADMIN', 'COORDENADOR']), ConfigController.getUsuario);
router.put('/usuarios/:id/role', requireRole(['ADMIN']), ConfigController.updateUsuarioRole);
router.put('/usuarios/:id/permissoes', requireRole(['ADMIN']), ConfigController.updateUsuarioPermissoes);
router.put('/usuarios/:id/senha', requireRole(['ADMIN']), ConfigController.updateUsuarioSenha);
router.put('/usuarios/:id/status', requireRole(['ADMIN']), ConfigController.updateUsuarioStatus);
router.delete('/usuarios/:id/excluir', requireRole(['ADMIN']), ConfigController.excluirUsuario);
router.delete('/usuarios/:id', requireRole(['ADMIN']), ConfigController.deleteUsuario);

export default router;
