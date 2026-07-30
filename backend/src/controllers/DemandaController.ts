import { Request, Response } from 'express';
import { Demanda, Usuario, Op, fn, col, literal } from '../models/index.js';
import { criarNotificacao } from '../utils/notifications.js';
import { exportService } from '../services/exportService.js';

export class DemandaController {
  async criar(req: Request, res: Response): Promise<Response> {
    try {
      const { usuarioCadastroId } = req.body;
      const demanda = await Demanda.create({
        ...req.body,
        historicoStatus: [
          {
            status: 'ABERTA',
            data: new Date(),
            usuarioId: usuarioCadastroId,
          },
        ],
      });

      const usuarios = await Usuario.findAll({ where: { ativo: true, roleId: { [Op.ne]: null } } });
      for (const usuario of usuarios) {
        await criarNotificacao({
          usuarioId: usuario.id,
          tipo: 'DEMANDA',
          titulo: 'Nova Demanda',
          mensagem: `Nova demanda "${demanda.titulo}" foi criada`,
          link: `/demandas?id=${demanda.id}`,
        });
      }

      return res.status(201).json({
        success: true,
        data: demanda,
        message: 'Demanda criada com sucesso',
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }

  listar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        categoria,
        regiao_id,
        prioridade,
        busca,
      } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const where: any = {};
      
      if (status && status !== 'ALL') {
        where.status = status;
      } else {
        // Exclue rejeitadas por padrÃ£o na listagem geral
        where.status = { [Op.ne]: 'REJEITADA' };
      }

      if (categoria) where.categoria = categoria;
      if (regiao_id) where.regiaoId = regiao_id;
      if (prioridade) where.prioridade = prioridade;
      if (busca) {
        where[Op.or] = [
          { titulo: { [Op.iLike]: `%${busca}%` } },
          { descricao: { [Op.iLike]: `%${busca}%` } },
        ];
      }

      const { count, rows } = await Demanda.findAndCountAll({
        where,
        limit: Number(limit),
        offset,
        order: [['createdAt', 'DESC']],
        include: [
          { association: 'cadastradoPor', attributes: ['id', 'nomeCompleto', 'email'] },
          { association: 'solicitante', attributes: ['id', 'nomeCompleto'] },
          { association: 'responsavel', attributes: ['id', 'nomeCompleto'] },
        ],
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
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  async buscarPorId(req: Request, res: Response): Promise<Response> {
    try {
      const demanda = await Demanda.findByPk(req.params.id, {
        include: [
          { association: 'cadastradoPor', attributes: ['id', 'nomeCompleto', 'email'] },
          { association: 'solicitante', attributes: ['id', 'nomeCompleto', 'telefonePrincipal'] },
          { association: 'responsavel', attributes: ['id', 'nomeCompleto'] },
        ],
      });

      if (!demanda) {
        return res.status(404).json({
          success: false,
          error: 'Demanda nÃ£o encontrada',
        });
      }

      return res.json({
        success: true,
        data: demanda,
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  async atualizar(req: Request, res: Response): Promise<Response> {
    try {
      const demanda = await Demanda.findByPk(req.params.id);

      if (!demanda) {
        return res.status(404).json({
          success: false,
          error: 'Demanda nÃ£o encontrada',
        });
      }

      const { status: novoStatus, usuarioAtualizacaoId } = req.body;
      const historico = demanda.historicoStatus || [];

      if (novoStatus && novoStatus !== demanda.status) {
        historico.push({
          status: novoStatus,
          data: new Date(),
          usuarioId: usuarioAtualizacaoId,
        });
        req.body.historicoStatus = historico;

        if (novoStatus === 'RESOLVIDA') {
          req.body.dataResolucao = new Date();
        }
      }

      await demanda.update(req.body);

      return res.json({
        success: true,
        data: demanda,
        message: 'Demanda atualizada com sucesso',
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }

  async alterarStatus(req: Request, res: Response): Promise<Response> {
    try {
      const { status, usuarioId } = req.body;
      const demanda = await Demanda.findByPk(req.params.id);

      if (!demanda) {
        return res.status(404).json({
          success: false,
          error: 'Demanda nÃ£o encontrada',
        });
      }

      const historico = demanda.historicoStatus || [];
      historico.push({
        status,
        data: new Date(),
        usuarioId,
      });

      const updateData: any = { status, historicoStatus: historico };
      if (status === 'RESOLVIDA') {
        updateData.dataResolucao = new Date();
      }

      await demanda.update(updateData);

      return res.json({
        success: true,
        data: demanda,
        message: `Status alterado para ${status}`,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }

  async excluir(req: Request, res: Response): Promise<Response> {
    try {
      const demanda = await Demanda.findByPk(req.params.id);

      if (!demanda) {
        return res.status(404).json({
          success: false,
          error: 'Demanda nÃ£o encontrada',
        });
      }

      await demanda.update({ status: 'REJEITADA' });

      return res.json({
        success: true,
        message: 'Demanda rejeitada',
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  async estatisticas(req: Request, res: Response): Promise<Response> {
    try {
      const total = await Demanda.count();
      const porStatus = await Demanda.findAll({
        attributes: [
          'status',
          [fn('COUNT', col('id')), 'total'],
        ],
        group: ['status'],
      });
      const porCategoria = await Demanda.findAll({
        attributes: [
          'categoria',
          [fn('COUNT', col('id')), 'total'],
        ],
        group: ['categoria'],
      });

      const tempoMedioResolucao = await Demanda.findAll({
        attributes: [
          [fn('AVG', 
            literal("EXTRACT(EPOCH FROM (data_resolucao - created_at)) / 86400")
          ), 'dias_media'],
        ],
        where: { status: 'RESOLVIDA' },
      });

      return res.json({
        success: true,
        data: {
          total,
          porStatus,
          porCategoria,
          tempoMedioResolucaoDias: (tempoMedioResolucao[0] as any)?.dataValues?.dias_media || 0,
        },
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  async buscarProximas(req: Request, res: Response): Promise<Response> {
    try {
      const { lat, lng, raio_km = 10 } = req.query;

      if (!lat || !lng) {
        return res.status(400).json({
          success: false,
          error: 'Latitude e Longitude sÃ£o obrigatÃ³rios',
        });
      }

      const demandas = await Demanda.findAll({
        where: {
          status: { [Op.notIn]: ['RESOLVIDA', 'REJEITADA'] },
          latitude: { [Op.ne]: null },
        },
        order: [['prioridade', 'DESC'], ['createdAt', 'DESC']],
      });

      return res.json({
        success: true,
        data: demandas,
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  async export(req: Request, res: Response): Promise<Response | void> {
    try {
      const { format = 'excel', status, categoria, regiao_id, prioridade, busca } = req.query;

      const where: any = {};
      if (status) where.status = status;
      if (categoria) where.categoria = categoria;
      if (regiao_id) where.regiaoId = regiao_id;
      if (prioridade) where.prioridade = prioridade;
      if (busca) {
        where[Op.or] = [
          { titulo: { [Op.iLike]: `%${busca}%` } },
          { descricao: { [Op.iLike]: `%${busca}%` } },
        ];
      }

      const demandas = await Demanda.findAll({
        where,
        order: [['createdAt', 'DESC']],
      });

      const columns = [
        { header: 'TÃ­tulo', key: 'titulo', width: 30 },
        { header: 'Categoria', key: 'categoria', width: 20 },
        { header: 'Status', key: 'status', width: 15 },
        { header: 'Prioridade', key: 'prioridade', width: 15 }
      ];

      if (format === 'pdf') {
        const buffer = await exportService.generatePdf(demandas, columns, 'RelatÃ³rio de Demandas');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=demandas.pdf');
        return res.send(buffer);
      } else {
        const buffer = await exportService.generateExcel(demandas, columns, 'Demandas');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=demandas.xlsx');
        return res.send(buffer);
      }
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }
}

export default new DemandaController();
