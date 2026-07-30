import { Request, Response } from 'express';
import { Eleitor, Regiao, AuditLog, Apoiador, Op, sequelize } from '../models/index.js';
import { logger } from '../utils/logger.js';
import { GeocodingService } from '../services/geocodingService.js';
import { IAService } from '../services/iaService.js';

export class EleitorController {
  
  static async list(req: Request, res: Response) {
    try {
      const eleitores = await Eleitor.findAll({
        include: [
          { model: Regiao, as: 'regiao', attributes: ['nome'] },
          { model: Apoiador, as: 'apoiadorVoluntario', attributes: ['nomeCompleto'] }
        ],
        order: [['createdAt', 'DESC']]
      });
      return res.status(200).json({ success: true, data: eleitores });
    } catch (error: any) {
      logger.error('Erro ao listar eleitores', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao listar eleitores' });
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const { 
        nome, cpf, whatsapp, interessePrincipal, sentimento, 
        regiaoId, apoiadorId, tituloEleitor, zona, secao,
        endereco, bairro, cidade, estado, cep, observacoes 
      } = req.body;
      
      const usuarioId = (req as any).usuario?.id;
      
      if (!usuarioId) {
        return res.status(401).json({ 
          success: false, 
          error: 'SessÃ£o expirada ou usuÃ¡rio nÃ£o autenticado.' 
        });
      }

      // 1. ValidaÃ§Ã£o de CPF Duplicado
      if (cpf) {
        const existente = await Eleitor.findOne({ where: { cpf } });
        if (existente) {
          return res.status(400).json({ 
            success: false, 
            error: 'Este CPF jÃ¡ estÃ¡ cadastrado em nossa base de eleitores.' 
          });
        }
      }

      // 2. GeocodificaÃ§Ã£o AutomÃ¡tica
      let coordenadas = null;
      try {
        if (endereco && cidade && estado) {
          coordenadas = await GeocodingService.geocode(endereco, bairro || '', cidade, estado);
        }
      } catch (geoError) {
        logger.warn('Falha na geocodificaÃ§Ã£o ao criar eleitor', { error: geoError.message });
      }

      // 3. IA de Sentimento
      let sentimentoIA = sentimento || 'Indeciso';
      try {
        if (observacoes && (!sentimento || sentimento === 'Indeciso')) {
          sentimentoIA = await IAService.analisarSentimento(observacoes);
        }
      } catch (iaError) {
        logger.warn('Falha na anÃ¡lise de sentimento IA ao criar eleitor', { error: iaError.message });
      }

      const eleitor = await Eleitor.create({
        nome,
        cpf,
        whatsapp,
        interessePrincipal,
        sentimento: sentimentoIA,
        coordenadas,
        regiaoId,
        apoiadorId,
        tituloEleitor,
        zona,
        secao,
        endereco,
        bairro,
        cidade,
        estado,
        cep,
        observacoes,
        usuarioCadastroId: usuarioId
      });

      // Audit Log
      await AuditLog.create({
        action: 'CREATE',
        table: 'eleitores',
        recordId: eleitor.id,
        newData: eleitor.toJSON(),
        usuarioId
      });

      return res.status(201).json({ success: true, data: eleitor });
    } catch (error: any) {
      logger.error('Erro ao criar eleitor', { error: error.message, stack: error.stack });
      
      let errorMessage = 'Erro ao criar eleitor. Verifique se todos os campos obrigatÃ³rios estÃ£o preenchidos corretamente.';
      let statusCode = 500;

      if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
        errorMessage = error.errors.map((e: any) => e.message).join(', ');
        statusCode = 400;
        if (errorMessage.includes('cpf must be unique')) {
          errorMessage = 'Este CPF jÃ¡ estÃ¡ cadastrado em nossa base de eleitores.';
        }
      }

      return res.status(statusCode).json({ 
        success: false, 
        error: errorMessage
      });
    }
  }

