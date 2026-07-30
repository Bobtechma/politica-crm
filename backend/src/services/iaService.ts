import dotenv from 'dotenv';
import { z } from 'zod';
import { aiOrchestrator, AIResponse } from './aiOrchestrator.js';
import { logger } from '../utils/logger.js';

dotenv.config();

const PatrimonioExtracaoSchema = z.object({
  ano_referencia: z.number().nullable().optional(),
  total_declarado_oficial: z.number().optional(),
  bens: z.array(z.object({
    tipo: z.string(),
    valor: z.number(),
    descricao: z.string().optional(),
    ano: z.number().nullable().optional()
  })).optional()
});

const DossieSinteseSchema = z.object({
  analise: z.string().optional(),
  resumo: z.string().optional(),
  texto: z.string().optional()
}).passthrough();

const PropostaItemSchema = z.object({
  titulo: z.string(),
  descricao: z.string(),
  impacto: z.string()
});

const PropostasArraySchema = z.array(PropostaItemSchema);

const TemasArraySchema = z.array(z.string());

export class IAService {
  static async gerarResumoDossie(politico: string, dados: any) {
    const { cargo, localidade, partidoSituacao, bens, noticias } = dados;

    const prompt = `
**Contexto e Papel:**
Você atuará como um pesquisador político sênior, imparcial e especialista em checagem de fatos (fact-checking). Sua missão é realizar uma pesquisa aprofundada baseada exclusivamente em portais de notícias confiáveis e de alta credibilidade.

**Alvo da Pesquisa:**
- Candidato(a) de Oposição: ${politico}
- Cargo disputado: ${cargo}
- Localidade: ${localidade}
- Grupo/Partido da Situação atual (para contexto): ${partidoSituacao}

**Dados Auxiliares (Base de Dados do Sistema):**
- Bens Declarados: ${JSON.stringify(bens)}
- Notícias e Snippets: ${JSON.stringify(noticias)}

**Diretrizes e Regras de Busca (LEIA COM ATENÇÃO):**
1. Fontes Permitidas: Baseie suas respostas estritamente em sites de jornalismo profissional (ex: G1, Folha de S.Paulo, Estadão, UOL, BBC, Reuters, jornais locais de grande circulação). 
2. Sem Achismos: Não inclua opiniões, viés político ou suposições. Entregue apenas os fatos reportados pela imprensa.
3. Estrutura Obrigatória (Responda a estas 10 perguntas de forma numerada):

1. **Trajetória e Perfil:** Quem é o candidato? (Breve biografia, histórico profissional).
2. **Histórico Político:** Quais cargos já ocupou? Quais foram seus principais projetos ou feitos?
3. **Alianças e Coligações:** Quem são seus aliados políticos? Qual o seu partido e coligação atual?
4. **Posicionamentos Políticos:** Qual a sua postura em temas polêmicos (Economia, Saúde, Segurança, Educação)?
5. **Presença em Redes Sociais:** Como é sua comunicação digital? Qual o tom de suas postagens?
6. **Principais Críticas e Polêmicas:** Quais são os pontos fracos apontados por adversários ou pela imprensa?
7. **Processos e Investigações:** Existem fatos relevantes sobre processos judiciais ou investigações em andamento? (Citar fontes se disponíveis nos dados).
8. **Propostas Principais:** O que o candidato promete para o cargo atual?
9. **Análise de Sentimento da Mídia:** Como a imprensa tem reportado as ações do candidato ultimamente? (Positivo, Negativo, Neutro).
10. **Resumo Executivo (Fact-Checked):** Um parágrafo final sintetizando os achados mais relevantes e confirmados.

**IMPORTANTE:** 
- Use os "Dados Auxiliares" fornecidos como base primária.
- Se algum dado não estiver nos "Dados Auxiliares", utilize seu conhecimento factual atualizado, citando fontes se possível.
- Responda estritamente em Português-BR.
- Mantenha uma formatação limpa, profissional e sem excesso de markdown.
`;

    try {
      const result = await aiOrchestrator.ask(prompt, 0.7);
      if (result.success && result.data) {
        return result.data;
      }
    } catch (error: any) {
      logger.error('Erro em gerarResumoDossie', { error: error.message });
    }

    return 'Erro: Sistema de IA em manutenção. Nenhuma IA disponível no momento.';
  }

