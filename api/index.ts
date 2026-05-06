import app from '../backend/src/index';

export default function handler(req: any, res: any) {
  try {
    // Em Vercel, o app do Express pode ser exportado diretamente ou chamado como função
    return app(req, res);
  } catch (error: any) {
    console.error('Vercel API Handler Runtime Error:', error);
    res.status(500).json({
      success: false,
      error: 'Erro na execução da API',
      message: error.message,
      stack: error.stack,
      hint: 'Verifique os logs da Vercel para mais detalhes.'
    });
  }
}
