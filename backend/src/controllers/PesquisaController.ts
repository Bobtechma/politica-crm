import { Request, Response } from 'express';
import { Pesquisa, PesquisaResultado } from '../models/index.js';
import { DataValidationPipeline } from '../services/dataValidationPipeline.js';
import { IAService } from '../services/iaService.js';

export class PesquisaController {
  static async listar(req: Request, res: Response) {
    try {
      const pesquisas = await Pesquisa.findAll({
        include: [{ model: PesquisaResultado, as: 'resultados' }],
        order: [['dataRealizacao', 'DESC']],
      });
      return res.json({ success: true, data: pesquisas });
    } catch (error: any) {
      console.error('Erro ao listar pesquisas:', error);
      return res.status(500).json({ success: false, error: 'Erro ao listar pesquisas' });
    }
  }

  static async criar(req: Request, res: Response) {
    try {
      const { titulo, dataRealizacao, metodologia, amostragem, margemErro, nivelConfianca, contratante, resultados } = req.body;

      const pesquisa = await Pesquisa.create({
        titulo,
        dataRealizacao,
        metodologia,
        amostragem,
        margemErro,
        nivelConfianca,
        contratante,
      });

      if (resultados && Array.isArray(resultados)) {
        const resultadosComId = resultados.map((r: any) => ({
          ...r,
          pesquisaId: pesquisa.id,
        }));
        await PesquisaResultado.bulkCreate(resultadosComId);
      }

      const validation = DataValidationPipeline.validatePesquisaResultados(resultados || []);
      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          error: 'Dados de pesquisa inválidos',
          details: validation.errors,
          warnings: validation.warnings
        });
      }

      const pesquisaCompleta = await Pesquisa.findByPk(pesquisa.id, {
        include: [{ model: PesquisaResultado, as: 'resultados' }],
      });

      return res.status(201).json({ success: true, data: pesquisaCompleta });
    } catch (error: any) {
      console.error('Erro ao criar pesquisa:', error);
      return res.status(500).json({ success: false, error: 'Erro ao criar pesquisa' });
    }
  }

  static async obterUltimasIntencoes(req: Request, res: Response) {
    try {
      const ultimaPesquisa = await Pesquisa.findOne({
        include: [{ model: PesquisaResultado, as: 'resultados' }],
        order: [['dataRealizacao', 'DESC']],
      });

      if (!ultimaPesquisa) {
        return res.json({ success: true, data: [] });
      }

      return res.json({ success: true, data: ultimaPesquisa.resultados });
    } catch (error: any) {
      console.error('Erro ao obter intenções:', error);
      return res.status(500).json({ success: false, error: 'Erro ao obter intenções' });
    }
  }

  static async obterAnalise(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const pesquisa = await Pesquisa.findByPk(Number(id), {
        include: [{ model: PesquisaResultado, as: 'resultados' }],
      });

      if (!pesquisa) {
        return res.status(404).json({ success: false, error: 'Pesquisa não encontrada' });
      }

      const resultados = pesquisa.resultados || [];
      const validation = DataValidationPipeline.validatePesquisaResultados(resultados as any[]);

      const analise: any = {
        pesquisaId: pesquisa.id,
        titulo: pesquisa.titulo,
        dataRealizacao: pesquisa.dataRealizacao,
        totalRespostas: pesquisa.amostragem,
        validacao: validation,
        resumo: {}
      };

      if (resultados.length > 0) {
        const ordenados = [...resultados].sort((a: any, b: any) => b.porcentagem - a.porcentagem);
        const lider = ordenados[0];
        const segundo = ordenados[1];

        analise.resumo = {
          lider: { nome: lider.nomeCandidato, porcentagem: Number(lider.porcentagem) },
          segundo: segundo ? { nome: segundo.nomeCandidato, porcentagem: Number(segundo.porcentagem) } : null,
          margem: segundo ? Number((lider.porcentagem - segundo.porcentagem).toFixed(2)) : null,
          indecisosRelevantes: resultados
            .filter((r: any) => r.nomeCandidato.toLowerCase().includes('indeciso') || r.nomeCandidato.toLowerCase().includes('nenhum'))
            .map((r: any) => ({ nome: r.nomeCandidato, porcentagem: Number(r.porcentagem) }))
        };

        const prompt = `Analise os resultados desta pesquisa eleitoral e forneça um resumo executivo de 2-3 frases:
        Título: ${pesquisa.titulo}
        Líder: ${lider.nomeCandidato} com ${lider.porcentagem}%
        Total de candidatos: ${resultados.length}
        Amostragem: ${pesquisa.amostragem}
        Resultados: ${JSON.stringify(resultados)}`;

        try {
          const analiseIA = await IAService.askIA(prompt, 0.3);
          analise.resumo.executivoIA = analiseIA;
        } catch (iaError: any) {
          console.warn('IA análise falhou:', iaError.message);
          analise.resumo.executivoIA = 'Análise automática indisponível no momento.';
        }
      }

      return res.json({ success: true, data: analise });
    } catch (error: any) {
      console.error('Erro ao gerar análise:', error);
      return res.status(500).json({ success: false, error: 'Erro ao gerar análise' });
    }
  }

  static async deletar(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await Pesquisa.destroy({ where: { id } });
      return res.status(204).send();
    } catch (error) {
      console.error('Erro ao deletar pesquisa:', error);
      return res.status(500).json({ error: 'Erro ao deletar pesquisa' });
    }
  }
}
