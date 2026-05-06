-- ============================================================
-- SISTEMA DE GESTÃO DE CAMPANHA POLÍTICA (CRM POLÍTICO)
-- Database: PostgreSQL + PostGIS
-- Versão: 1.0
-- ============================================================

-- ============================================================
-- EXTENSÕES NECESSÁRIAS
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- MÓDULO A: GESTÃO DE USUÁRIOS E AUTENTICAÇÃO
-- ============================================================

-- Tabela de Roles (RBAC)
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(50) NOT NULL UNIQUE,
    descricao TEXT,
    permissoes JSONB NOT NULL DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inserir roles padrão
INSERT INTO roles (nome, descricao, permissoes) VALUES
('ADMIN', 'Acesso total ao sistema', '["*"]'),
('COORDENADOR', 'Coordenação de equipe e região', '["liderancas:read", "liderancas:write", "eventos:read", "eventos:write", "tarefas:read", "tarefas:write", "demandas:read"]'),
('MILITANTE', 'Base da estrutura - recebe tarefas', '["eventos:read", "tarefas:read", "tarefas:write", "demandas:read", "demandas:write"]'),
('LIDERANCA', 'Líder de comunidade/apoiador', '["liderancas:read", "eventos:read", "tarefas:read", "demandas:read", "demandas:write"]'),
('ELEITOR', 'Cidadão comune', '["eventos:read", "demandas:read"]')
ON CONFLICT (nome) DO NOTHING;

-- Tabela de Usuários
CREATE TABLE usuarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    nome_completo VARCHAR(255) NOT NULL,
    cpf VARCHAR(14) UNIQUE,
    telefone VARCHAR(20),
    role_id UUID REFERENCES roles(id),
    foto_url TEXT,
    ativo BOOLEAN DEFAULT true,
    ultimo_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Regiões/Coordenação
CREATE TABLE regioes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(100) NOT NULL,
    tipo VARCHAR(50) NOT NULL, -- 'MUNICIPIO', 'BAIRRO', 'ZONA', 'SETOR'
    geometria GEOMETRY(POLYGON, 4326), -- PostGIS para delimitação geográfica
    coordenacao_id UUID REFERENCES regioes(id), -- hierarquia
    responsavel_id UUID REFERENCES usuarios(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de sessões JWT (logout)
CREATE TABLE sessoes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id UUID NOT NULL REFERENCES usuarios(id),
    token_hash VARCHAR(255) NOT NULL,
    ip_address INET,
    user_agent TEXT,
    expira_em TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================
-- MÓDULO B: GESTÃO DE LIDERANÇAS E APOIADORES (CRM)
-- ============================================================

-- Tabela de Pessoas/Apoiadores
CREATE TABLE apoiadores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome_completo VARCHAR(255) NOT NULL,
    cpf VARCHAR(14) UNIQUE,
    rg VARCHAR(20),
    data_nascimento DATE,
    genero VARCHAR(20),
    email VARCHAR(255),
    telefone_principal VARCHAR(20),
    telefone_secundario VARCHAR(20),
    
    -- Endereço
    logradouro VARCHAR(255),
    numero VARCHAR(20),
    complemento VARCHAR(100),
    bairro VARCHAR(100),
    cidade VARCHAR(100),
    uf VARCHAR(2),
    cep VARCHAR(10),
    
    -- Geografia
    localizacao GEOMETRY(POINT, 4326), -- PostGIS: Latitude/Longitude
    
    -- Dados Políticos
    tipo_pessoa VARCHAR(50) NOT NULL, -- 'ELEITOR', 'LIDERANCA', 'APOIADOR', 'CANDIDATO'
    faixa_etaria VARCHAR(20), -- '16-24', '25-34', '35-44', '45-59', '60+'
    nivel_influencia VARCHAR(20), -- 'ALTO', 'MEDIO', 'BAIXO'
    cargo_funcao VARCHAR(100), -- cargo político atual ou anterior
    
    -- Avaliação
    pontuacao(Integer) DEFAULT 0, -- score de engajamento
    tags JSONB DEFAULT '[]', -- tags personalizadas
    observacoes TEXT,
    
    -- Metadados
    регион_id UUID REFERENCES regioes(id),
    apoiador_pai_id UUID REFERENCES apoiadores(id), -- indicação
    usuario_cadastro_id UUID REFERENCES usuarios(id),
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Contatos (histórico de interações)
CREATE TABLE contatos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    apoiador_id UUID NOT NULL REFERENCES apoiadores(id),
    usuario_id UUID REFERENCES usuarios(id),
    tipo VARCHAR(50) NOT NULL, -- 'LIGACAO', 'VISITA', 'WHATSAPP', 'PRESENCIAL'
    descricao TEXT,
    resultado VARCHAR(50), -- 'POSITIVO', 'NEGATIVO', 'NEUTRO'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Indicações
CREATE TABLE indicacoes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    indicador_id UUID NOT NULL REFERENCES apoiadores(id),
    indicado_id UUID NOT NULL REFERENCES apoiadores(id),
    tipo_relacao VARCHAR(50), -- 'FAMILIA', 'AMIGO', 'VIZINHO', 'COLEGA'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(indicador_id, indicado_id)
);

