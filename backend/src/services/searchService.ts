import axios from 'axios';
import dotenv from 'dotenv';
import { IAService } from './iaService.js';

dotenv.config();

const TAVILY_API_KEY = process.env.TAVILY_API_KEY;

const CREDIBLE_DOMAINS: Record<string, number> = {
  'g1.globo.com': 0.95,
  'globo.com': 0.90,
  'folha.uol.com.br': 0.95,
  'uol.com.br': 0.90,
  'estadao.com.br': 0.95,
  'estadao.com': 0.90,
  'bbc.com': 0.95,
  'bbc.co.uk': 0.95,
  'reuters.com': 0.95,
  'apnews.com': 0.95,
  'agenciaalcoholica.nyc': 0.60,
  'agenciabrasil.ebc.com.br': 0.85,
  'agenciabrasil.gov.br': 0.85,
  'tse.jus.br': 0.95,
  'divulgacandcontas.tse.jus.br': 0.95,
  'ibge.gov.br': 0.95,
  'portaltransparencia.gov.br': 0.90,
  'camara.leg.br': 0.85,
  'senado.leg.br': 0.85,
  'gov.br': 0.80,
  'rj.gov.br': 0.75,
  'sp.gov.br': 0.75,
  'mg.gov.br': 0.75,
  'correiobraziliense.com.br': 0.85,
  'otempo.com.br': 0.75,
  'estadodeminas.com.br': 0.75,
  'jconline.ne10.uol.com.br': 0.75,
  'gazetadopovo.com.br': 0.80,
  'valor.globo.com': 0.85,
  'exame.com': 0.85,
  'infomoney.com.br': 0.80,
  'veja.abril.com.br': 0.85,
  'veja.com': 0.80,
  'epoca.globo.com': 0.80,
  'istoe.com.br': 0.80,
  'cartacapital.com.br': 0.75,
  'brasil247.com': 0.60,
  'jornaldocomercio.com.br': 0.70,
  'diariodocentrodomundo.com.br': 0.60,
  'republica.com': 0.70,
  'oglobo.globo.com': 0.85,
  'extra.globo.com': 0.80,
  'diarioonline.com.br': 0.65,
  'planalto.gov.br': 0.85,
  'fiec.org.br': 0.70,
  'cnnbrasil.com.br': 0.85,
  'cnn.com': 0.90,
  'foxnews.com': 0.75,
  'theguardian.com': 0.90,
  'washingtonpost.com': 0.90,
  'nytimes.com': 0.95,
  'latimes.com': 0.85,
  'elpais.com': 0.85,
  'elmundo.es': 0.85,
  'efe.com': 0.85,
  'dpa.com': 0.85,
  'afp.com': 0.90,
};

function getDomainCredibility(url: string): number {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, '');
    return CREDIBLE_DOMAINS[hostname] || 0.5;
  } catch {
    return 0.5;
  }
}

export function scoreResults(results: any[]): any[] {
  return results.map(result => ({
    ...result,
    credibilityScore: getDomainCredibility(result.url || '')
  }));
}

export function getTopCredibleResults(results: any[], minScore: number = 0.6): any[] {
  const scored = scoreResults(results);
  return scored
    .filter(r => r.credibilityScore >= minScore)
    .sort((a, b) => b.credibilityScore - a.credibilityScore);
}

export class SearchService {
  static async buscar(query: string, searchDepth: 'basic' | 'advanced' = 'advanced') {
    if (!TAVILY_API_KEY) {
      console.error('TAVILY_API_KEY não configurada');
      return [];
    }

    try {
      const response = await axios.post('https://api.tavily.com/search', {
        api_key: TAVILY_API_KEY,
        query,
        search_depth: searchDepth,
        include_answer: true,
        max_results: 10,
        topic: 'general'
      });

      const results = response.data.results || [];
      return scoreResults(results);
    } catch (error: any) {
      console.error('Erro na busca Tavily:', error.message);
      return [];
    }
  }

  static async buscarDadosCidade(cidade: string, estado: string) {
    const query = `estatísticas socioeconômicas IBGE, PIB per capita, saneamento básico e saúde de ${cidade} - ${estado}`;
    return await this.buscar(query, 'advanced');
  }

