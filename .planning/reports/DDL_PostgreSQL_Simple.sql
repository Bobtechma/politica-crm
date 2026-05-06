-- ============================================================
-- SISTEMA DE GESTÃO DE CAMPANHA POLÍTICA (CRM POLÍTICO)
-- Database: PostgreSQL (Sem PostGIS)
-- Versão: 1.0
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- MÓDULO A: GESTÃO DE USUÁRIOS E AUTENTICAÇÃO
-- ============================================================

CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(50) NOT NULL UNIQUE,
    descricao TEXT,
    permissoes JSONB NOT NULL DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

INSERT INTO roles (nome, descricao, permissoes) VALUES
('ADMIN', 'Acesso total ao sistema', '["*"]'),
('COORDENADOR', 'Coordenação de equipe e região', '["apoiadores:read", "apoiadores:write", "eventos:read", "eventos:write", "tarefas:read", "tarefas:write", "demandas:read", "demandas:write", "regioes:read", "regioes:write"]'),
('MILITANTE', 'Base da estrutura - recebe tarefas', '["eventos:read", "tarefas:read", "tarefas:write", "demandas:read", "demandas:write"]'),
('LIDERANCA', 'Líder de comunidade/apoiador', '["apoiadores:read", "eventos:read", "tarefas:read", "demandas:read", "demandas:write"]'),
('ELEITOR', 'Cidadão comum', '["eventos:read", "demandas:read"]')
ON CONFLICT (nome) DO NOTHING;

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

CREATE TABLE regioes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(100) NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    responsavel_id UUID REFERENCES usuarios(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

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
    logradouro VARCHAR(255),
    numero VARCHAR(20),
    complemento VARCHAR(100),
    bairro VARCHAR(100),
    cidade VARCHAR(100),
    uf VARCHAR(2),
    cep VARCHAR(10),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    tipo_pessoa VARCHAR(50) NOT NULL DEFAULT 'ELEITOR',
    faixa_etaria VARCHAR(20),
    nivel_influencia VARCHAR(20),
    cargo_funcao VARCHAR(100),
    pontuacao INTEGER DEFAULT 0,
    tags JSONB DEFAULT '[]',
    observacoes TEXT,
    regiao_id UUID REFERENCES regioes(id),
    apoiador_pai_id UUID REFERENCES apoiadores(id),
    usuario_cadastro_id UUID REFERENCES usuarios(id),
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE demandas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    titulo VARCHAR(255) NOT NULL,
    descricao TEXT,
    categoria VARCHAR(50) NOT NULL,
    subcategoria VARCHAR(100),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    endereco_completo TEXT,
    bairro VARCHAR(100),
    regiao_id UUID REFERENCES regioes(id),
    status VARCHAR(20) DEFAULT 'ABERTA',
    prioridade VARCHAR(20) DEFAULT 'MEDIA',
    usuario_cadastro_id UUID REFERENCES usuarios(id),
    apoiador_solicitante_id UUID REFERENCES apoiadores(id),
    usuario_responsavel_id UUID REFERENCES usuarios(id),
    data_resolucao TIMESTAMP WITH TIME ZONE,
    historico_status JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE eventos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(255) NOT NULL,
    descricao TEXT,
    data_inicio DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    data_fim DATE,
    hora_fim TIME,
    local_nome VARCHAR(255),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    endereco_completo TEXT,
    tipo_evento VARCHAR(50) NOT NULL,
    importancia VARCHAR(20),
    regiao_id UUID REFERENCES regioes(id),
    responsavel_id UUID REFERENCES usuarios(id),
    status VARCHAR(20) DEFAULT 'AGENDADO',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE tarefas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    titulo VARCHAR(255) NOT NULL,
    descricao TEXT,
    evento_id UUID REFERENCES eventos(id),
    responsavel_id UUID NOT NULL REFERENCES usuarios(id),
    regiao_id UUID REFERENCES regioes(id),
    apoiador_id UUID REFERENCES apoiadores(id),
    status VARCHAR(20) DEFAULT 'PENDENTE',
    prioridade VARCHAR(20) DEFAULT 'MEDIA',
    data_limite DATE,
    data_conclusao TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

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

INSERT INTO usuarios (email, senha_hash, nome_completo, role_id) 
SELECT 'admin@campanha.com', crypt('Admin@123', gen_salt('bf')), 'Administrador', id 
FROM roles WHERE nome = 'ADMIN'
ON CONFLICT (email) DO NOTHING;