-- ============================================================
-- MÓDULO C: AGENDA E MOBILIZAÇÃO
-- ============================================================

-- Tabela de Eventos
CREATE TABLE eventos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(255) NOT NULL,
    descricao TEXT,
    data_inicio DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    data_fim DATE,
    hora_fim TIME,
    
    -- Localização
    local_nome VARCHAR(255),
    localizacao GEOMETRY(POINT, 4326),
    endereco_completo TEXT,
    
    -- Classificação
    tipo_evento VARCHAR(50) NOT NULL, -- 'COMICIO', 'CARREATA', 'VISITA', 'REUNIAO', 'MUTIRAO'
    importancia VARCHAR(20), -- 'ALTA', 'MEDIA', 'BAIXA'
    
    -- Organização
    regiao_id UUID REFERENCES regioes(id),
    responsavel_id UUID REFERENCES usuarios(id),
    
    -- Status
    status VARCHAR(20) DEFAULT 'AGENDADO', -- 'AGENDADO', 'EM_ANDAMENTO', 'CONCLUIDO', 'CANCELADO'
    
    -- Metadados
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Tarefas
CREATE TABLE tarefas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    titulo VARCHAR(255) NOT NULL,
    descricao TEXT,
    
    -- Relacionamento com evento
    evento_id UUID REFERENCES eventos(id),
    
    -- Alocação
    responsavel_id UUID NOT NULL REFERENCES usuarios(id),
    region_id UUID REFERENCES regioes(id),
    apoiador_id UUID REFERENCES apoiadores(id),
    
    -- Status
    status VARCHAR(20) DEFAULT 'PENDENTE', -- 'PENDENTE', 'EM_ANDAMENTO', 'CONCLUIDO', 'CANCELADO'
    prioridade VARCHAR(20) DEFAULT 'MEDIA', -- 'ALTA', 'MEDIA', 'BAIXA'
    
    -- Datas
    data_limite DATE,
    data_conclusao TIMESTAMP WITH TIME ZONE,
    
    -- Metadados
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Participantes de Eventos
CREATE TABLE evento_participantes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    evento_id UUID NOT NULL REFERENCES eventos(id),
    usuario_id UUID REFERENCES usuarios(id),
    apoiador_id UUID REFERENCES apoiadores(id),
    papel VARCHAR(50) DEFAULT 'PARTICIPANTE', -- 'ORGANIZADOR', 'PARTICIPANTE', 'VISITANTE'
    status_confirmacao VARCHAR(20) DEFAULT 'PENDENTE', -- 'CONFIRMADO', 'PENDENTE', 'RECUSADO'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(evento_id, usuario_id),
    UNIQUE(evento_id, apoiador_id)
);

-- ============================================================
-- MÓDULO D: GESTÃO DE DEMANDAS (Obras e Serviços)
-- ============================================================

-- Tabela de Demandas
CREATE TABLE demandas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    titulo VARCHAR(255) NOT NULL,
    descricao TEXT,
    
    -- Categoria
    categoria VARCHAR(50) NOT NULL, -- 'SAUDE', 'INFRAESTRUTURA', 'EDUCACAO', 'SEGURANCA', 'MEIO_AMBIENTE', 'OUTROS'
    subcategoria VARCHAR(100),
    
    -- Localização
    localizacao GEOMETRY(POINT, 4326),
    endereco_completo TEXT,
    bairro VARCHAR(100),
    regiao_id UUID REFERENCES regioes(id),
    
    -- Status
    status VARCHAR(20) DEFAULT 'ABERTA', -- 'ABERTA', 'EM_ANALISE', 'EM_ANDAMENTO', 'RESOLVIDA', 'REJEITADA'
    prioridade VARCHAR(20) DEFAULT 'MEDIA', -- 'ALTA', 'MEDIA', 'BAIXA'
    
    -- Acompanhamento
    usuario_cadastro_id UUID REFERENCES usuarios(id),
    apoiador_solicitante_id UUID REFERENCES apoiadores(id),
    usuario_responsavel_id UUID REFERENCES usuarios(id),
    data_resolucao TIMESTAMP WITH TIME ZONE,
    
    -- Evolução
    historico_status JSONB DEFAULT '[]',
    
    -- Metadados
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Anexos de Demandas
CREATE TABLE demanda_anexos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    demanda_id UUID NOT NULL REFERENCES demandas(id),
    nome_arquivo VARCHAR(255) NOT NULL,
    url TEXT NOT NULL,
    tipo_mime VARCHAR(100),
    tamanho_bytes INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Comentários de Demandas
