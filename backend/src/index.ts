import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

import { sequelize } from './models/index.js';
import authRoutes from './routes/auth.js';
import apoiadoresRoutes from './routes/apoiadores.js';
import demandasRoutes from './routes/demandas.js';
import eventosRoutes from './routes/eventos.js';
import tarefasRoutes from './routes/tarefas.js';
import regioesRoutes from './routes/regioes.js';
import notificacoesRoutes from './routes/notificacoes.js';
import trendsRoutes from './routes/trends.js';
import dossiesRoutes from './routes/dossies.js';
import propostasRoutes from './routes/propostas.js';
import pesquisaRoutes from './routes/pesquisaRoutes.js';
import eleitorRoutes from './routes/eleitorRoutes.js';
import configRoutes from './routes/configRoutes.js';
import doadoresRoutes from './routes/doadores.js';
import usuariosRoutes from './routes/usuarios.js';
import modeloPesquisaRoutes from './routes/modeloPesquisaRoutes.js';
import intelligenceRoutes from './routes/intelligenceRoutes.js';
import instagramRoutes from './routes/instagramRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import { Usuario, Role } from './models/index.js';
import { logger } from './utils/logger.js';
// Jobs (Schedulers) - Removidos do topo para evitar carregamento na Vercel
// import './jobs/InstagramScheduler.js';
// import './jobs/EngagementScheduler.js';

dotenv.config();

const app = express();

// Enable trust proxy for Vercel / Cloudflare
app.set('trust proxy', 1);

// CORS: allow configured frontend or all origins in dev
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}));

app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve local uploads only in development (Cloudinary in production)
if (process.env.NODE_ENV !== 'production') {
  const mimeTypes: Record<string, string> = {
    '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  };
  app.use('/uploads', (req: Request, res: Response, next: NextFunction) => {
    const ext = path.extname(req.path).toLowerCase();
    if (mimeTypes[ext]) res.setHeader('Content-Type', mimeTypes[ext]);
    next();
  }, express.static(path.join(__dirname, '../uploads')));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'development' ? 1000 : 200, // Increased for dashboard
  message: { success: false, error: 'Muitas requisiÃ§Ãµes. Tente novamente mais tarde.' },
  keyGenerator: (req) => {
    return (req.headers['x-forwarded-for'] as string) || req.ip || 'unknown';
  },
});
app.get('/status', (req: Request, res: Response) => {
  res.json({
    status: 'online',
    database: process.env.DATABASE_URL ? 'configured' : 'missing',
    node_env: process.env.NODE_ENV,
    timestamp: new Date().toISOString()
  });
});
app.use('/api/', limiter);

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), env: process.env.NODE_ENV });
});

// Database initialization helper for serverless
let isDbInitialized = false;
let dbInitPromise: Promise<void> | null = null;

const initDb = async () => {
  if (isDbInitialized) return;
  
  if (!dbInitPromise) {
    dbInitPromise = (async () => {
      try {
        logger.info('ðŸ”Œ Conectando ao banco de dados...');
        await sequelize.authenticate();
        logger.info('âœ… ConexÃ£o com o banco estabelecida com sucesso.');

        const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL;
        const shouldSync = process.env.DB_SYNC === 'true'; // Force explicit opt-in for sync
        
        if (shouldSync) {
          logger.info('ðŸ”„ Iniciando sincronizaÃ§Ã£o do banco de dados (SYNC=true)...');
          await sequelize.sync({ alter: isProduction ? false : true });
          logger.info('âœ… Banco de dados sincronizado.');
        } else {
          logger.info('â„¹ï¸ SincronizaÃ§Ã£o automÃ¡tica pulada (DB_SYNC != true).');
        }

        // Seed roles and admin user
        const [adminRole] = await Role.findOrCreate({
          where: { nome: 'ADMIN' },
          defaults: { nome: 'ADMIN', descricao: 'Administrador', permissoes: ['*'] }
        });
        
        const adminEmail = 'admin@campanha.com';
        const existingAdmin = await Usuario.findOne({ where: { email: adminEmail } });
        if (!existingAdmin) {
          await Usuario.create({
            email: adminEmail,
            senhaHash: 'admin123', // SerÃ¡ hasheado pelo hook do model
            nomeCompleto: 'Administrador',
            roleId: adminRole.id,
            ativo: true
          });
          logger.info('ðŸ‘¤ UsuÃ¡rio administrador padrÃ£o verificado/criado.');
        }
        
        isDbInitialized = true;
      } catch (error: any) {
        logger.error('âŒ Erro crÃ­tico na inicializaÃ§Ã£o do banco', { 
          error: error.message, 
          stack: error.stack,
          db_url_configured: !!process.env.DATABASE_URL
        });
        dbInitPromise = null; // Permite tentar novamente na prÃ³xima requisiÃ§Ã£o
        throw error;
      }
    })();
  }
  
  return dbInitPromise;
};

// Middleware para garantir que o banco estÃ¡ conectado em ambiente serverless
app.use(async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isDbInitialized && (process.env.VERCEL || process.env.NODE_ENV === 'production')) {
      await initDb();
    }
    next();
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: 'Erro na inicializaÃ§Ã£o do banco de dados',
      message: error.message
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/apoiadores', apoiadoresRoutes);
app.use('/api/demandas', demandasRoutes);
app.use('/api/eventos', eventosRoutes);
app.use('/api/tarefas', tarefasRoutes);
app.use('/api/regioes', regioesRoutes);
app.use('/api/notificacoes', notificacoesRoutes);
app.use('/api/trends', trendsRoutes);
app.use('/api/dossies', dossiesRoutes);
app.use('/api/propostas', propostasRoutes);
app.use('/api/pesquisas', pesquisaRoutes);
app.use('/api/eleitores', eleitorRoutes);
app.use('/api/configuracoes', configRoutes);
app.use('/api/doadores', doadoresRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/modelos-pesquisa', modeloPesquisaRoutes);
app.use('/api/analise', intelligenceRoutes);
app.use('/api/instagram', instagramRoutes);
app.use('/api/health', healthRoutes);

// Global error handler
app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
  logger.error('Erro nÃ£o tratado', { 
    message: err.message, 
    stack: err.stack, 
    path: req.path, 
    method: req.method
  });
  
  res.status(err.status || 500).json({ 
    success: false, 
    error: 'Erro interno do servidor',
    message: err.message
  });
});

// Warm up DB connection immediately in development
if (!process.env.VERCEL) {
  initDb();
}

// Only start the server and jobs when running locally (not in serverless Vercel)
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  
  // Start Schedulers only in long-running processes
  Promise.all([
    import('./jobs/InstagramScheduler.js'),
    import('./jobs/EngagementScheduler.js')
  ]).then(() => {
    logger.info('â° Schedulers de segundo plano inicializados.');
  }).catch(err => {
    logger.error('âŒ Falha ao carregar schedulers:', err.message);
  });

  if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
      logger.info(`âœ… Servidor rodando na porta ${PORT}`);
    });
  }
}

export default app;
