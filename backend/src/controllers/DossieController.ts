import { Request, Response } from 'express';
import { DossiePolitico } from '../models';
import { logger } from '../utils/logger';
import { IAService } from '../services/iaService';
import { SearchService } from '../services/searchService';

export class DossieController {
  
  // 1. Fetch Patrimony / TSE Data (Placeholder logic for external API)
  static async buscarPatrimonio(req: Request, res: Response) {
    try {
      const { nome } = req.query;
      
      if (!nome || typeof nome !== 'string') {
        return res.status(400).json({ success: false, error: 'Nome do político é obrigatório' });
      }

      // Check if already exists in DB
      let dossie = await DossiePolitico.findOne({ where: { nomePolitico: nome } });
      
      if (!dossie) {
        dossie = await DossiePolitico.create({
          nomePolitico: nome,
          cpf: null,
          noticiasPositivas: [],
          noticiasNegativas: [],
          bensDeclarados: [],
          processos: [],
          resumoIA: null
        });
      }

      // ─── LÓGICA DE CACHE / ESTABILIDADE ───
      const forceRefresh = req.query.refresh === 'true';
      const cacheTime = 24 * 60 * 60 * 1000; // 24 horas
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
            bensEncontrados = await SearchService.extrairPatrimonioDeBusca(nome, results, answer);
          }

          // FALLBACK: Se a extração estruturada falhar mas houver um "answer" (resumo da busca), 
          // tenta usar o answer para criar um registro informativo.
          if ((!bensEncontrados || bensEncontrados.length === 0) && answer && answer.length > 20) {
            console.log('Usando answer do Tavily como fallback para patrimônio.');
            bensEncontrados = [{
              tipo: "Resumo de Bens (Informativo)",
              valor: 0,
              descricao: answer.length > 500 ? answer.substring(0, 500) + '...' : answer
            }];
          }

          // Salva apenas se houver novos dados ou se foi um refresh forçado
          dossie.bensDeclarados = bensEncontrados;
          await dossie.save();
        } catch (e: any) {
          console.warn('Busca de patrimônio falhou:', e.message);
        }
      } else {
        console.log(`Usando dados de patrimônio em cache para ${nome} (Atualizado em: ${dossie.updatedAt})`);
      }

      // Lógica de mensagem robusta e informativa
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
          updatedAt: dossie.updatedAt
        },
        message
      });

    } catch (error: any) {
      logger.error('Erro ao buscar patrimônio', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao buscar patrimônio' });
    }
  }

  // 2. Fetch News (Google Custom Search API)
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

      // ─── BUSCA REAL VIA SEARCH SERVICE (TAVILY) ───
      try {
        const query = `${nome} notícias político processos investigações Brasil site:.br`;
        const rawResults = await SearchService.buscar(query, 'advanced');
        
        if (rawResults.length > 0) {
          // Traduzir e formatar via IA para garantir Português-BR e análise de sentimento correta
          const processed = await IAService.traduzirEProcessarNoticias(
            rawResults.map((r: any) => ({ title: r.title, snippet: r.content }))
          );

          // Reatribuir os links originais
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

  // 3. Summarize with IA (Mistral/Gemini)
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

      // Preparar dados para a IA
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

      dossie.resumoIA = resumoIA;
      await dossie.save();

      return res.status(200).json({
        success: true,
        data: dossie.resumoIA,
        message: 'Resumo gerado com sucesso via Inteligência Artificial'
      });
    } catch (error: any) {
      logger.error('Erro ao sintetizar dossiê', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao gerar síntese com IA: ' + error.message });
    }
  }
}
