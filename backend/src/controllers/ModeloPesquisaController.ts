import { Request, Response } from 'express';
import { ModeloPesquisa, RespostaPesquisa, Pesquisa } from '../models/index.js';
import { logger } from '../utils/logger.js';

export class ModeloPesquisaController {
  
  static async listar(req: Request, res: Response) {
    try {
      const modelos = await ModeloPesquisa.findAll({
        where: { ativo: true },
        order: [['createdAt', 'DESC']]
      });
      return res.status(200).json({ success: true, data: modelos });
    } catch (error: any) {
      logger.error('Erro ao listar modelos de pesquisa', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao listar modelos' });
    }
  }

  static async buscar(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const modelo = await ModeloPesquisa.findByPk(id);
      
      if (!modelo) {
        return res.status(404).json({ success: false, error: 'Modelo nÃ£o encontrado' });
      }
      
      return res.status(200).json({ success: true, data: modelo });
    } catch (error: any) {
      logger.error('Erro ao buscar modelo', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao buscar modelo' });
    }
  }

  static async criar(req: Request, res: Response) {
    try {
      const { titulo, descricao, tipo, questoes } = req.body;

      if (!titulo || !questoes || questoes.length === 0) {
        return res.status(400).json({ success: false, error: 'TÃ­tulo e questÃµes sÃ£o obrigatÃ³rios' });
      }

      const modelo = await ModeloPesquisa.create({
        titulo,
        descricao,
        tipo: tipo || 'PRESENCIAL',
        questoes: questoes.map((q: any, i: number) => ({ ...q, id: i + 1 })),
        ativo: true
      });

      return res.status(201).json({ success: true, data: modelo, message: 'Modelo criado com sucesso' });
    } catch (error: any) {
      logger.error('Erro ao criar modelo', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async atualizar(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { titulo, descricao, tipo, questoes } = req.body;

      const modelo = await ModeloPesquisa.findByPk(id);
      if (!modelo) {
        return res.status(404).json({ success: false, error: 'Modelo nÃ£o encontrado' });
      }

      await modelo.update({
        titulo: titulo || modelo.titulo,
        descricao: descricao !== undefined ? descricao : modelo.descricao,
        tipo: tipo || modelo.tipo,
        questoes: questoes || modelo.questoes
      });

      return res.status(200).json({ success: true, data: modelo, message: 'Modelo atualizado' });
    } catch (error: any) {
      logger.error('Erro ao atualizar modelo', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async deletar(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const modelo = await ModeloPesquisa.findByPk(id);
      
      if (!modelo) {
        return res.status(404).json({ success: false, error: 'Modelo nÃ£o encontrado' });
      }

      await modelo.update({ ativo: false });
      return res.status(200).json({ success: true, message: 'Modelo removido' });
    } catch (error: any) {
      logger.error('Erro ao deletar modelo', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao deletar modelo' });
    }
  }

  static async listarRespostas(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { regiao, dataInicio, dataFim } = req.query;

      const where: any = { modeloPesquisaId: id };
      
      if (regiao) where.regiao = regiao;
      if (dataInicio || dataFim) {
        where.dataResposta = {};
        if (dataInicio) where.dataResposta.gte = new Date(dataInicio as string);
        if (dataFim) where.dataResposta.lte = new Date(dataFim as string);
      }

      const respostas = await RespostaPesquisa.findAll({
        where,
        order: [['dataResposta', 'DESC']]
      });

      return res.status(200).json({ success: true, data: respostas });
    } catch (error: any) {
      logger.error('Erro ao listar respostas', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao listar respostas' });
    }
  }

  static async registrarResposta(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { respondenteNome, telefone, email, regiao, respostas, pesquisaId } = req.body;

      const modelo = await ModeloPesquisa.findByPk(id);
      if (!modelo) {
        return res.status(404).json({ success: false, error: 'Modelo nÃ£o encontrado' });
      }

      const resposta = await RespostaPesquisa.create({
        modeloPesquisaId: id,
        pesquisaId: pesquisaId || null,
        respondentenome: respondenteNome,
        telefone,
        email,
        regiao,
        respostas,
        dataResposta: new Date()
      });

      return res.status(201).json({ success: true, data: resposta, message: 'Resposta registrada' });
    } catch (error: any) {
      logger.error('Erro ao registrar resposta', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async obterEstatisticas(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { regiao, dataInicio, dataFim } = req.query;

      const modelo = await ModeloPesquisa.findByPk(id);
      if (!modelo) {
        return res.status(404).json({ success: false, error: 'Modelo nÃ£o encontrado' });
      }

      const where: any = { modeloPesquisaId: id };
      if (regiao) where.regiao = regiao;
      if (dataInicio || dataFim) {
        where.dataResposta = {};
        if (dataInicio) where.dataResposta.gte = new Date(dataInicio as string);
        if (dataFim) where.dataResposta.lte = new Date(dataFim as string);
      }

      const respostas = await RespostaPesquisa.findAll({ where });
      
      const estatisticas: Record<string, { total: number; respostas: Record<string, number>; media?: number | string }> = {};
      
      modelo.questoes.forEach((questao: any) => {
        const respostasQuestao = respostas
          .map(r => r.respostas.find((resp: any) => resp.questaoId === questao.id))
          .filter(Boolean);

        estatisticas[questao.id] = { total: respostasQuestao.length, respostas: {} };

        if (questao.tipo === 'escala') {
          let soma = 0;
          respostasQuestao.forEach((r: any) => {
            soma += Number(r.resposta);
          });
          estatisticas[questao.id].media = respostasQuestao.length > 0 
            ? (soma / respostasQuestao.length).toFixed(2) 
            : 0;
        } else if (questao.tipo === 'unica' || questao.tipo === 'multipla') {
          respostasQuestao.forEach((r: any) => {
            const valor = Array.isArray(r.resposta) ? r.resposta : [r.resposta];
            valor.forEach((v: string) => {
              estatisticas[questao.id].respostas[v] = (estatisticas[questao.id].respostas[v] || 0) + 1;
            });
          });
        }
      });

      return res.status(200).json({ 
        success: true, 
        data: {
          modelo,
          totalRespostas: respostas.length,
          estatisticas,
          porRegiao: regiao ? null : await getEstatisticasPorRegiao(Number(id))
        }
      });
    } catch (error: any) {
      logger.error('Erro ao obter estatÃ­sticas', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao obter estatÃ­sticas' });
    }
  }
}

async function getEstatisticasPorRegiao(modeloId: number) {
  const respostas = await RespostaPesquisa.findAll({
    where: { modeloPesquisaId: modeloId },
    attributes: ['regiao']
  });

  const porRegiao: Record<string, number> = {};
  respostas.forEach(r => {
    const reg = r.regiao || 'NÃ£o informada';
    porRegiao[reg] = (porRegiao[reg] || 0) + 1;
  });

  return porRegiao;
}
