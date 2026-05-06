import { Request, Response } from 'express';
import { Eleitor, Regiao, AuditLog, Apoiador, Op, sequelize } from '../models';
import { logger } from '../utils/logger';
import { GeocodingService } from '../services/geocodingService';
import { IAService } from '../services/iaService';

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
          error: 'Sessão expirada ou usuário não autenticado.' 
        });
      }

      // 1. Validação de CPF Duplicado
      if (cpf) {
        const existente = await Eleitor.findOne({ where: { cpf } });
        if (existente) {
          return res.status(400).json({ 
            success: false, 
            error: 'Este CPF já está cadastrado em nossa base de eleitores.' 
          });
        }
      }

      // 2. Geocodificação Automática
      let coordenadas = null;
      try {
        if (endereco && cidade && estado) {
          coordenadas = await GeocodingService.geocode(endereco, bairro || '', cidade, estado);
        }
      } catch (geoError) {
        logger.warn('Falha na geocodificação ao criar eleitor', { error: geoError.message });
      }

      // 3. IA de Sentimento
      let sentimentoIA = sentimento || 'Indeciso';
      try {
        if (observacoes && (!sentimento || sentimento === 'Indeciso')) {
          sentimentoIA = await IAService.analisarSentimento(observacoes);
        }
      } catch (iaError) {
        logger.warn('Falha na análise de sentimento IA ao criar eleitor', { error: iaError.message });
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
      
      let errorMessage = 'Erro ao criar eleitor. Verifique se todos os campos obrigatórios estão preenchidos corretamente.';
      let statusCode = 500;

      if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
        errorMessage = error.errors.map((e: any) => e.message).join(', ');
        statusCode = 400;
        if (errorMessage.includes('cpf must be unique')) {
          errorMessage = 'Este CPF já está cadastrado em nossa base de eleitores.';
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

      // Transform for heatmap visualization
      const heatmapData = eleitores
        .filter(e => {
          if (!e.coordenadas || typeof e.coordenadas !== 'object') return false;
          const lat = Number(e.coordenadas.lat);
          const lng = Number(e.coordenadas.lng);
          return !isNaN(lat) && !isNaN(lng);
        })
        .map(e => ({
          lat: Number(e.coordenadas.lat),
          lng: Number(e.coordenadas.lng),
          intensity: e.sentimento === 'Apoiador' ? 1 : (e.sentimento === 'Opositor' ? 0.3 : 0.6),
          info: {
            sentimento: e.sentimento,
            interesse: e.interessePrincipal
          }
        }));

      return res.status(200).json({ success: true, data: heatmapData });
    } catch (error: any) {
      logger.error('Erro ao buscar dados do mapa de calor', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao processar dados de geolocalização' });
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

      // Agregação por bairro
      const bairroStats: any = {};
      
      eleitores.forEach(e => {
        if (!e.coordenadas || typeof e.coordenadas !== 'object') return;
        
        const lat = Number(e.coordenadas.lat);
        const lng = Number(e.coordenadas.lng);
        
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
        // Peso baseado no sentimento: Apoiador vale mais para o calor
        bairroStats[key].intensity += e.sentimento === 'Apoiador' ? 1 : e.sentimento === 'Indeciso' ? 0.5 : 0.2;
      });

      const heatmapData = Object.values(bairroStats);

      return res.status(200).json({ success: true, data: heatmapData });
    } catch (error: any) {
      logger.error('Erro ao buscar heatmap por bairro', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao processar agregação por bairro' });
    }
  }

  static async suggestSentiment(req: Request, res: Response) {
    try {
      const { observacoes } = req.body;
      if (!observacoes) {
        return res.status(400).json({ success: false, error: 'Observações não fornecidas' });
      }

      const sentimento = await IAService.analisarSentimento(observacoes);
      return res.status(200).json({ success: true, sentimento });
    } catch (error: any) {
      logger.error('Erro ao sugerir sentimento', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro na análise de IA' });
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
      return res.status(500).json({ success: false, error: 'Erro ao processar inteligência' });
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

      const prompt = `Gere um relatório analítico premium para um candidato político com base nos seguintes dados da base de eleitores:
      ${JSON.stringify(data)}
      
      O relatório deve ter:
      1. Análise Geral do Cenário (tom profissional e estratégico)
      2. Pontos Fortes (onde há mais apoiadores)
      3. Zonas de Atenção (onde há mais indecisos ou opositores)
      4. Recomendação Estratégica (próximos passos para a campanha)
      
      Retorne em formato Markdown rico, usando emojis e negritos para destacar pontos chave.`;

      const relatorio = await IAService.askIA(prompt);

      return res.status(200).json({ success: true, data: relatorio });
    } catch (error: any) {
      logger.error('Erro ao gerar relatório IA', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao gerar relatório com inteligência artificial' });
    }
  }

  static async estatisticas(req: Request, res: Response) {
    try {
      // Otimização: Busca contagens agrupadas por sentimento em uma única query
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
      logger.error('Erro ao buscar estatísticas de eleitores', { error: error.message, stack: error.stack });
      return res.status(500).json({ success: false, error: 'Erro ao buscar estatísticas' });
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
          error: 'Sessão expirada ou usuário não autenticado.' 
        });
      }

      const eleitor = await Eleitor.findByPk(id);
      if (!eleitor) {
        return res.status(404).json({ success: false, error: 'Eleitor não encontrado.' });
      }

      // 1. Validação de CPF Duplicado (exceto para o próprio registro)
      if (cpf && cpf !== eleitor.cpf) {
        const existente = await Eleitor.findOne({ where: { cpf } });
        if (existente) {
          return res.status(400).json({ 
            success: false, 
            error: 'Este CPF já está cadastrado em outro eleitor.' 
          });
        }
      }

      // 2. Geocodificação Automática (se o endereço mudar)
      let coordenadas = eleitor.coordenadas;
      if (endereco !== eleitor.endereco || cidade !== eleitor.cidade || estado !== eleitor.estado) {
        try {
          if (endereco && cidade && estado) {
            const novasCoordenadas = await GeocodingService.geocode(endereco, bairro || '', cidade, estado);
            if (novasCoordenadas) coordenadas = novasCoordenadas;
          }
        } catch (geoError) {
          logger.warn('Falha na geocodificação ao atualizar eleitor', { error: geoError.message });
        }
      }

      // 3. IA de Sentimento (se as observações mudarem e o sentimento for 'Indeciso' ou manual não fornecido)
      let sentimentoIA = sentimento || eleitor.sentimento;
      if (observacoes !== eleitor.observacoes && (!sentimento || sentimento === 'Indeciso')) {
        try {
          if (observacoes) {
            sentimentoIA = await IAService.analisarSentimento(observacoes);
          }
        } catch (iaError) {
          logger.warn('Falha na análise de sentimento IA ao atualizar eleitor', { error: iaError.message });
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
