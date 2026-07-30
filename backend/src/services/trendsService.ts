import { logger } from '../utils/logger.js';

interface TrendMetric {
  name: string;
  interest: number;
  sentiment: number;
  change: number;
  timestamp: string;
}

class TrendsService {
  /**
   * ObtÃ©m o pulso digital real para um candidato.
   * Atualmente aguardando integraÃ§Ã£o com API de monitoramento em tempo real.
   * Removida simulaÃ§Ã£o anterior para garantir integridade dos dados.
   */
  public getCandidatePulse(name: string): TrendMetric {
    return {
      name,
      interest: 0, // Sem dados reais no momento
      sentiment: 0,
      change: 0,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Retorna tendÃªncias para uma lista de candidatos.
   */
  public getLiveTrends(candidates: string[]): TrendMetric[] {
    return candidates.map(name => this.getCandidatePulse(name));
  }
}

export const trendsService = new TrendsService();

