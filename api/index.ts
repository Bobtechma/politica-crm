import app from '../backend/src/index.js';

export default function handler(req: any, res: any) {
  try {
    // Log para depuração inicial em Vercel
    console.log(`[Vercel API] Request path: ${req.url}`);
    
    if (!process.env.DATABASE_URL) {
      console.warn('[Vercel API] DATABASE_URL is missing in environment variables');
    }

    // Em Vercel, o app do Express pode ser exportado diretamente ou chamado como função
    return app(req, res);
  } catch (error: any) {
    console.error('Vercel API Handler Runtime Error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro na execução da API',
      message: error.message,
      stack: error.stack,
      type: error.name,
      hint: 'Verifique se todas as dependências estão no package.json da pasta api/ e se a DATABASE_URL está correta.'
    });
  }
}
