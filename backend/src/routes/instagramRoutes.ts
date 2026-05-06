import { Router } from 'express';
import InstagramController from '../controllers/InstagramController';
import authMiddleware from '../middlewares/auth'; // Assumindo que este middleware existe

const instagramRoutes = Router();

// Rotas de Autenticação (OAuth)
instagramRoutes.get('/auth/url', authMiddleware, InstagramController.getAuthUrl);
instagramRoutes.get('/auth/callback', InstagramController.callback); // Sem middleware pois vem da Meta
instagramRoutes.get('/status', authMiddleware, InstagramController.getAccountStatus);

// Rotas de Conteúdo
instagramRoutes.get('/posts', authMiddleware, InstagramController.getPosts);
instagramRoutes.get('/metrics', authMiddleware, InstagramController.getMetrics);
instagramRoutes.post('/posts', authMiddleware, InstagramController.createPost);

export default instagramRoutes;
