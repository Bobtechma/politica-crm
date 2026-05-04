import { Request, Response } from 'express';
import { SearchService } from '../services/searchService';
import { IAService } from '../services/iaService';
import { logger } from '../utils/logger';

export class IntelligenceController {
  /**
   * Busca candidatos e pondera sucesso baseado em notícias e menções
   */
  static async getCandidatosOposicao(req: Request, res: Response) {
    try {
      const { localidade, cargo } = req.query;
      
      const query = `principais candidatos a ${cargo || 'Presidente'} Brasil eleições 2026 notícias pesquisas menções redes sociais`;
      
      const results = await SearchService.buscar(query, 'advanced');
      
      if (!results || results.length === 0) {
        return res.json({ success: true, data: [] });
      }

      const prompt = `Com base nestes resultados de busca recentes sobre o cenário eleitoral: ${JSON.stringify(results)}, 
      identifique os 5 principais nomes citados para o cargo de ${cargo || 'Presidente'} em ${localidade || 'Brasil'}.
      
      Para cada candidato, você deve calcular:
      1. Popularidade (0-100) baseada em citações.
      2. Tendência (up, down, stable).
      3. Sentimento médio das notícias (0.0 a 1.0).
      4. Probabilidade de Sucesso (%) baseada em alianças e força partidária.
      5. Menções (Notícias/Mídia): Porcentagem de participação no total de menções do grupo.
      6. Presença Digital: Impacto estimado em redes sociais e internet (0-100).
      
      Retorne APENAS um array JSON: 
      [{"id": "uuid", "name": "Nome", "party": "Sigla", "popularity": number, "trend": "up|down|stable", "sentiment": number, "successProbability": number, "mencoes": number, "digitalImpact": number}]`;

      const candidates = await IAService.gerarPropostas(prompt);

      return res.json({
        success: true,
        data: candidates
      });
    } catch (error: any) {
      logger.error('Erro ao buscar candidatos reais', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao buscar candidatos reais' });
    }
  }

  /**
   * Busca inteligência regional hierárquica por estado para as eleições 2026.
   * Usa buscas paralelas e específicas por cargo para maximizar a cobertura de candidatos.
   */
  static async getIntelligenceRegional(req: Request, res: Response) {
    try {
      const { estado } = req.query;
      
      if (!estado) {
        return res.status(400).json({ success: false, error: 'Estado é obrigatório' });
      }

      // Buscas paralelas e específicas por cargo para melhor cobertura
      const [resultsGov, resultsSen, resultsDeputados] = await Promise.allSettled([
        SearchService.buscar(`candidatos governador ${estado} eleições 2026 pré-campanha pesquisa eleitoral`, 'advanced'),
        SearchService.buscar(`candidatos senado ${estado} eleições 2026 reeleição disputa`, 'basic'),
        SearchService.buscar(`deputados federais estaduais ${estado} eleições 2026 candidatos`, 'basic'),
      ]);

      // Consolida os resultados das buscas, ignorando falhas individuais
      const allResults = [
        ...(resultsGov.status === 'fulfilled' ? resultsGov.value : []),
        ...(resultsSen.status === 'fulfilled' ? resultsSen.value : []),
        ...(resultsDeputados.status === 'fulfilled' ? resultsDeputados.value : []),
      ];

      const prompt = `Você é um analista político especializado em eleições brasileiras de 2026.
      
      Analise o cenário político do estado "${estado}" com base nos dados de busca abaixo E no seu conhecimento próprio sobre o cenário político atual do estado.
      
      DADOS DE BUSCA RECENTES:
      ${JSON.stringify(allResults)}
      
      INSTRUÇÕES IMPORTANTES:
      - USE PRIORITARIAMENTE os dados de busca fornecidos acima.
      - COMPLEMENTE com seu conhecimento próprio sobre candidatos relevantes do estado que podem não ter aparecido nos resultados.
      - Inclua TODOS os pré-candidatos relevantes, especialmente figuras proeminentes como prefeitos de capitais, ex-governadores, líderes partidários e parlamentares com grande base eleitoral.
      - Para governadores: inclua de 3 a 6 nomes cotados. Priorize quem já declarou candidatura ou tem especulação política forte.
      - Para senadores: inclua quem disputa reeleição e novos candidatos.
      - Para deputados: inclua os mais votados nas eleições anteriores e pré-candidatos com visibilidade.
      - successProbability: porcentagem de 0-100 indicando viabilidade eleitoral estimada.
      - mencoes: porcentagem de 0-100 indicando share de menções no estado (deve somar próximo de 100 para o grupo).
      
      Retorne APENAS um JSON válido com esta estrutura exata:
      {
        "estado": "${estado}",
        "analiseCenario": "Breve resumo objetivo do cenário político do estado para 2026 (2-3 frases)",
        "hierarquia": {
          "presidente": [{"name": "Nome Completo", "party": "Sigla", "successProbability": number, "mencoes": number, "notes": "Breve nota estratégica"}],
          "governadores": [{"name": "Nome Completo", "party": "Sigla", "successProbability": number, "mencoes": number, "notes": "Breve nota estratégica"}],
          "senadores": [{"name": "Nome Completo", "party": "Sigla", "successProbability": number, "mencoes": number, "notes": "Breve nota estratégica"}],
          "deputadosFederais": [{"name": "Nome Completo", "party": "Sigla", "successProbability": number, "mencoes": number}],
          "deputadosEstaduais": [{"name": "Nome Completo", "party": "Sigla", "successProbability": number, "mencoes": number}]
        }
      }`;

      const rawData = await IAService.askIA(prompt, 0.2);
      const data = IAService.limparEParsearJSON(rawData);
      
      // Garante estrutura mínima para evitar crash no frontend
      const defaultHierarquia = {
        presidente: [],
        governadores: [],
        senadores: [],
        deputadosFederais: [],
        deputadosEstaduais: []
      };

      const finalData = {
        estado: estado,
        analiseCenario: data?.analiseCenario || 'Análise indisponível no momento.',
        hierarquia: {
          ...defaultHierarquia,
          ...(data?.hierarquia || {})
        }
      };

      // Garante que cada campo da hierarquia seja de fato um array sem elementos nulos
      Object.keys(finalData.hierarquia).forEach(key => {
        const val = (finalData.hierarquia as any)[key];
        if (!Array.isArray(val)) {
          (finalData.hierarquia as any)[key] = [];
        } else {
          // Filtra elementos nulos ou não-objetos que quebraria o frontend
          (finalData.hierarquia as any)[key] = val.filter(
            (item: any) => item !== null && item !== undefined && typeof item === 'object'
          );
        }
      });

      return res.json({
        success: true,
        data: finalData
      });
    } catch (error: any) {
      logger.error('Erro ao buscar inteligência regional', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao buscar inteligência regional' });
    }
  }

  /**
   * Busca temas em alta para a região
   */
  static async getTemasEmAlta(req: Request, res: Response) {
    try {
      const { localidade } = req.query;
      const query = `principais problemas e temas discutidos em ${localidade || 'Brasil'} eleições 2024 notícias`;
      
      const results = await SearchService.buscar(query, 'basic');
      
      const prompt = `Com base nestes resultados: ${JSON.stringify(results)}, extraia os 6 temas/problemas mais citados em ${localidade}.
      Retorne APENAS um array de strings: ["Tema 1", "Tema 2", ...]`;

      const temas = await IAService.gerarPropostas(prompt);

      return res.json({
        success: true,
        data: temas
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: 'Erro ao buscar temas' });
    }
  }
}
