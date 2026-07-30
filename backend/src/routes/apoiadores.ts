import { Router } from 'express';
import ApoiadorController from '../controllers/ApoiadorController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { validate } from '../middleware/validation.js';
import { apoiadorSchema } from '../validators/schemas.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = Router();

// In production use memory storage (Cloudinary will receive the buffer)
// In development use disk storage as before
const isProduction = process.env.NODE_ENV === 'production';

let upload: multer.Multer;

if (isProduction) {
  upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const allowed = /jpeg|jpg|png|webp/;
      if (allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Apenas imagens JPEG, JPG, PNG, WebP'));
      }
    },
  });
} else {
  const uploadDir = path.join(__dirname, '../../uploads');
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

  upload = multer({
    storage: multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, uploadDir),
      filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, 'foto-' + uniqueSuffix + path.extname(file.originalname));
      },
    }),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const allowed = /jpeg|jpg|png|webp/;
      if (allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Apenas imagens JPEG, JPG, PNG, WebP'));
      }
    },
  });
}

router.post(
  '/',
  authenticate,
  authorize('apoiadores:write'),
  validate(apoiadorSchema),
  ApoiadorController.criar
);

router.get(
  '/',
  authenticate,
  authorize('apoiadores:read'),
  ApoiadorController.listar
);

router.get(
  '/estatisticas',
  authenticate,
  authorize('apoiadores:read'),
  ApoiadorController.estatisticas
);

router.get(
  '/proximos',
  authenticate,
  authorize('apoiadores:read'),
  ApoiadorController.buscarProximos
);

router.get(
  '/export',
  authenticate,
  authorize('apoiadores:read'),
  ApoiadorController.export
);

router.get(
  '/:id',
  authenticate,
  authorize('apoiadores:read'),
  ApoiadorController.buscarPorId
);

router.put(
  '/:id',
  authenticate,
  authorize('apoiadores:write'),
  validate(apoiadorSchema),
  ApoiadorController.atualizar
);

router.delete(
  '/:id',
  authenticate,
  authorize('apoiadores:write'),
  ApoiadorController.excluir
);

router.post(
  '/:id/foto',
  authenticate,
  authorize('apoiadores:write'),
  upload.single('foto'),
  ApoiadorController.uploadFoto
);

export default router;
