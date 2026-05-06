import Joi from 'joi';

export const apoiadorSchema = Joi.object({
  nomeCompleto: Joi.string().min(3).max(255).required(),
  cpf: Joi.string().min(11).max(14).optional().allow('', null),
  rg: Joi.string().max(20).optional().allow('', null),
  dataNascimento: Joi.date().iso().optional().allow('', null),
  genero: Joi.string().optional().allow('', null),
  email: Joi.string().email().optional().allow('', null),
  telefonePrincipal: Joi.string().max(20).optional().allow('', null),
  telefoneSecundario: Joi.string().max(20).optional().allow('', null),
  logradouro: Joi.string().max(255).optional().allow('', null),
  numero: Joi.string().max(20).optional().allow('', null),
  complemento: Joi.string().max(100).optional().allow('', null),
  bairro: Joi.string().max(100).optional().allow('', null),
  cidade: Joi.string().max(100).optional().allow('', null),
  uf: Joi.string().length(2).optional().allow('', null),
  cep: Joi.string().min(0).max(10).optional().allow('', null),
  lat: Joi.number().optional().allow(null),
  lng: Joi.number().optional().allow(null),
  latitude: Joi.number().optional().allow(null),
  longitude: Joi.number().optional().allow(null),
  localizacao: Joi.object({
    type: Joi.string().valid('Point').default('Point'),
    coordinates: Joi.array().items(Joi.number()).length(2).optional(),
  }).optional().allow(null),
  tipoPessoa: Joi.string().default('ELEITOR'),
  faixaEtaria: Joi.string().optional().allow('', null),
  nivelInfluencia: Joi.string().optional().allow('', null),
  cargoFuncao: Joi.string().max(100).optional().allow('', null),
  pontuacao: Joi.number().integer().min(0).default(0),
  tags: Joi.alternatives().try(
    Joi.array().items(Joi.string()),
    Joi.string().allow('').replace('', '[]')
  ).default([]),
  observacoes: Joi.string().optional().allow('', null),
  regiaoId: Joi.string().uuid().optional().allow('', null),
  apoiadorPaiId: Joi.string().uuid().optional().allow('', null),
  ativo: Joi.boolean().optional(),
  status: Joi.string().optional().allow('', null),
});

export const demandaSchema = Joi.object({
  titulo: Joi.string().min(5).max(255).required(),
  descricao: Joi.string().optional().allow('', null),
  categoria: Joi.string().valid('SAUDE', 'INFRAESTRUTURA', 'EDUCACAO', 'SEGURANCA', 'MEIO_AMBIENTE', 'OUTROS').required(),
  subcategoria: Joi.string().max(100).optional().allow('', null),
  lat: Joi.number().optional(),
  lng: Joi.number().optional(),
  latitude: Joi.number().optional(),
  longitude: Joi.number().optional(),
  localizacao: Joi.object({
    type: Joi.string().valid('Point').default('Point'),
    coordinates: Joi.array().items(Joi.number()).length(2).optional(),
  }).optional(),
  enderecoCompleto: Joi.string().optional().allow('', null),
  bairro: Joi.string().max(100).optional().allow('', null),
  regiaoId: Joi.string().uuid().optional().allow(null),
  status: Joi.string().valid('ABERTA', 'EM_ANDAMENTO', 'RESOLVIDA', 'CANCELADA', 'REJEITADA').optional(),
  prioridade: Joi.string().valid('ALTA', 'MEDIA', 'BAIXA').default('MEDIA'),
  usuarioCadastroId: Joi.string().uuid().optional(),
  apoiadorSolicitanteId: Joi.string().uuid().optional().allow(null),
  usuarioResponsavelId: Joi.string().uuid().optional().allow(null),
  dataResolucao: Joi.date().iso().optional().allow(null),
  historicoStatus: Joi.array().optional(),
});

export const eventoSchema = Joi.object({
  nome: Joi.string().min(3).max(255).required(),
  descricao: Joi.string().optional().allow('', null),
  dataInicio: Joi.date().iso().required(),
  horaInicio: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/).required(),
  dataFim: Joi.date().iso().optional().allow(null),
  horaFim: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/).optional().allow('', null),
  localNome: Joi.string().max(255).optional().allow('', null),
  lat: Joi.number().optional(),
  lng: Joi.number().optional(),
  latitude: Joi.number().optional(),
  longitude: Joi.number().optional(),
  localizacao: Joi.object({
    type: Joi.string().valid('Point').default('Point'),
    coordinates: Joi.array().items(Joi.number()).length(2).optional(),
  }).optional(),
  enderecoCompleto: Joi.string().optional().allow('', null),
  tipoEvento: Joi.string().valid('COMICIO', 'CARREATA', 'VISITA', 'REUNIAO', 'MUTIRAO').required(),
  importancia: Joi.string().valid('ALTA', 'MEDIA', 'BAIXA').optional().allow(null),
  regiaoId: Joi.string().uuid().optional().allow(null),
  responsavelId: Joi.string().uuid().optional().allow(null),
  status: Joi.string().valid('AGENDADO', 'CONCLUIDO', 'CANCELADO').optional(),
});

export const tarefaSchema = Joi.object({
  titulo: Joi.string().min(3).max(255).required(),
  descricao: Joi.string().optional().allow('', null),
  eventoId: Joi.string().uuid().optional().allow(null),
  responsavelId: Joi.string().uuid().required(),
  regiaoId: Joi.string().uuid().optional().allow(null),
  apoiadorId: Joi.string().uuid().optional().allow(null),
  prioridade: Joi.string().valid('ALTA', 'MEDIA', 'BAIXA').default('MEDIA'),
  status: Joi.string().valid('PENDENTE', 'EM_ANDAMENTO', 'CONCLUIDA', 'CANCELADA').optional(),
  dataLimite: Joi.date().iso().optional().allow(null),
  dataConclusao: Joi.date().iso().optional().allow(null),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  senha: Joi.string().min(6).required(),
});

export const registrarSchema = Joi.object({
  email: Joi.string().email().required(),
  senha: Joi.string().min(6).required(),
  nomeCompleto: Joi.string().min(3).max(255).required(),
  cpf: Joi.string().min(11).max(14).optional().allow('', null),
  telefone: Joi.string().max(20).optional().allow('', null),
  roleId: Joi.string().uuid().optional().allow(null),
});

export const regiaoSchema = Joi.object({
  nome: Joi.string().min(3).max(100).required(),
  tipo: Joi.string().max(50).required(),
  coordenacaoId: Joi.string().uuid().optional().allow(null),
  responsavelId: Joi.string().uuid().optional().allow(null),
  lat: Joi.number().optional(),
  lng: Joi.number().optional(),
  latitude: Joi.number().optional(),
  longitude: Joi.number().optional(),
  poligono: Joi.object().optional().allow(null),
  cor: Joi.string().max(20).optional().allow('', null),
});