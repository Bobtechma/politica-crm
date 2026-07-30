import { Router } from 'express';
import InstagramController from '../controllers/InstagramController.js';
import { authenticate } from '../middleware/auth.js';

const instagramRoutes = Router();

// Rotas de AutenticaÃ§Ã£o (OAuth)
instagramRoutes.get('/auth/url', authenticate, InstagramController.getAuthUrl);
instagramRoutes.get('/auth/callback', InstagramController.callback); // Sem middleware pois vem da Meta
instagramRoutes.get('/status', authenticate, InstagramController.getAccountStatus);

// Rotas de ConteÃºdo
instagramRoutes.get('/posts', authenticate, InstagramController.getPosts);
instagramRoutes.get('/metrics', authenticate, InstagramController.getMetrics);
instagramRoutes.post('/posts', authenticate, InstagramController.createPost);

export default instagramRoutes;
