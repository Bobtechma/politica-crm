import { Request, Response } from 'express';
import { Notificacao, Usuario } from '../models';
import { logger } from '../utils/logger';

export class NotificacaoController {
  listar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const usuarioId = (req as any).usuario?.id;
      
      if (!usuarioId) {
        return res.status(401).json({
          success: false,
          error: 'Usuário não autenticado',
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
      logger.error('❌ Erro ao listar notificações:', {
        message: error.message,
        usuarioId: (req as any).usuario?.id
      });
      return res.status(200).json({
        success: true,
        data: [],
        message: 'Temporariamente sem notificações'
      });
    }
  }

  marcarLida = async (req: Request, res: Response): Promise<Response> => {
    try {
      const usuarioId = (req as any).usuario?.id;
      const { id } = req.params;

      if (!usuarioId) {
        return res.status(401).json({ success: false, error: 'Não autorizado' });
      }
      
      const notificacao = await Notificacao.findOne({
        where: { id, usuarioId },
      });

      if (!notificacao) {
        return res.status(404).json({
          success: false,
          error: 'Notificação não encontrada',
        });
      }

      await notificacao.update({ lida: true });

      return res.json({
        success: true,
        message: 'Notificação marcada como lida',
      });
    } catch (error: any) {
      logger.error('Erro ao marcar notificação como lida:', error);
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
    if (!data) return 'Algum tempo atrás';
    
    try {
      const agora = new Date();
      const dataNotif = new Date(data);
      
      if (isNaN(dataNotif.getTime())) return 'Recentemente';
      
      const diff = Math.floor((agora.getTime() - dataNotif.getTime()) / 1000);
      
      if (diff < 0) return 'Agora mesmo';
      if (diff < 60) return 'Agora mesmo';
      if (diff < 3600) return `${Math.floor(diff / 60)} min atrás`;
      if (diff < 86400) return `${Math.floor(diff / 3600)}h atrás`;
      if (diff < 2592000) return `${Math.floor(diff / 86400)} dias atrás`;
      
      return dataNotif.toLocaleDateString('pt-BR');
    } catch (e) {
      return 'Recentemente';
    }
  }
}

export default new NotificacaoController();