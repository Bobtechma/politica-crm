import { Request, Response } from 'express';
import { PropostasCidade } from '../models/index.js';
import { logger } from '../utils/logger.js';
import { IAService } from '../services/iaService.js';
import { SearchService } from '../services/searchService.js';

export class PropostasController {
  static async gerarPropostas(req: Request, res: Response) {
    try {
      const { cidade, estado } = req.query;

      if (!cidade || typeof cidade !== 'string') {
        return res.status(400).json({ success: false, error: 'O nome da cidade é obrigatório' });
      }

      let propostaRecord;
      try {
        propostaRecord = await PropostasCidade.findOne({ where: { nomeCidade: cidade } });
      } catch (dbError: any) {
        logger.error('Erro ao acessar banco de dados (PropostasCidade)', { error: dbError.message });
        return res.status(500).json({ success: false, error: 'Erro ao acessar o banco de dados.' });
      }

      let resultadosBusca = [];
      try {
        resultadosBusca = await SearchService.buscarDadosCidade(cidade, (estado as string) || '');
      } catch (searchError: any) {
        logger.warn('SearchService falhou, continuando apenas com IA', { error: searchError.message });
      }

      const dadosEstatisticos = {
        contextoReal: resultadosBusca.length > 0 ? resultadosBusca.map((r: any) => r.snippet).join('\n') : 'Dados não encontrados na busca.',
        buscaRealizadaEm: new Date().toISOString()
      };

      const credibleFontes = resultadosBusca.filter((r: any) => (r.credibilityScore || 0) >= 0.5);
      const avgCredibility = credibleFontes.length > 0
        ? credibleFontes.reduce((sum: number, r: any) => sum + (r.credibilityScore || 0), 0) / credibleFontes.length
        : null;

      const codigoIbge = 'Consultado via Web';

      let propostasIA;
      try {
        propostasIA = await IAService.gerarPropostasCidade(
          cidade,
          (estado as string) || 'Brasil',
          resultadosBusca
        );
      } catch (iaError: any) {
        logger.error('IAService falhou ao gerar propostas', { error: iaError.message });
        return res.status(500).json({
          success: false,
          error: 'O serviço de Inteligência Artificial falhou ou está em manutenção.',
          details: iaError.message
        });
      }

      const agora = new Date();

      try {
        if (!propostaRecord) {
          propostaRecord = await PropostasCidade.create({
            nomeCidade: cidade,
            codigoIbge: codigoIbge,
            dadosEstatisticos: dadosEstatisticos,
            propostasIA: propostasIA,
            versao: 1,
            confidence_score: avgCredibility || (propostasIA && propostasIA.length > 0 ? 0.8 : 0.3),
            dados_frescos: { fontes: resultadosBusca.map((r: any) => ({ url: r.url, score: r.credibilityScore })) },
            gerado_em: agora
          });
        } else {
          propostaRecord.dadosEstatisticos = dadosEstatisticos;
          propostaRecord.propostasIA = propostasIA;
          propostaRecord.versao = propostaRecord.versao + 1;
          propostaRecord.confidence_score = avgCredibility || (propostasIA && propostasIA.length > 0 ? 0.8 : 0.3);
          propostaRecord.dados_frescos = { fontes: resultadosBusca.map((r: any) => ({ url: r.url, score: r.credibilityScore })) };
          propostaRecord.gerado_em = agora;
          await propostaRecord.save();
        }
      } catch (saveError: any) {
        logger.error('Erro ao salvar propostas no banco', { error: saveError.message });
        return res.status(500).json({ success: false, error: 'Erro ao salvar as propostas geradas.' });
      }

      return res.status(200).json({
        success: true,
        data: propostaRecord,
        message: 'Propostas geradas com sucesso a partir de dados do IBGE e IA.'
      });

    } catch (error: any) {
      logger.error('Erro crítico não tratado em gerarPropostas', { error: error.message, stack: error.stack });
      return res.status(500).json({
        success: false,
        error: 'Erro crítico ao processar propostas.',
        message: error.message
      });
    }
  }
}
