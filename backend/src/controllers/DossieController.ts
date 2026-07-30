import { Request, Response } from 'express';
import { DossiePolitico } from '../models/index.js';
import { logger } from '../utils/logger.js';
import { IAService } from '../services/iaService.js';
import { SearchService } from '../services/searchService.js';

export class DossieController {
  static async buscarPatrimonio(req: Request, res: Response) {
    try {
      const { nome } = req.query;

      if (!nome || typeof nome !== 'string') {
        return res.status(400).json({ success: false, error: 'Nome do político é obrigatório' });
      }

      let dossie = await DossiePolitico.findOne({ where: { nomePolitico: nome } });

      if (!dossie) {
        dossie = await DossiePolitico.create({
          nomePolitico: nome,
          cpf: null,
          noticiasPositivas: [],
          noticiasNegativas: [],
          bensDeclarados: [],
          processos: [],
          resumoIA: null,
          versao: 1,
          confidence_score: null,
          fontes: [],
          gerado_em: null,
          prompt_utilizado: null
        });
      }

      const forceRefresh = req.query.refresh === 'true';
      const cacheTime = 24 * 60 * 60 * 1000;
      const isRecent = dossie.updatedAt && (new Date().getTime() - new Date(dossie.updatedAt).getTime() < cacheTime);

      let bensEncontrados = dossie.bensDeclarados || [];

      if (bensEncontrados.length === 0 || forceRefresh || !isRecent) {
        try {
          console.log(`Buscando patrimônio para ${nome} via SearchService (Refresh: ${forceRefresh})...`);
          const { results, answer } = await SearchService.buscarPatrimonioTSE(
            nome,
            (req.query.cargo as string) || 'político',
            (req.query.localidade as string) || 'Brasil'
          );

          console.log(`Busca retornou ${results.length} resultados.`);

          if (results.length > 0) {
            bensEncontrados = await IAService.extrairPatrimonioDeBusca(nome, results, answer);
          }

          if ((!bensEncontrados || bensEncontrados.length === 0) && answer && answer.length > 20) {
            console.log('Usando answer do Tavily como fallback para patrimônio.');
            bensEncontrados = [{
              tipo: "Resumo de Bens (Informativo)",
              valor: 0,
              descricao: answer.length > 500 ? answer.substring(0, 500) + '...' : answer
            }];
          }

          const fontes = results.map((r: any) => ({
            url: r.url,
            titulo: r.title,
            score: r.score || null,
            credibilityScore: r.credibilityScore || null
          }));

          const validFontes = fontes.filter((f: any) => f.credibilityScore && f.credibilityScore >= 0.6);
          const avgCredibility = validFontes.length > 0
            ? validFontes.reduce((sum: number, f: any) => sum + f.credibilityScore, 0) / validFontes.length
            : null;

          dossie.bensDeclarados = bensEncontrados;
          dossie.fontes = fontes;
          dossie.confidence_score = avgCredibility;
          dossie.gerado_em = new Date();
          await dossie.save();
        } catch (e: any) {
          console.warn('Busca de patrimônio falhou:', e.message);
        }
      } else {
        console.log(`Usando dados de patrimônio em cache para ${nome} (Atualizado em: ${dossie.updatedAt})`);
      }

      let message = 'Nenhum patrimônio localizado nas fontes públicas (TSE/DivulgaCand/Notícias).';

      if (bensEncontrados.length > 0) {
        const firstBem = bensEncontrados[0];
        if (firstBem.tipo === "Resumo de Bens (Informativo)") {
          message = 'Dados detalhados não localizados, mas um resumo foi extraído das fontes públicas.';
        } else if (firstBem.tipo === "Nenhum bem declarado") {
          message = 'Candidato consta no TSE com declaração de "Nenhum bem declarado".';
        } else {
          message = 'Patrimônio extraído com sucesso (Fontes: TSE / Portais de Transparência).';
        }
      }

      return res.status(200).json({
        success: true,
        data: {
          bens: dossie.bensDeclarados,
          updatedAt: dossie.updatedAt,
          versao: dossie.versao,
          confidence_score: dossie.confidence_score,
          fontes: dossie.fontes,
          gerado_em: dossie.gerado_em
        },
        message
      });

    } catch (error: any) {
      logger.error('Erro ao buscar patrimônio', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao buscar patrimônio' });
    }
  }

  static async buscarNoticias(req: Request, res: Response) {
    try {
      const { nome } = req.query;

      if (!nome || typeof nome !== 'string') {
        return res.status(400).json({ success: false, error: 'Nome do político é obrigatório' });
      }

      const dossie = await DossiePolitico.findOne({ where: { nomePolitico: nome } });
      if (!dossie) {
         return res.status(404).json({ success: false, error: 'Dossiê não encontrado. Busque o patrimônio primeiro.' });
      }

      let mappedNews = [];

      try {
        const query = `${nome} notícias político processos investigações Brasil site:.br`;
        const rawResults = await SearchService.buscar(query, 'advanced');

        if (rawResults.length > 0) {
          const credibleResults = rawResults.filter((r: any) => (r.credibilityScore || 0) >= 0.5);
          const processed = await IAService.traduzirEProcessarNoticias(
            credibleResults.map((r: any) => ({ title: r.title, snippet: r.content }))
          );

          mappedNews = processed.map((item: any, idx: number) => ({
            ...item,
            link: rawResults[idx]?.url || '#'
          }));
        }
      } catch (e: any) {
        console.error('Busca de notícias falhou:', e.message);
        throw new Error('Falha ao recuperar notícias reais: ' + e.message);
      }

      dossie.noticiasPositivas = mappedNews.filter((n: any) => n.isPositive);
      dossie.noticiasNegativas = mappedNews.filter((n: any) => !n.isPositive);
      dossie.gerado_em = new Date();
      await dossie.save();

      return res.status(200).json({
        success: true,
        data: {
          positivas: dossie.noticiasPositivas,
          negativas: dossie.noticiasNegativas
        },
        message: 'Notícias reais recuperadas com sucesso via Pesquisa Inteligente'
      });
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || error.message;
      logger.error('Erro detalhado ao buscar notícias', {
        message: error.message,
        stack: error.stack,
        apiResponse: error.response?.data
      });

      return res.status(500).json({
        success: false,
        error: 'Erro ao buscar notícias: ' + errorMsg,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  static async sintetizarDossie(req: Request, res: Response) {
    try {
      const { id, nome } = req.body;

      let dossie;
      if (id) {
        dossie = await DossiePolitico.findByPk(id);
      } else if (nome) {
        dossie = await DossiePolitico.findOne({ where: { nomePolitico: nome } });
      }

      if (!dossie) return res.status(404).json({ success: false, error: 'Dossiê não encontrado.' });

      const dadosParaIA = {
        bens: dossie.bensDeclarados,
        noticias: [
          ...dossie.noticiasPositivas.map((n: any) => `(Positiva) ${n.title}: ${n.snippet}`),
          ...dossie.noticiasNegativas.map((n: any) => `(Ponto de Atenção) ${n.title}: ${n.snippet}`)
        ],
        cargo: req.body.cargo || 'Não informado',
        localidade: req.body.localidade || 'Brasil',
        partidoSituacao: req.body.partidoSituacao || 'Não informado'
      };

      const resumoIA = await IAService.gerarResumoDossie(dossie.nomePolitico, dadosParaIA);

      dossie.versao = dossie.versao + 1;
      dossie.resumoIA = resumoIA;
      dossie.gerado_em = new Date();
      dossie.prompt_utilizado = dadosParaIA.cargo + ' | ' + dadosParaIA.localidade + ' | ' + dadosParaIA.partidoSituacao;
      await dossie.save();

      return res.status(200).json({
        success: true,
        data: dossie.resumoIA,
        message: 'Resumo gerado com sucesso via Inteligência Artificial',
        versao: dossie.versao,
        gerado_em: dossie.gerado_em
      });
    } catch (error: any) {
      logger.error('Erro ao sintetizar dossiê', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao gerar síntese com IA: ' + error.message });
    }
  }

  static async listarVersoes(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const dossie = await DossiePolitico.findByPk(id);
      if (!dossie) {
        return res.status(404).json({ success: false, error: 'Dossiê não encontrado.' });
      }

      const historico = {
        id: dossie.id,
        nomePolitico: dossie.nomePolitico,
        versaoAtual: dossie.versao,
        geradoEm: dossie.gerado_em,
        confidenceScore: dossie.confidence_score,
        promptUtilizado: dossie.prompt_utilizado,
        totalFontes: Array.isArray(dossie.fontes) ? dossie.fontes.length : 0,
        fontes: dossie.fontes
      };

      return res.status(200).json({
        success: true,
        data: historico
      });
    } catch (error: any) {
      logger.error('Erro ao listar versões do dossiê', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao listar versões' });
    }
  }
}
