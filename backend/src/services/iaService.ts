import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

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
      const text = await this.askIA(prompt, 0.7);
      if (text) return text;
    } catch (error: any) {
      console.error('Erro em gerarResumoDossie:', error.message);
      return `Erro: Sistema de IA em manutenção. Detalhes: ${error.message}. Verifique as chaves de API.`;
    }

    return "Erro: Sistema de IA em manutenção. Nenhuma IA disponível no momento.";
  }

  static async traduzirEProcessarNoticias(noticias: any[]) {
    try {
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

      const text = await this.askIA(prompt);
      return this.limparEParsearJSON(text) || noticias.map(n => ({ ...n, isPositive: true }));
    } catch (e) {
      return noticias.map(n => ({ ...n, isPositive: true }));
    }
  }

  static async gerarPropostas(contexto: string) {
    const prompt = contexto.includes('JSON') ? contexto : `Com base no seguinte contexto político: "${contexto}", gere 3 propostas de campanha realistas e impactantes. 
    Retorne APENAS um array JSON: [{"titulo": "...", "descricao": "...", "impacto": "..."}]`;

    try {
      const text = await this.askIA(prompt);
      return this.limparEParsearJSON(text) || [];
    } catch (error: any) {
      console.warn('IA Propostas falhou (usando fallback vazio):', error.message);
      return [];
    }
  }

  /**
   * Método para chamar a IA Mistral
   */
  public static async askIA(prompt: string, temperature: number = 0.1): Promise<string> {
    if (!process.env.MISTRAL_API_KEY) {
      throw new Error("MISTRAL_API_KEY não configurada no ambiente.");
    }

    try {
      console.log(`Tentando Mistral (mistral-small-latest) com temperatura ${temperature}...`);
      const response = await axios.post(
        'https://api.mistral.ai/v1/chat/completions',
        {
          model: 'mistral-small-latest',
          messages: [{ role: 'user', content: prompt }],
          temperature: temperature
        },
        {
          headers: { 
            'Authorization': `Bearer ${process.env.MISTRAL_API_KEY}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000
        }
      );
      const text = response.data.choices[0].message.content;
      if (text) {
        console.log('Mistral respondeu com sucesso.');
        return text;
      }
      throw new Error("Resposta vazia da API Mistral");
    } catch (error: any) {
      const status = error.response?.status;
      const data = error.response?.data;
      const errorMsg = data ? JSON.stringify(data) : error.message;
      console.error(`Mistral falhou (askIA) - Status: ${status}`, errorMsg);
      throw new Error(`[Mistral AI Error] Status ${status || 'unknown'}: ${errorMsg}`);
    }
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

    const text = await this.askIA(prompt, 0.5);
    return this.limparEParsearJSON(text) || [];
  }

  static async analisarSentimento(texto: string): Promise<'Apoiador' | 'Indeciso' | 'Opositor'> {
    try {
      const prompt = `Analise o sentimento político da seguinte frase/descrição: "${texto}".
      Classifique em uma destas três categorias: "Apoiador", "Indeciso" ou "Opositor".
      Retorne APENAS a palavra da categoria escolhida.`;

      const result = await this.askIA(prompt);
      const cleanResult = result.trim().replace(/[^\w]/g, '');
      
      if (cleanResult.includes('Apoiador')) return 'Apoiador';
      if (cleanResult.includes('Opositor')) return 'Opositor';
      return 'Indeciso';
    } catch (error) {
      console.error('Erro ao analisar sentimento:', error);
      return 'Indeciso';
    }
  }

  public static limparEParsearJSON(text: string) {
    try {
      let jsonStr = text.trim();
      
      if (jsonStr.includes('```')) {
        const match = jsonStr.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
        if (match) {
          jsonStr = match[1];
        }
      }

      const firstBracket = jsonStr.indexOf('[');
      const lastBracket = jsonStr.lastIndexOf(']');
      const firstBrace = jsonStr.indexOf('{');
      const lastBrace = jsonStr.lastIndexOf('}');

      let finalJson = '';
      
      if (firstBracket !== -1 && lastBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
        finalJson = jsonStr.substring(firstBracket, lastBracket + 1);
      } else if (firstBrace !== -1 && lastBrace !== -1) {
        finalJson = jsonStr.substring(firstBrace, lastBrace + 1);
      } else {
        finalJson = jsonStr;
      }

      return JSON.parse(finalJson);
    } catch (e) {
      console.error('Falha ao parsear JSON da IA. Texto bruto:', text);
      try {
        const sanitized = text.replace(/\n/g, ' ').replace(/\r/g, ' ').trim();
        const match = sanitized.match(/\[.*\]/) || sanitized.match(/\{.*\}/);
        if (match) return JSON.parse(match[0]);
      } catch (innerError) {
        console.error('Falha definitiva no parse JSON:', innerError);
      }
      return null;
    }
  }
}
