import { Request, Response } from 'express';
import { Evento, Usuario, sequelize, Op } from '../models/index.js';
import { criarNotificacao } from '../utils/notifications.js';
import { logger } from '../utils/logger.js';
import { exportService } from '../services/exportService.js';

export class EventoController {
  async criar(req: Request, res: Response): Promise<Response> {
    try {
      const evento = await Evento.create(req.body);

      const usuarios = await Usuario.findAll({ where: { ativo: true } });
      for (const usuario of usuarios) {
        await criarNotificacao({
          usuarioId: usuario.id,
          tipo: 'EVENTO',
          titulo: 'Novo Evento',
          mensagem: `Novo evento "${evento.nome}" foi agendado`,
          link: `/eventos?id=${evento.id}`,
        });
      }

      return res.status(201).json({
        success: true,
        data: evento,
        message: 'Evento criado com sucesso',
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }

  async listar(req: Request, res: Response): Promise<Response> {
    try {
      const { page = 1, limit = 20, tipo_evento, status, data_inicio, data_fim } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const where: any = {};
      if (tipo_evento) where.tipoEvento = tipo_evento;
      
      if (status && status !== 'ALL') {
        where.status = status;
      } else {
        where.status = { [Op.ne]: 'CANCELADO' };
      }

      if (data_inicio) where.dataInicio = { [Op.gte]: data_inicio };
      if (data_fim) where.dataInicio = { [Op.lte]: data_fim };

      const { count, rows } = await Evento.findAndCountAll({
        where,
        limit: Number(limit),
        offset,
        order: [['dataInicio', 'ASC']],
        include: [{ association: 'responsavel', attributes: ['id', 'nomeCompleto'] }],
      });

      return res.json({
        success: true,
        data: {
          items: rows,
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / Number(limit)),
        },
      });
    } catch (error: any) {
      logger.error('Erro ao listar eventos:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  async buscarPorId(req: Request, res: Response): Promise<Response> {
    try {
      const evento = await Evento.findByPk(req.params.id, {
        include: [{ association: 'responsavel', attributes: ['id', 'nomeCompleto', 'telefone'] }],
      });

      if (!evento) {
        return res.status(404).json({
          success: false,
          error: 'Evento nÃ£o encontrado',
        });
      }

      return res.json({ success: true, data: evento });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  async atualizar(req: Request, res: Response): Promise<Response> {
    try {
      const evento = await Evento.findByPk(req.params.id);
      if (!evento) {
        return res.status(404).json({ success: false, error: 'Evento nÃ£o encontrado' });
      }
      await evento.update(req.body);
      return res.json({ success: true, data: evento, message: 'Evento atualizado' });
    } catch (error: any) {
      return res.status(400).json({ success: false, error: error.message });
    }
  }

  async excluir(req: Request, res: Response): Promise<Response> {
    try {
      const evento = await Evento.findByPk(req.params.id);
      if (!evento) {
        return res.status(404).json({ success: false, error: 'Evento nÃ£o encontrado' });
      }
      await evento.update({ status: 'CANCELADO' });
      return res.json({ success: true, message: 'Evento cancelado' });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  async proximos(req: Request, res: Response): Promise<Response> {
    try {
      const eventos = await Evento.findAll({
        where: {
          dataInicio: { [Op.gte]: new Date() },
          status: { [Op.not]: 'CANCELADO' },
        },
        order: [['dataInicio', 'ASC'], ['horaInicio', 'ASC']],
        limit: 10,
      });
      return res.json({ success: true, data: eventos });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  async export(req: Request, res: Response): Promise<Response | void> {
    try {
      const { format = 'excel', tipo_evento, status, data_inicio, data_fim } = req.query;

      const where: any = {};
      if (tipo_evento) where.tipoEvento = tipo_evento;
      if (status) where.status = status;
      if (data_inicio || data_fim) {
        where.dataInicio = {};
        if (data_inicio) where.dataInicio[Op.gte] = data_inicio;
        if (data_fim) where.dataInicio[Op.lte] = data_fim;
      }

      const eventos = await Evento.findAll({
        where,
        order: [['dataInicio', 'ASC']],
      });

      const columns = [
        { header: 'Nome do Evento', key: 'nome', width: 30 },
        { header: 'Tipo', key: 'tipoEvento', width: 20 },
        { header: 'Status', key: 'status', width: 15 },
        { header: 'Data', key: 'dataInicio', width: 15 },
        { header: 'Local', key: 'localNome', width: 25 }
      ];

      if (format === 'pdf') {
        const buffer = await exportService.generatePdf(eventos, columns, 'RelatÃ³rio de Eventos');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=eventos.pdf');
        return res.send(buffer);
      } else {
        const buffer = await exportService.generateExcel(eventos, columns, 'Eventos');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=eventos.xlsx');
        return res.send(buffer);
      }
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }
}

export default new EventoController();
