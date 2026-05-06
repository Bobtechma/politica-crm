import { Request, Response } from 'express';
import { PropostasCidade } from '../models';
import { logger } from '../utils/logger';
import { IAService } from '../services/iaService';
import { SearchService } from '../services/searchService';

export class PropostasController {
  
  // 1. Generate Proposal (IBGE + IA)
  static async gerarPropostas(req: Request, res: Response) {
    try {
      const { cidade, estado } = req.query; // Ex: ?cidade=Igrejinha&estado=RS
      
      if (!cidade || typeof cidade !== 'string') {
        return res.status(400).json({ success: false, error: 'O nome da cidade é obrigatório' });
      }

      // 1. Check if already generated today
      let propostaRecord;
      try {
        propostaRecord = await PropostasCidade.findOne({ where: { nomeCidade: cidade } });
      } catch (dbError: any) {
        logger.error('Erro ao acessar banco de dados (PropostasCidade)', { error: dbError.message });
        return res.status(500).json({ success: false, error: 'Erro ao acessar o banco de dados.' });
      }
      
      // 2. BUSCA DE DADOS REAIS VIA TAVILY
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
      
      const codigoIbge = 'Consultado via Web';

      // 3. Chamada à IA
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

      // 4. Salvar ou atualizar
      try {
        if (!propostaRecord) {
          propostaRecord = await PropostasCidade.create({
            nomeCidade: cidade,
            codigoIbge: codigoIbge,
            dadosEstatisticos: dadosEstatisticos,
            propostasIA: propostasIA
          });
        } else {
          propostaRecord.dadosEstatisticos = dadosEstatisticos;
          propostaRecord.propostasIA = propostasIA;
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