CREATE TABLE demanda_comentarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    demanda_id UUID NOT NULL REFERENCES demandas(id),
    usuario_id UUID NOT NULL REFERENCES usuarios(id),
    comentario TEXT NOT NULL,
    is_interno BOOLEAN DEFAULT false, -- comentário interno (não visível ao solicitante)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================
-- ÍNDICES PARA PERFORMANCE
-- ============================================================

-- Índices espaciais (PostGIS)
CREATE INDEX idx_apoiadores_localizacao ON apoiadores USING GIST(localizacao);
CREATE INDEX idx_demandas_localizacao ON demandas USING GIST(localizacao);
CREATE INDEX idx_eventos_localizacao ON eventos USING GIST(localizacao);
CREATE INDEX idx_regioes_geometria ON regioes USING GIST(geometria);

-- Índices de busca
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_role ON usuarios(role_id);
CREATE INDEX idx_apoiadores_tipo ON apoiadores(tipo_pessoa);
CREATE INDEX idx_apoiadores_regiao ON apoiadores(regiao_id);
CREATE INDEX idx_eventos_data ON eventos(data_inicio);
CREATE INDEX idx_eventos_status ON eventos(status);
CREATE INDEX idx_tarefas_status ON tarefas(status);
CREATE INDEX idx_tarefas_responsavel ON tarefas(responsavel_id);
CREATE INDEX idx_demandas_status ON demandas(status);
CREATE INDEX idx_demandas_categoria ON demandas(categoria);
CREATE INDEX idx_demandas_regiao ON demandas(regiao_id);

-- Índices para buscan text search (futuro)
-- CREATE INDEX idx_apoiadores_nome_fts ON apoiadores USING gin(to_tsvector('portuguese', nome_completo));

-- ============================================================
-- TRIGGERS PARA TIMESTAMPS AUTOMÁTICOS
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar em todas as tabelas com updated_at
CREATE TRIGGER tg_usuarios_updated
    BEFORE UPDATE ON usuarios
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER tg_roles_updated
    BEFORE UPDATE ON roles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER tg_regioes_updated
    BEFORE UPDATE ON regioes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER tg_apoiadores_updated
    BEFORE UPDATE ON apoiadores
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER tg_eventos_updated
    BEFORE UPDATE ON eventos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER tg_tarefas_updated
    BEFORE UPDATE ON tarefas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER tg_demandas_updated
    BEFORE UPDATE ON demandas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- CRIPTOGRAFIA DE DADOS SENSÍVEIS (FUNÇÕES UTILITÁRIAS)
-- ============================================================

-- Criptografar dados sensíveis (usar com cautela - dados criptografados não são pesquisáveis diretamente)
CREATE OR REPLACE FUNCTION criptografar_dados(texto TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN encode(encrypt_iv(texto::bytea, current_setting('app.encryption_key')::bytea, 'aes', 'cbc'), 'hex');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION descriptografar_dados(texto_criptografado TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN decode(decrypt_iv(texto_criptografado::bytea, current_setting('app.encryption_key')::bytea, 'aes', 'cbc'), 'utf8');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- VIEWs ÚTEIS
-- ============================================================

-- View de usuários com role detalhada
CREATE VIEW v_usuarios_completos AS
SELECT 
    u.id, u.email, u.nome_completo, u.telefone, u.ativo, u.ultimo_login,
    u.created_at, r.nome as role_nome, r.descricao as role_descricao
FROM usuarios u
LEFT JOIN roles r ON u.role_id = r.id;

-- View de demandas por status
CREATE VIEW v_demandas_resumo AS
SELECT 
    d.id, d.titulo, d.categoria, d.status, d.prioridade,
    d.created_at, d.data_resolucao,
    u.nome_completo as solicitante,
    r.nome as regiao
FROM demandas d
LEFT JOIN usuarios u ON d.usuario_cadastro_id = u.id
LEFT JOIN regioes r ON d.regiao_id = r.id;

-- View de eventos próximos
CREATE VIEW v_eventos_proximos AS
SELECT 
    e.id, e.nome, e.data_inicio, e.hora_inicio, e.tipo_evento, e.status,
    u.nome_completo as responsavel
FROM eventos e
LEFT JOIN usuarios u ON e.responsavel_id = u.id
WHERE e.data_inicio >= CURRENT_DATE
ORDER BY e.data_inicio;

-- ============================================================
-- SEED DATA: USUÁRIO ADMINISTRADOR
-- ============================================================

-- Inserir usuário admin padrão (senha: Admin@123 - mudar em produção!)
INSERT INTO usuarios (email, senha_hash, nome_completo, role_id) 
SELECT 'admin@campanha.com', crypt('Admin@123', gen_salt('bf')), 'Administrador', id 
FROM roles WHERE nome = 'ADMIN'
ON CONFLICT (email) DO NOTHING;

-- ============================================================
-- FIM DO SCRIPT DDL
-- ============================================================