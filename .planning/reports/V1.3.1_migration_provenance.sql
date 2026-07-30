-- Migration V1.3.1: Campos de Provenance para Inteligência
-- Executar este script no banco de dados para adicionar os novos campos

-- 1. Dossiês Políticos: adicionar campos de provenance
ALTER TABLE dossies_politicos
  ADD COLUMN IF NOT EXISTS versao INTEGER DEFAULT 1 NOT NULL,
  ADD COLUMN IF NOT EXISTS confidence_score DECIMAL(3, 2),
  ADD COLUMN IF NOT EXISTS fontes JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS gerado_em TIMESTAMP,
  ADD COLUMN IF NOT EXISTS prompt_utilizado TEXT;

-- 2. Propostas por Cidade: adicionar campos de provenance
ALTER TABLE propostas_cidade
  ADD COLUMN IF NOT EXISTS versao INTEGER DEFAULT 1 NOT NULL,
  ADD COLUMN IF NOT EXISTS confidence_score DECIMAL(3, 2),
  ADD COLUMN IF NOT EXISTS dados_frescos JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS gerado_em TIMESTAMP;

-- 3. Pesquisas: adicionar campos de análise de inteligência
ALTER TABLE pesquisas
  ADD COLUMN IF NOT EXISTS analise_ia TEXT,
  ADD COLUMN IF NOT EXISTS tendencia VARCHAR(50),
  ADD COLUMN IF NOT EXISTS comparacao_json JSONB DEFAULT '{}'::jsonb;

-- 4. Índices para performance
CREATE INDEX IF NOT EXISTS idx_dossies_versao ON dossies_politicos(versao);
CREATE INDEX IF NOT EXISTS idx_dossies_gerado_em ON dossies_politicos(gerado_em);
CREATE INDEX IF NOT EXISTS idx_propostas_versao ON propostas_cidade(versao);
CREATE INDEX IF NOT EXISTS idx_propostas_gerado_em ON propostas_cidade(gerado_em);
CREATE INDEX IF NOT EXISTS idx_pesquisas_tendencia ON pesquisas(tendencia);
