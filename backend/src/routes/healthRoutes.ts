import { Router } from 'express';
import { healthController } from '../utils/healthController.js';

const router = Router();

router.get('/inteligencia', async (req: any, res: any) => {
  try {
    const [iaHealth, tavilyHealth] = await Promise.all([
      healthController.checkIAHealth(),
      healthController.checkTavilyHealth()
    ]);

    const overallStatus = (iaHealth.status === 'ok' && tavilyHealth.status === 'ok') ? 'ok'
      : (iaHealth.status === 'error' && tavilyHealth.status === 'error') ? 'error'
      : 'degraded';

    res.json({
      status: overallStatus,
      timestamp: new Date().toISOString(),
      services: {
        ia: iaHealth,
        tavily: tavilyHealth
      },
      metrics: healthController.getMetrics()
    });
  } catch (error: any) {
    res.status(500).json({
      status: 'error',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

router.get('/inteligencia/metrics', (_req: any, res: any) => {
  res.json({
    metrics: healthController.getMetrics(),
    timestamp: new Date().toISOString()
  });
});

router.post('/inteligencia/metrics/reset', (_req: any, res: any) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ success: false, error: 'Não permitido em produção' });
  }
  healthController.resetMetrics();
  res.json({ success: true, message: 'Métricas resetadas' });
});

export default router;
