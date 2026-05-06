import { logger } from '../utils/logger';

interface TrendMetric {
  name: string;
  interest: number;
  sentiment: number;
  change: number;
  timestamp: string;
}

class TrendsService {
  /**
   * Obtém o pulso digital real para um candidato.
   * Atualmente aguardando integração com API de monitoramento em tempo real.
   * Removida simulação anterior para garantir integridade dos dados.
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
   * Retorna tendências para uma lista de candidatos.
   */
  public getLiveTrends(candidates: string[]): TrendMetric[] {
    return candidates.map(name => this.getCandidatePulse(name));
  }
}

export const trendsService = new TrendsService();

