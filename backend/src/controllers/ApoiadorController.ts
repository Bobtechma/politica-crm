import { Request, Response } from 'express';
import { Apoiador, Op, fn, col } from '../models/index.js';
import path from 'path';
import { exportService } from '../services/exportService.js';
import { v2 as cloudinary } from 'cloudinary';

export class ApoiadorController {
  async uploadFoto(req: Request, res: Response): Promise<Response> {
    try {
      const apoiador = await Apoiador.findByPk(req.params.id);

      if (!apoiador) {
        return res.status(404).json({ success: false, error: 'Apoiador nÃ£o encontrado' });
      }

      if (!(req as any).file) {
        return res.status(400).json({ success: false, error: 'Nenhum arquivo enviado' });
      }

      let fotoUrl: string;

      if (process.env.NODE_ENV === 'production') {
        // Upload buffer to Cloudinary
        cloudinary.config({
          cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
          api_key: process.env.CLOUDINARY_API_KEY,
          api_secret: process.env.CLOUDINARY_API_SECRET,
        });

        const result = await new Promise<any>((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            { folder: 'politica-crm/apoiadores', resource_type: 'image' },
            (error: any, result: any) => {
              if (error) reject(error);
              else resolve(result);
            }
          );
          uploadStream.end((req as any).file!.buffer);
        });

        fotoUrl = result.secure_url;
      } else {
        // Local dev: multer saved to disk
        fotoUrl = `/uploads/${(req as any).file.filename}`;
      }

      await apoiador.update({ fotoUrl });

      return res.json({ success: true, data: { fotoUrl }, message: 'Foto atualizada com sucesso' });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }
  async criar(req: Request, res: Response): Promise<Response> {
    try {
      // Clean empty strings for UUID fields to avoid Sequelize conversion errors
      const data = { ...req.body };
      const uuidFields = ['regiaoId', 'apoiadorPaiId', 'usuarioCadastroId'];
      uuidFields.forEach(field => {
        if (data[field] === '') data[field] = null;
      });

      // Handle tags as string (common in some form submissions)
      if (typeof data.tags === 'string') {
        try {
          data.tags = JSON.parse(data.tags);
        } catch (e) {
          data.tags = [];
        }
      }
      if (!data.tags) data.tags = [];

      const apoiador = await Apoiador.create(data);
      return res.status(201).json({
        success: true,
        data: apoiador,
        message: 'Apoiador criado com sucesso',
      });
    } catch (error: any) {
      console.error('Erro detalhado ao criar apoiador:', error);
      let errorMessage = error.message;

      if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
        errorMessage = error.errors.map((e: any) => e.message).join(', ');
        // TraduÃ§Ã£o amigÃ¡vel para erro de unicidade comum
        if (errorMessage.includes('cpf must be unique')) {
          errorMessage = 'Este CPF jÃ¡ estÃ¡ cadastrado no sistema.';
        }
      }

      return res.status(400).json({
        success: false,
        error: errorMessage,
        details: error.errors // Envia detalhes para facilitar o debug no frontend
      });
    }
  }

  listar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { page = 1, limit = 20, tipo_pessoa, regiao_id, busca, ativo } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const where: any = {};
      if (tipo_pessoa) where.tipoPessoa = tipo_pessoa;
      if (regiao_id) where.regiaoId = regiao_id;
      
      // Default to only active supporters unless explicitly requested otherwise
      if (ativo !== undefined) {
        where.ativo = ativo === 'true';
      } else {
        where.ativo = true;
      }

      if (busca) {
        where[Op.or] = [
          { nomeCompleto: { [Op.iLike]: `%${busca}%` } },
          { cpf: { [Op.iLike]: `%${busca}%` } },
          { telefonePrincipal: { [Op.iLike]: `%${busca}%` } },
        ];
      }

      const { count, rows } = await Apoiador.findAndCountAll({
        where,
        limit: Number(limit),
        offset,
        order: [['createdAt', 'DESC']],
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
      const apoiador = await Apoiador.findByPk(req.params.id, {
        include: [
          { association: 'pai' },
          { association: 'indicados' },
        ],
      });

      if (!apoiador) {
        return res.status(404).json({
          success: false,
          error: 'Apoiador nÃ£o encontrado',
        });
      }

      return res.json({
        success: true,
        data: apoiador,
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
      const apoiador = await Apoiador.findByPk(req.params.id);

      if (!apoiador) {
        return res.status(404).json({
          success: false,
          error: 'Apoiador nÃ£o encontrado',
        });
      }

      const data = { ...req.body };
      const uuidFields = ['regiaoId', 'apoiadorPaiId', 'usuarioCadastroId'];
      uuidFields.forEach(field => {
        if (data[field] === '') data[field] = null;
      });

      if (typeof data.tags === 'string') {
        try {
          data.tags = JSON.parse(data.tags);
        } catch (e) {
          data.tags = [];
        }
      }

      await apoiador.update(data);

      return res.json({
        success: true,
        data: apoiador,
        message: 'Apoiador atualizado com sucesso',
      });
    } catch (error: any) {
      console.error('Erro ao atualizar apoiador:', error);
      let errorMessage = error.message;

      if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
        errorMessage = error.errors.map((e: any) => e.message).join(', ');
        if (errorMessage.includes('cpf must be unique')) {
          errorMessage = 'Este CPF jÃ¡ estÃ¡ cadastrado no sistema.';
        }
      }

      return res.status(400).json({
        success: false,
        error: errorMessage,
      });
    }
  }

  async excluir(req: Request, res: Response): Promise<Response> {
    try {
      const apoiador = await Apoiador.findByPk(req.params.id);

      if (!apoiador) {
        return res.status(404).json({
          success: false,
          error: 'Apoiador nÃ£o encontrado',
        });
      }

      await apoiador.update({ ativo: false });

      return res.json({
        success: true,
        message: 'Apoiador desativado com sucesso',
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  async buscarProximos(req: Request, res: Response): Promise<Response> {
    try {
      const { lat, lng, raio_km = 10 } = req.query;

      if (!lat || !lng) {
        return res.status(400).json({
          success: false,
          error: 'Latitude e Longitude sÃ£o obrigatÃ³rios',
        });
      }

      const apoiadores = await Apoiador.findAll({
        where: {
          ativo: true,
          latitude: { [Op.ne]: null },
        },
      });

      return res.json({
        success: true,
        data: apoiadores,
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
      console.log('Buscando estatÃ­sticas de apoiadores...');
      const total = await Apoiador.count({ where: { ativo: true } });
      const porTipo = await Apoiador.findAll({
        attributes: [
          ['tipo_pessoa', 'tipoPessoa'],
          [fn('COUNT', col('id')), 'total'],
        ],
        where: { ativo: true },
        group: ['tipo_pessoa'],
      });
      const porRegiao = await Apoiador.findAll({
        attributes: [
          ['regiao_id', 'regiaoId'],
          [fn('COUNT', col('id')), 'total'],
        ],
        where: { ativo: true },
        group: ['regiao_id'],
      });

      console.log('EstatÃ­sticas de apoiadores recuperadas:', { total });

      return res.json({
        success: true,
        data: {
          total,
          porTipo,
          porRegiao,
        },
      });
    } catch (error: any) {
      console.error('Erro ao buscar estatÃ­sticas de apoiadores:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  async export(req: Request, res: Response): Promise<Response | void> {
    try {
      const { format = 'excel', tipo_pessoa, regiao_id, busca, ativo } = req.query;
      
      const where: any = {};
      if (tipo_pessoa) where.tipoPessoa = tipo_pessoa;
      if (regiao_id) where.regiaoId = regiao_id;
      if (ativo !== undefined) where.ativo = ativo === 'true';
      if (busca) {
        where[Op.or] = [
          { nomeCompleto: { [Op.iLike]: `%${busca}%` } },
          { cpf: { [Op.iLike]: `%${busca}%` } },
          { telefonePrincipal: { [Op.iLike]: `%${busca}%` } },
        ];
      }

      const apoiadores = await Apoiador.findAll({
        where,
        order: [['createdAt', 'DESC']],
      });

      const columns = [
        { header: 'Nome Completo', key: 'nomeCompleto', width: 30 },
        { header: 'CPF/CNPJ', key: 'cpf', width: 15 },
        { header: 'Celular', key: 'telefonePrincipal', width: 15 },
        { header: 'Perfil', key: 'perfil', width: 15 },
        { header: 'Tipo', key: 'tipoPessoa', width: 10 }
      ];

      if (format === 'pdf') {
        const buffer = await exportService.generatePdf(apoiadores, columns, 'Apoiadores Cadastrados');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=apoiadores.pdf');
        return res.send(buffer);
      } else {
        const buffer = await exportService.generateExcel(apoiadores, columns, 'Apoiadores');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=apoiadores.xlsx');
        return res.send(buffer);
      }
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }
}

export default new ApoiadorController();