  static async getHeatmap(req: Request, res: Response) {
    try {
      const eleitores = await Eleitor.findAll({
        attributes: ['coordenadas', 'sentimento', 'interessePrincipal'],
        where: {
          coordenadas: { [Op.ne]: null }
        }
      });

      const heatmapData = eleitores
        .map(e => {
          const coords = (e as any).coordenadas;
          if (!coords || typeof coords !== 'object') return null;

          const lat = Number(coords.lat);
          const lng = Number(coords.lng);

          if (isNaN(lat) || isNaN(lng)) return null;

          return {
            lat,
            lng,
            intensity: e.sentimento === 'Apoiador' ? 1 : (e.sentimento === 'Opositor' ? 0.3 : 0.6),
            info: {
              sentimento: e.sentimento,
              interesse: e.interessePrincipal
            }
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);

      return res.status(200).json({ success: true, data: heatmapData });
    } catch (error: any) {
      logger.error('Erro ao buscar dados do mapa de calor', { 
        error: error.message, 
        stack: error.stack 
      });
      return res.status(500).json({ 
        success: false, 
        error: 'Erro ao processar dados de geolocalização',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  static async getHeatmapByBairro(req: Request, res: Response) {
    try {
      const eleitores = await Eleitor.findAll({
        attributes: [
          'bairro',
          'cidade',
          'sentimento',
          'coordenadas'
        ],
        where: {
          bairro: { [Op.ne]: null },
          coordenadas: { [Op.ne]: null }
        }
      });

      const bairroStats: any = {};
      
      eleitores.forEach(e => {
        const coords = (e as any).coordenadas;
        if (!coords || typeof coords !== 'object') return;
        
        const lat = Number(coords.lat);
        const lng = Number(coords.lng);
        
        if (isNaN(lat) || isNaN(lng)) return;
        
        const key = `${e.bairro}-${e.cidade}`;
        if (!bairroStats[key]) {
          bairroStats[key] = {
            bairro: e.bairro,
            cidade: e.cidade,
            lat,
            lng,
            count: 0,
            intensity: 0
          };
        }
        bairroStats[key].count += 1;
        bairroStats[key].intensity += e.sentimento === 'Apoiador' ? 1 : e.sentimento === 'Indeciso' ? 0.5 : 0.2;
      });

      const heatmapData = Object.values(bairroStats);

      return res.status(200).json({ success: true, data: heatmapData });
    } catch (error: any) {
      logger.error('Erro ao buscar heatmap por bairro', { 
        error: error.message, 
        stack: error.stack 
      });
      return res.status(500).json({ 
        success: false, 
        error: 'Erro ao processar agregação por bairro',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  static async suggestSentiment(req: Request, res: Response) {
    try {
      const { observacoes } = req.body;
      if (!observacoes) {
        return res.status(400).json({ success: false, error: 'ObservaÃ§Ãµes nÃ£o fornecidas' });
      }

      const sentimento = await IAService.analisarSentimento(observacoes);
      return res.status(200).json({ success: true, sentimento });
    } catch (error: any) {
      logger.error('Erro ao sugerir sentimento', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro na anÃ¡lise de IA' });
    }
  }
  static async getSentimentSummary(req: Request, res: Response) {
    try {
      const eleitores = await Eleitor.findAll({
        attributes: ['sentimento', 'interessePrincipal']
      });

      const total = eleitores.length;
      const apoiadores = eleitores.filter(e => e.sentimento === 'Apoiador').length;
      const indecisos = eleitores.filter(e => e.sentimento === 'Indeciso').length;
      const opositores = eleitores.filter(e => e.sentimento === 'Opositor').length;

      const sentimentScore = total > 0 ? Math.round((apoiadores / total) * 100) : 0;
      
      const interesses: any = {};
      eleitores.forEach(e => {
        if (e.interessePrincipal) {
          interesses[e.interessePrincipal] = (interesses[e.interessePrincipal] || 0) + 1;
        }
      });

      const topInteresse = Object.entries(interesses)
        .sort((a: any, b: any) => b[1] - a[1])[0]?.[0] || 'Geral';

      return res.status(200).json({ 
        success: true, 
        data: {
          sentimentScore,
          topInteresse,
          counts: { apoiadores, indecisos, opositores }
        }
      });
    } catch (error: any) {
      logger.error('Erro ao gerar resumo de sentimento', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao processar inteligÃªncia' });
    }
  }

  static  async generateReport(req: Request, res: Response) {
    try {
      const eleitores = await Eleitor.findAll({
        attributes: ['sentimento', 'interessePrincipal', 'bairro', 'cidade']
      });

      const total = eleitores.length;
      const apoiadores = eleitores.filter(e => e.sentimento === 'Apoiador').length;
      const indecisos = eleitores.filter(e => e.sentimento === 'Indeciso').length;
      const opositores = eleitores.filter(e => e.sentimento === 'Opositor').length;

      const bairros: any = {};
      eleitores.forEach(e => {
        if (e.bairro) {
          bairros[e.bairro] = (bairros[e.bairro] || 0) + 1;
        }
      });

      const data = {
        total,
        counts: { apoiadores, indecisos, opositores },
        bairros: Object.entries(bairros).sort((a: any, b: any) => b[1] - a[1]).slice(0, 5),
        interesses: eleitores.map(e => e.interessePrincipal).filter(Boolean)
      };

      const prompt = `Gere um relatÃ³rio analÃ­tico premium para um candidato polÃ­tico com base nos seguintes dados da base de eleitores:
      ${JSON.stringify(data)}
      
      O relatÃ³rio deve ter:
      1. AnÃ¡lise Geral do CenÃ¡rio (tom profissional e estratÃ©gico)
      2. Pontos Fortes (onde hÃ¡ mais apoiadores)
      3. Zonas de AtenÃ§Ã£o (onde hÃ¡ mais indecisos ou opositores)
      4. RecomendaÃ§Ã£o EstratÃ©gica (prÃ³ximos passos para a campanha)
      
      Retorne em formato Markdown rico, usando emojis e negritos para destacar pontos chave.`;

      const relatorio = await IAService.askIA(prompt);

      return res.status(200).json({ success: true, data: relatorio });
    } catch (error: any) {
      logger.error('Erro ao gerar relatÃ³rio IA', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao gerar relatÃ³rio com inteligÃªncia artificial' });
    }
  }

  static async estatisticas(req: Request, res: Response) {
    try {
      // OtimizaÃ§Ã£o: Busca contagens agrupadas por sentimento em uma Ãºnica query
      const sentimentoCounts = await Eleitor.findAll({
        attributes: [
          'sentimento',
          [sequelize.fn('COUNT', sequelize.col('id')), 'total']
        ],
        group: ['sentimento'],
        raw: true
      }) as any[];

      const sentimentos: any = {
        'Positivo': 0,
        'Neutro': 0,
        'Negativo': 0
      };

      let totalGeral = 0;
      sentimentoCounts.forEach(item => {
        const count = parseInt(item.total);
        totalGeral += count;
        if (item.sentimento === 'Apoiador') sentimentos['Positivo'] = count;
        else if (item.sentimento === 'Indeciso') sentimentos['Neutro'] = count;
        else if (item.sentimento === 'Opositor') sentimentos['Negativo'] = count;
      });

      const porBairro = await Eleitor.findAll({
        attributes: [
          'bairro',
          [sequelize.fn('COUNT', sequelize.col('id')), 'total']
        ],
        where: {
          bairro: { [Op.ne]: null }
        },
        group: ['bairro'],
        order: [[sequelize.literal('total'), 'DESC']],
        limit: 10,
        raw: true
      });

      return res.status(200).json({
        success: true,
        data: {
          total: totalGeral,
          sentimentos,
          topBairros: porBairro
        }
      });
    } catch (error: any) {
      logger.error('Erro ao buscar estatÃ­sticas de eleitores', { error: error.message, stack: error.stack });
      return res.status(500).json({ success: false, error: 'Erro ao buscar estatÃ­sticas' });
    }
  }
  static async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { 
        nome, cpf, whatsapp, interessePrincipal, sentimento, 
        regiaoId, apoiadorId, tituloEleitor, zona, secao,
        endereco, bairro, cidade, estado, cep, observacoes 
      } = req.body;
      
      const usuarioId = (req as any).usuario?.id;
      
      if (!usuarioId) {
        return res.status(401).json({ 
          success: false, 
          error: 'SessÃ£o expirada ou usuÃ¡rio nÃ£o autenticado.' 
        });
      }

      const eleitor = await Eleitor.findByPk(id);
      if (!eleitor) {
        return res.status(404).json({ success: false, error: 'Eleitor nÃ£o encontrado.' });
      }

      // 1. ValidaÃ§Ã£o de CPF Duplicado (exceto para o prÃ³prio registro)
      if (cpf && cpf !== eleitor.cpf) {
        const existente = await Eleitor.findOne({ where: { cpf } });
        if (existente) {
          return res.status(400).json({ 
            success: false, 
            error: 'Este CPF jÃ¡ estÃ¡ cadastrado em outro eleitor.' 
          });
        }
      }

      // 2. GeocodificaÃ§Ã£o AutomÃ¡tica (se o endereÃ§o mudar)
      let coordenadas = eleitor.coordenadas;
      if (endereco !== eleitor.endereco || cidade !== eleitor.cidade || estado !== eleitor.estado) {
        try {
          if (endereco && cidade && estado) {
            const novasCoordenadas = await GeocodingService.geocode(endereco, bairro || '', cidade, estado);
            if (novasCoordenadas) coordenadas = novasCoordenadas;
          }
        } catch (geoError) {
          logger.warn('Falha na geocodificaÃ§Ã£o ao atualizar eleitor', { error: geoError.message });
        }
      }

      // 3. IA de Sentimento (se as observaÃ§Ãµes mudarem e o sentimento for 'Indeciso' ou manual nÃ£o fornecido)
      let sentimentoIA = sentimento || eleitor.sentimento;
      if (observacoes !== eleitor.observacoes && (!sentimento || sentimento === 'Indeciso')) {
        try {
          if (observacoes) {
            sentimentoIA = await IAService.analisarSentimento(observacoes);
          }
        } catch (iaError) {
          logger.warn('Falha na anÃ¡lise de sentimento IA ao atualizar eleitor', { error: iaError.message });
        }
      }

      const oldData = eleitor.toJSON();

      await eleitor.update({
        nome,
        cpf,
        whatsapp,
        interessePrincipal,
        sentimento: sentimentoIA,
        coordenadas,
        regiaoId,
        apoiadorId,
        tituloEleitor,
        zona,
        secao,
        endereco,
        bairro,
        cidade,
        estado,
        cep,
        observacoes
      });

      // Audit Log
      await AuditLog.create({
        action: 'UPDATE',
        table: 'eleitores',
        recordId: eleitor.id,
        oldData,
        newData: eleitor.toJSON(),
        usuarioId
      });

      return res.status(200).json({ success: true, data: eleitor });
    } catch (error: any) {
      logger.error('Erro ao atualizar eleitor', { error: error.message, stack: error.stack });
      
      let errorMessage = 'Erro ao atualizar eleitor. Verifique os dados fornecidos.';
      let statusCode = 500;

      if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
        errorMessage = error.errors.map((e: any) => e.message).join(', ');
        statusCode = 400;
      }

      return res.status(statusCode).json({ 
        success: false, 
        error: errorMessage
      });
    }
  }
}