  static async extrairPatrimonioDeBusca(nome: string, resultados: any[], answer?: string) {
    let context = resultados.map((r, i) => `[Fonte ${i+1}]: ${r.title}\nURL: ${r.url}\nConteúdo: ${r.content || r.snippet}`).join('\n\n');
    
    if (answer) {
      context = `[Resumo Inteligente]: ${answer}\n\n${context}`;
    }

    const prompt = `Você é um analista sênior de transparência pública especializado em dados do TSE (Tribunal Superior Eleitoral) e DivulgaCandContas.
    Sua missão é extrair com precisão a declaração de bens do político "${nome}" a partir dos dados de busca abaixo:
    
    ${context.substring(0, 16000)}
    
    TAREFA:
    Extraia a lista detalhada de bens declarados e o valor total oficial informado na fonte.
    
    SISTEMA DE ANOS E ESTABILIDADE:
    1. Busque dados de 2026, 2024 ou o ano mais recente.
    2. Identifique claramente de qual ano é a declaração. PRIORIZE o ano mais recente.
    3. Se encontrar dados de anos diferentes, NÃO misture valores. Escolha o bloco de dados mais recente e completo.
    
    REGRAS DE EXTRAÇÃO PARA EVITAR DUPLICIDADE E FLUTUAÇÃO:
    1. Se houver uma lista detalhada, extraia todos os itens. 
    2. Identifique se a fonte menciona um "Total" ou "Soma dos Bens". 
    3. NÃO inclua o valor total dentro do array de itens individuais para evitar contagem dupla.
    4. O campo "tipo" deve ser curto (ex: "Casa", "Veículo", "Ações").
    5. O campo "descricao" DEVE conter o ano da declaração (ex: "Casa em SP - Ano: 2024").
    
    REGRAS DE FORMATO:
    Retorne EXCLUSIVAMENTE um objeto JSON com esta estrutura:
    {
      "ano_referencia": 2024,
      "total_declarado_oficial": 1500000.50,
      "bens": [
        {"tipo": "Tipo do Bem", "valor": 0.0, "descricao": "Descrição detalhada", "ano": 2024}
      ]
    }
    
    Observação: Se o "total_declarado_oficial" não estiver explícito no texto, calcule a soma dos "bens" e coloque no campo.
    Se não houver dados, retorne {"ano_referencia": null, "total_declarado_oficial": 0, "bens": []}.`;

    try {
      const text = await IAService.askIA(prompt, 0.1);
      const parsed = JSON.parse(text);
      
      if (!parsed) {
        console.log('IA não retornou um JSON válido.');
        return [];
      }

      if (Array.isArray(parsed)) {
        console.log('IA retornou formato de array legacy. Adaptando...');
        return parsed;
      }

      const bens = Array.isArray(parsed.bens) ? parsed.bens : [];
      
      const totalOficial = parseFloat(String(parsed.total_declarado_oficial || 0));
      if (totalOficial > 0) {
        const hasTotal = bens.some((b: any) => 
          b.tipo.toLowerCase().includes('total') || 
          (b.descricao && b.descricao.toLowerCase().includes('total'))
        );
        if (!hasTotal) {
          bens.push({
            tipo: "Patrimônio Total Oficial",
            valor: totalOficial,
            descricao: `Valor total declarado em ${parsed.ano_referencia || 'ano não identificado'}.`,
            ano: parsed.ano_referencia
          });
        }
      }
      
      return bens;
    } catch (error) {
      console.error('Erro na extração de patrimônio via IA:', error);
      return [];
    }
  }

  static async buscarPatrimonioTSE(nomePolitico: string, cargo: string, localidade: string) {
    const queries = [
      `site:divulgacandcontas.tse.jus.br "${nomePolitico}" bens declarados 2024 OR 2026`,
      `"${nomePolitico}" ${cargo} ${localidade} patrimônio "lista de bens" TSE 2024 2025 2026`,
      `"lista de bens" ${nomePolitico} ${cargo} 2024 2025 2026`,
      `"declaração de bens" ${nomePolitico} DivulgaCand 2024 2025 2026`,
      `qual o patrimônio de ${nomePolitico} declarado ao TSE 2024 2026`,
      `"${nomePolitico}" evolução patrimonial 2020 2022 2024 2026`,
      `bens de ${nomePolitico} ${localidade} notícia 2024 2026`
    ];

    console.log(`Iniciando busca multi-query (7 queries) para ${nomePolitico}...`);
    
    try {
      const mainQuery = `"${nomePolitico}" ${cargo} ${localidade} patrimônio bens declarados TSE 2024 2025 2026`;
      const response = await axios.post('https://api.tavily.com/search', {
        api_key: TAVILY_API_KEY,
        query: mainQuery,
        search_depth: 'advanced',
        include_answer: true,
        max_results: 15
      });

      const primaryResults = response.data.results || [];
      const answer = response.data.answer;

      const otherPromises = queries.map(q => this.buscar(q, 'advanced'));
      const otherResultsArray = await Promise.all(otherPromises);
      
      const allResults = [...primaryResults, ...otherResultsArray.flat()];
      
      const uniqueResults = Array.from(new Map(allResults.map(item => [item.url, item])).values());
      
      console.log(`Total de resultados únicos após processamento: ${uniqueResults.length}`);
      
      return { results: uniqueResults, answer };
    } catch (error: any) {
      console.error('Erro na busca multi-query:', error.message);
      return { results: [], answer: '' };
    }
  }
}
