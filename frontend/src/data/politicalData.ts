export interface Candidate {
  name: string;
  party: string;
  popularity: number;
  trend: string;
  sentiment?: number;
  engagement?: string;
  positive?: boolean;
  digitalInterest?: number; // Google Trends Index (0-100)
}

export interface GovernorCandidate extends Candidate {
  status: 'Favorito' | 'Competitivo' | 'Desafiante' | 'Incumbente';
}

export interface StateGovernorRace {
  uf: string;
  candidates: GovernorCandidate[];
}

export interface LegislativeMetric {
  role: string;
  topCandidates: Candidate[];
  averageSentiment: number;
}

export interface StatePosition {
  uf: string;
  gov: number;
  sen: number;
  fed: number;
  est: number;
  leader: string;
}

export interface ChartDataItem {
  month: string;
  flavio: number;
  lula: number;
  zema: number;
}

export interface TrendingTopic {
  topic: string;
  mentions: string;
  change: string;
}

export interface TotalVacancies {
  pres: number;
  gov: number;
  sen: number;
  fed: number;
  est: number;
}

export const totalVacancies: TotalVacancies = {
  pres: 1,
  gov: 27,
  sen: 54,
  fed: 513,
  est: 1059
};

// Dados reais serão carregados via API
export const candidateData: Candidate[] = [];
export const statePositionsData: StatePosition[] = [];
export const governorRaceData: StateGovernorRace[] = [];
export const legislativePopularity: LegislativeMetric[] = [];
export const chartData: ChartDataItem[] = [];
export const trendingTopics: TrendingTopic[] = [];

// Data de início oficial da campanha eleitoral de 2026
export const OFFICIAL_CAMPAIGN_START = new Date('2026-08-16T00:00:00');

export const isOfficialCampaign = (): boolean => {
  return new Date() >= OFFICIAL_CAMPAIGN_START;
};

export const getCandidateLabel = (): string => {
  return isOfficialCampaign() ? 'Candidato' : 'Pré-Candidato';
};
