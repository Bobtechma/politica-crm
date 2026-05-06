import { Request, Response } from 'express';
import { Pesquisa, PesquisaResultado } from '../models';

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
      // Pega a pesquisa mais recente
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
