import { Request, Response } from 'express';
import { Tarefa, Usuario, Op } from '../models/index.js';
import { AuthRequest } from '../middleware/auth.js';
import { criarNotificacao } from '../utils/notifications.js';
import { exportService } from '../services/exportService.js';

export class TarefaController {
  async criar(req: Request, res: Response): Promise<Response> {
    try {
      const { responsavelId, titulo } = req.body;
      const tarefa = await Tarefa.create(req.body);

      if (responsavelId) {
        await criarNotificacao({
          usuarioId: responsavelId,
          tipo: 'TAREFA',
          titulo: 'Nova Tarefa',
          mensagem: `VocÃª foi atribuÃ­do Ã  tarefa "${titulo}"`,
          link: `/tarefas?id=${tarefa.id}`,
        });
      }

      return res.status(201).json({
        success: true,
        data: tarefa,
        message: 'Tarefa criada com sucesso',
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
      const { page = 1, limit = 10, status, responsavel_id, evento_id, search } = req.query;
      
      const pageNum = Math.max(1, Number(page));
      const limitNum = Math.min(100, Math.max(1, Number(limit)));
      const offset = (pageNum - 1) * limitNum;

      const where: any = {};
      
      // Filtro de Status
      if (status && status !== 'ALL' && status !== '') {
        where.status = status;
      } else {
        where.status = { [Op.ne]: 'CANCELADA' };
      }

      // Filtro de ResponsÃ¡vel
      if (responsavel_id && responsavel_id !== 'undefined' && responsavel_id !== 'null') {
        where.responsavelId = responsavel_id;
      }
      
      // Filtro de Evento
      if (evento_id && evento_id !== 'undefined' && evento_id !== 'null') {
        where.eventoId = evento_id;
      }

      // Filtro de Busca (TÃ­tulo ou DescriÃ§Ã£o)
      if (search && search !== '') {
        where[Op.or] = [
          { titulo: { [Op.iLike]: `%${search}%` } },
          { descricao: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows } = await Tarefa.findAndCountAll({
        where,
        limit: limitNum,
        offset,
        order: [['dataLimite', 'ASC'], ['prioridade', 'DESC']],
        include: [
          { 
            association: 'responsavel', 
            attributes: ['id', 'nomeCompleto', 'telefone'],
            required: false 
          },
          { 
            association: 'evento', 
            attributes: ['id', 'nome', 'dataInicio'],
            required: false 
          },
          { 
            association: 'apoiador', 
            attributes: ['id', 'nomeCompleto'],
            required: false 
          },
        ],
        distinct: true // Importante quando se usa includes com count
      });

      return res.json({
        success: true,
        data: {
          items: rows,
          total: count,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(count / limitNum),
        },
      });
    } catch (error: any) {
      console.error('ERRO CRÃTICO ao listar tarefas:', error);
      return res.status(500).json({ 
        success: false, 
        error: 'Erro interno ao processar listagem de tarefas',
        message: error.message,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async buscarPorId(req: Request, res: Response): Promise<Response> {
    try {
      const tarefa = await Tarefa.findByPk(req.params.id, {
        include: [
          { association: 'responsavel', attributes: ['id', 'nomeCompleto', 'telefone'] },
          { association: 'evento', attributes: ['id', 'nome', 'dataInicio', 'localNome'] },
          { association: 'apoiador', attributes: ['id', 'nomeCompleto', 'telefonePrincipal'] },
        ],
      });

      if (!tarefa) {
        return res.status(404).json({ success: false, error: 'Tarefa nÃ£o encontrada' });
      }

      return res.json({ success: true, data: tarefa });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  async atualizar(req: Request, res: Response): Promise<Response> {
    try {
      const tarefa = await Tarefa.findByPk(req.params.id);
      if (!tarefa) {
        return res.status(404).json({ success: false, error: 'Tarefa nÃ£o encontrada' });
      }

      const { status: novoStatus } = req.body;
      if (novoStatus === 'CONCLUIDA' && tarefa.status !== 'CONCLUIDA') {
        req.body.dataConclusao = new Date();
      }

      await tarefa.update(req.body);
      return res.json({ success: true, data: tarefa, message: 'Tarefa atualizada' });
    } catch (error: any) {
      return res.status(400).json({ success: false, error: error.message });
    }
  }

  async alterarStatus(req: Request, res: Response): Promise<Response> {
    try {
      const { status } = req.body;
      const tarefa = await Tarefa.findByPk(req.params.id);

      if (!tarefa) {
        return res.status(404).json({ success: false, error: 'Tarefa nÃ£o encontrada' });
      }

      const updateData: any = { status };
      if (status === 'CONCLUIDA') {
        updateData.dataConclusao = new Date();
      }

      await tarefa.update(updateData);
      return res.json({ success: true, data: tarefa, message: `Status: ${status}` });
    } catch (error: any) {
      return res.status(400).json({ success: false, error: error.message });
    }
  }

  async minhasTarefas(req: AuthRequest, res: Response): Promise<Response> {
    try {
      const usuarioId = req.usuario?.id;
      const tarefas = await Tarefa.findAll({
        where: {
          responsavelId: usuarioId,
          status: { [Op.not]: 'CONCLUIDA' },
        },
        order: [['dataLimite', 'ASC'], ['prioridade', 'DESC']],
        include: [
          { association: 'evento', attributes: ['id', 'nome', 'dataInicio', 'localNome'] },
        ],
      });

      return res.json({ success: true, data: tarefas });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  async excluir(req: Request, res: Response): Promise<Response> {
    try {
      const tarefa = await Tarefa.findByPk(req.params.id);
      if (!tarefa) {
        return res.status(404).json({ success: false, error: 'Tarefa nÃ£o encontrada' });
      }
      await tarefa.update({ status: 'CANCELADA' });
      return res.json({ success: true, message: 'Tarefa cancelada' });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  async export(req: Request, res: Response): Promise<Response | void> {
    try {
      const { format = 'excel', status, responsavel_id, evento_id } = req.query;

      const where: any = {};
      if (status) where.status = status;
      if (responsavel_id) where.responsavelId = responsavel_id;
      if (evento_id) where.eventoId = evento_id;

      const tarefas = await Tarefa.findAll({
        where,
        order: [['dataLimite', 'ASC'], ['prioridade', 'DESC']],
      });

      const columns = [
        { header: 'TÃ­tulo', key: 'titulo', width: 30 },
        { header: 'Status', key: 'status', width: 15 },
        { header: 'Prioridade', key: 'prioridade', width: 15 },
        { header: 'Data Limite', key: 'dataLimite', width: 15 }
      ];

      if (format === 'pdf') {
        const buffer = await exportService.generatePdf(tarefas, columns, 'RelatÃ³rio de Tarefas');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=tarefas.pdf');
        return res.send(buffer);
      } else {
        const buffer = await exportService.generateExcel(tarefas, columns, 'Tarefas');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=tarefas.xlsx');
        return res.send(buffer);
      }
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }
}

export default new TarefaController();
