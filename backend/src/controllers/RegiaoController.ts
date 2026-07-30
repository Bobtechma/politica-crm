import { Request, Response } from 'express';
import { Regiao, Usuario, sequelize, QueryTypes } from '../models/index.js';

export class RegiaoController {
  async criar(req: Request, res: Response): Promise<Response> {
    try {
      const regiao = await Regiao.create(req.body);
      return res.status(201).json({ success: true, data: regiao });
    } catch (error: any) {
      return res.status(400).json({ success: false, error: error.message });
    }
  }

  listar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { page = 1, limit = 20, tipo } = req.query;
      const offset = (Number(page) - 1) * Number(limit);
      const where: any = tipo ? { tipo } : {};

      const { count, rows } = await Regiao.findAndCountAll({
        where,
        limit: Number(limit),
        offset,
        order: [['nome', 'ASC']],
        include: [
          { model: Usuario, as: 'responsavel', attributes: ['id', 'nomeCompleto'] },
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
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  async buscarPorId(req: Request, res: Response): Promise<Response> {
    try {
      const regiao = await Regiao.findByPk(req.params.id, {
        include: [
          { model: Regiao, as: 'subRegioes', attributes: ['id', 'nome', 'tipo'] },
          { model: Usuario, as: 'responsavel', attributes: ['id', 'nomeCompleto', 'telefone'] },
        ],
      });

      if (!regiao) {
        return res.status(404).json({ success: false, error: 'RegiÃ£o nÃ£o encontrada' });
      }

      return res.json({ success: true, data: regiao });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  async atualizar(req: Request, res: Response): Promise<Response> {
    try {
      const regiao = await Regiao.findByPk(req.params.id);
      if (!regiao) {
        return res.status(404).json({ success: false, error: 'RegiÃ£o nÃ£o encontrada' });
      }
      await regiao.update(req.body);
      return res.json({ success: true, data: regiao });
    } catch (error: any) {
      return res.status(400).json({ success: false, error: error.message });
    }
  }

  async excluir(req: Request, res: Response): Promise<Response> {
    try {
      const regiao = await Regiao.findByPk(req.params.id);
      if (!regiao) {
        return res.status(404).json({ success: false, error: 'RegiÃ£o nÃ£o encontrada' });
      }
      await regiao.destroy();
      return res.json({ success: true, message: 'RegiÃ£o excluÃ­da com sucesso' });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  async buscarPorCoordenadas(req: Request, res: Response): Promise<Response> {
    try {
      const { lat, lng, raio_km = 10 } = req.query;

      const query = `
        SELECT id, nome, tipo, ST_AsGeoJSON(geometria) as geometria
        FROM regioes
        WHERE ST_DWithin(
          geometria,
          ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326),
          ${Number(raio_km) * 1000}
        )
      `;

      const regioes = await sequelize.query(query, { type: QueryTypes.SELECT });

      return res.json({ success: true, data: regioes });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }
}

export default new RegiaoController();
