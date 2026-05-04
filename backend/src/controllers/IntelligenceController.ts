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
   * Busca inteligência regional hierárquica por estado para as eleições 2026
   */
  static async getIntelligenceRegional(req: Request, res: Response) {
    try {
      const { estado } = req.query;
      
      if (!estado) {
        return res.status(400).json({ success: false, error: 'Estado é obrigatório' });
      }

      const query = `pré-candidatos governo senado deputados federais e estaduais em ${estado} para as eleições 2026 notícias`;
      
      const results = await SearchService.buscar(query, 'advanced');
      
      const prompt = `Analise o cenário político de ${estado} para 2026 com base nestes dados: ${JSON.stringify(results)}.
      Organize a hierarquia de pré-candidatos.
      
      Retorne um JSON com:
      {
        "estado": "${estado}",
        "analiseCenario": "Breve resumo do cenário",
        "hierarquia": {
          "presidente": [{"name": "Nome", "party": "Sigla", "successProbability": number, "mencoes": number, "notes": "Breve nota"}],
          "governadores": [{"name": "Nome", "party": "Sigla", "successProbability": number, "mencoes": number, "notes": "Breve nota"}],
          "senadores": [{"name": "Nome", "party": "Sigla", "successProbability": number, "mencoes": number, "notes": "Breve nota"}],
          "deputadosFederais": [{"name": "Nome", "party": "Sigla", "successProbability": number, "mencoes": number}],
          "deputadosEstaduais": [{"name": "Nome", "party": "Sigla", "successProbability": number, "mencoes": number}]
        }
      }`;

      const rawData = await IAService.askIA(prompt, 0.3);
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