  static async traduzirEProcessarNoticias(noticias: any[]) {
    const prompt = `Você é um tradutor e analista. Traduza e formate a seguinte lista de notícias para Português-BR.
      Para cada notícia, mantenha o significado mas torne o título e o resumo claros e profissionais.
      Classifique também se a notícia é "Positiva" ou "Negativa" para a imagem do político.
      
      Notícias: ${JSON.stringify(noticias)}
      
      Regras:
      1. TRADUZA TUDO para Português do Brasil (PT-BR).
      2. Mantenha o tom jornalístico e IMPARCIAL.
      3. Se a notícia for em Inglês, Espanhol ou qualquer outro idioma, TRADUZA o título e o resumo.
      4. O JSON deve conter APENAS: [{"title": "...", "snippet": "...", "isPositive": true/false}]
      5. "isPositive" deve ser true se for favorável à imagem pública, false se for crítica ou denúncia.`;

    try {
      const schema = z.array(z.object({
        title: z.string(),
        snippet: z.string(),
        isPositive: z.boolean()
      })) as unknown as z.ZodType<Array<{ title: string; snippet: string; isPositive: boolean }>>;

      const result = await aiOrchestrator.askStructured<Array<{ title: string; snippet: string; isPositive: boolean }>>(
        prompt, schema, 0.1
      );

      if (result.success && result.data) {
        return result.data;
      }
    } catch (error: any) {
      logger.warn('IA tradução de notícias falhou (usando fallback)', { error: error.message });
    }

    return noticias.map((n: any) => ({ ...n, isPositive: true }));
  }

  static async gerarPropostas(contexto: string) {
    const prompt = contexto.includes('JSON') ? contexto : `Com base no seguinte contexto político: "${contexto}", gere 3 propostas de campanha realistas e impactantes. 
    Retorne APENAS um array JSON: [{"titulo": "...", "descricao": "...", "impacto": "..."}]`;

    try {
      const result = await aiOrchestrator.askStructured<Array<{ titulo: string; descricao: string; impacto: string }>>(
        prompt, PropostasArraySchema as unknown as z.ZodType<Array<{ titulo: string; descricao: string; impacto: string }>>, 0.1
      );

      if (result.success && result.data) {
        return result.data;
      }
    } catch (error: any) {
      logger.warn('IA Propostas falhou (usando fallback vazio)', { error: error.message });
    }

    return [];
  }

  static async gerarPropostasCidade(cidade: string, estado: string, resultados: any[]) {
    const contextoReal = resultados.map(r => `- ${r.title}: ${r.content || r.snippet}`).join('\n');
    const prompt = `
Você é um estrategista político especialista em gestão pública e marketing eleitoral.
Sua tarefa é gerar um conjunto de propostas de governo inovadoras, realistas e focadas nas necessidades da cidade de ${cidade} - ${estado}.

**DADOS REAIS DA CIDADE (Contexto extraído de notícias e pesquisas):**
${contextoReal}

**DIRETRIZES:**
1. Analise os problemas citados no contexto (ex: saúde, segurança, infraestrutura).
2. Crie 4 propostas principais, sendo uma para cada uma das seguintes áreas:
   - Saúde e Bem-estar
   - Educação e Juventude
   - Infraestrutura e Mobilidade
   - Desenvolvimento Econômico e Tecnologia
3. Cada proposta deve ser audaciosa mas viável administrativamente.
4. O tom deve ser de esperança, progresso e compromisso técnico.

**FORMATO DE RETORNO (JSON OBRIGATÓRIO):**
Retorne APENAS um array JSON no formato:
[
  {
    "titulo": "Nome Curto e Impactante",
    "descricao": "Explicação detalhada da proposta (mínimo 2 parágrafos)",
    "impacto": "Qual o benefício real e mensurável para a população?"
  }
]
`;

    try {
      const result = await aiOrchestrator.askStructured<Array<{ titulo: string; descricao: string; impacto: string }>>(
        prompt, PropostasArraySchema as unknown as z.ZodType<Array<{ titulo: string; descricao: string; impacto: string }>>, 0.5
      );

      if (result.success && result.data) {
        return result.data;
      }
    } catch (error: any) {
      logger.error('IAService falhou ao gerar propostas cidade', { error: error.message });
      throw new Error('O serviço de Inteligência Artificial falhou ou está em manutenção.');
    }

    return [];
  }

  static async analisarSentimento(texto: string): Promise<'Apoiador' | 'Indeciso' | 'Opositor'> {
    try {
      const prompt = `Analise o sentimento político da seguinte frase/descrição: "${texto}".
      Classifique em uma destas três categorias: "Apoiador", "Indeciso" ou "Opositor".
      Retorne APENAS a palavra da categoria escolhida.`;

      const result = await aiOrchestrator.ask(prompt, 0.1);
      
      if (result.success && result.data) {
        const cleanResult = result.data.trim().replace(/[^\w]/g, '');
        
        if (cleanResult.includes('Apoiador')) return 'Apoiador';
        if (cleanResult.includes('Opositor')) return 'Opositor';
        return 'Indeciso';
      }
    } catch (error) {
      logger.error('Erro ao analisar sentimento', { error });
    }

    return 'Indeciso';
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
      const result = await aiOrchestrator.askStructured(prompt, PatrimonioExtracaoSchema, 0.1);

      if (result.success && result.data) {
        const parsed = result.data;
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
      }
    } catch (error: any) {
      logger.error('Erro na extração de patrimônio via IA', { error: error.message });
    }

    return [];
  }

  static async askIA(prompt: string, temperature: number = 0.1): Promise<string> {
    const result = await aiOrchestrator.ask(prompt, temperature);
    
    if (result.success && result.data) {
      return aiOrchestrator.extractJson(result.data);
    }

    throw new Error(result.error || 'Falha ao consultar IA');
  }
}
