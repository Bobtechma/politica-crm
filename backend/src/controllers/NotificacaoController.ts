import { Request, Response } from 'express';
import { Notificacao, Usuario } from '../models/index.js';
import { logger } from '../utils/logger.js';

export class NotificacaoController {
  listar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const usuarioId = (req as any).usuario?.id;
      
      if (!usuarioId) {
        return res.status(401).json({
          success: false,
          error: 'UsuÃ¡rio nÃ£o autenticado',
        });
      }

      const notificacoes = await Notificacao.findAll({
        where: { usuarioId },
        order: [['createdAt', 'DESC']],
      });

      const formatadas = (notificacoes || []).map(n => {
        const data = n.createdAt || (n as any).created_at || (n.get ? n.get('createdAt') : null);
        
        return {
          id: n.id,
          tipo: n.tipo,
          titulo: n.titulo,
          mensagem: n.mensagem,
          lida: n.lida,
          link: n.link,
          tempo: this.formatarTempo(data),
        };
      });

      return res.json({
        success: true,
        data: formatadas,
      });
    } catch (error: any) {
      logger.error('âŒ Erro ao listar notificaÃ§Ãµes:', {
        message: error.message,
        usuarioId: (req as any).usuario?.id
      });
      return res.status(200).json({
        success: true,
        data: [],
        message: 'Temporariamente sem notificaÃ§Ãµes'
      });
    }
  }

  marcarLida = async (req: Request, res: Response): Promise<Response> => {
    try {
      const usuarioId = (req as any).usuario?.id;
      const { id } = req.params;

      if (!usuarioId) {
        return res.status(401).json({ success: false, error: 'NÃ£o autorizado' });
      }
      
      const notificacao = await Notificacao.findOne({
        where: { id, usuarioId },
      });

      if (!notificacao) {
        return res.status(404).json({
          success: false,
          error: 'NotificaÃ§Ã£o nÃ£o encontrada',
        });
      }

      await notificacao.update({ lida: true });

      return res.json({
        success: true,
        message: 'NotificaÃ§Ã£o marcada como lida',
      });
    } catch (error: any) {
      logger.error('Erro ao marcar notificaÃ§Ã£o como lida:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  criar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { usuarioId, tipo, titulo, mensagem, link } = req.body;
      
      const notificacao = await Notificacao.create({
        usuarioId,
        tipo: tipo || 'INFO',
        titulo,
        mensagem,
        link,
      });

      return res.status(201).json({
        success: true,
        data: notificacao,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }

  private formatarTempo(data: any): string {
    if (!data) return 'Algum tempo atrÃ¡s';
    
    try {
      const agora = new Date();
      const dataNotif = new Date(data);
      
      if (isNaN(dataNotif.getTime())) return 'Recentemente';
      
      const diff = Math.floor((agora.getTime() - dataNotif.getTime()) / 1000);
      
      if (diff < 0) return 'Agora mesmo';
      if (diff < 60) return 'Agora mesmo';
      if (diff < 3600) return `${Math.floor(diff / 60)} min atrÃ¡s`;
      if (diff < 86400) return `${Math.floor(diff / 3600)}h atrÃ¡s`;
      if (diff < 2592000) return `${Math.floor(diff / 86400)} dias atrÃ¡s`;
      
      return dataNotif.toLocaleDateString('pt-BR');
    } catch (e) {
      return 'Recentemente';
    }
  }
}

export default new NotificacaoController();
