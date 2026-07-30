import { Op, fn, col, literal, QueryTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Usuario from './Usuario.js';
import Role from './Role.js';
import Apoiador from './Apoiador.js';
import Demanda from './Demanda.js';
import Evento from './Evento.js';
import Tarefa from './Tarefa.js';
import Regiao from './Regiao.js';
import Notificacao from './Notificacao.js';
import DossiePolitico from './DossiePolitico.js';
import PropostasCidade from './PropostasCidade.js';
import Pesquisa from './Pesquisa.js';
import PesquisaResultado from './PesquisaResultado.js';
import Eleitor from './Eleitor.js';
import AuditLog from './AuditLog.js';
import Doador from './Doador.js';
import Contribuicao from './Contribuicao.js';
import ModeloPesquisa from './ModeloPesquisa.js';
import RespostaPesquisa from './RespostaPesquisa.js';
import InstagramAccount from './InstagramAccount.js';
import InstagramPost from './InstagramPost.js';
import InstagramEngagement from './InstagramEngagement.js';


// 1. Role & Usuario
Role.hasMany(Usuario, { foreignKey: 'roleId', as: 'usuarios' });
Usuario.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });

// 2. Usuario Associations
Usuario.hasMany(Notificacao, { foreignKey: 'usuarioId', as: 'notificacoes' });
Usuario.hasMany(Demanda, { foreignKey: 'usuarioCadastroId', as: 'demandasCadastradas' });
Usuario.hasMany(Demanda, { foreignKey: 'usuarioResponsavelId', as: 'demandasResponsaveis' });
Usuario.hasMany(Evento, { foreignKey: 'responsavelId', as: 'eventosResponsaveis' });
Usuario.hasMany(Tarefa, { foreignKey: 'responsavelId', as: 'tarefasResponsaveis' });
Usuario.hasMany(Eleitor, { foreignKey: 'usuarioCadastroId', as: 'eleitoresCadastrados' });
Usuario.hasMany(AuditLog, { foreignKey: 'usuarioId', as: 'logs' });

// 3. Regiao Associations
Regiao.hasMany(Apoiador, { foreignKey: 'regiaoId', as: 'apoiadores' });
Regiao.hasMany(Demanda, { foreignKey: 'regiaoId', as: 'demandas' });
Regiao.hasMany(Evento, { foreignKey: 'regiaoId', as: 'eventos' });
Regiao.hasMany(Tarefa, { foreignKey: 'regiaoId', as: 'tarefas' });
Regiao.hasMany(Eleitor, { foreignKey: 'regiaoId', as: 'eleitores' });
Regiao.belongsTo(Usuario, { foreignKey: 'responsavelId', as: 'responsavel' });
Regiao.belongsTo(Regiao, { foreignKey: 'coordenacaoId', as: 'coordenacao' });
Regiao.hasMany(Regiao, { foreignKey: 'coordenacaoId', as: 'subRegioes' });

// 4. Apoiador Associations
Apoiador.belongsTo(Apoiador, { as: 'pai', foreignKey: 'apoiadorPaiId' });
Apoiador.hasMany(Apoiador, { as: 'indicados', foreignKey: 'apoiadorPaiId' });
Apoiador.belongsTo(Regiao, { foreignKey: 'regiaoId', as: 'regiao' });
Apoiador.hasMany(Demanda, { foreignKey: 'apoiadorSolicitanteId', as: 'demandas' });
Apoiador.hasMany(Tarefa, { foreignKey: 'apoiadorId', as: 'tarefas' });
Apoiador.belongsTo(Usuario, { as: 'cadastradoPor', foreignKey: 'usuarioCadastroId' });

// 5. Demanda Associations
Demanda.belongsTo(Usuario, { as: 'cadastradoPor', foreignKey: 'usuarioCadastroId' });
Demanda.belongsTo(Apoiador, { as: 'solicitante', foreignKey: 'apoiadorSolicitanteId' });
Demanda.belongsTo(Usuario, { as: 'responsavel', foreignKey: 'usuarioResponsavelId' });
Demanda.belongsTo(Regiao, { as: 'regiao', foreignKey: 'regiaoId' });

// 6. Evento Associations
Evento.belongsTo(Usuario, { as: 'responsavel', foreignKey: 'responsavelId' });
Evento.belongsTo(Usuario, { as: 'organizadorResponsavel', foreignKey: 'responsavelId' });
Evento.belongsTo(Usuario, { as: 'usuarioCriador', foreignKey: 'responsavelId' });
Evento.belongsTo(Regiao, { as: 'regiao', foreignKey: 'regiaoId' });
Evento.hasMany(Tarefa, { foreignKey: 'eventoId', as: 'tarefas' });

// 7. Tarefa Associations
Tarefa.belongsTo(Usuario, { as: 'responsavel', foreignKey: 'responsavelId' });
Tarefa.belongsTo(Evento, { as: 'evento', foreignKey: 'eventoId' });
Tarefa.belongsTo(Apoiador, { as: 'apoiador', foreignKey: 'apoiadorId' });
Tarefa.belongsTo(Regiao, { as: 'regiao', foreignKey: 'regiaoId' });

// 8. Notificacao Associations
Notificacao.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' });

// 9. Pesquisa & PesquisaResultado
Pesquisa.hasMany(PesquisaResultado, { foreignKey: 'pesquisaId', as: 'resultados' });
PesquisaResultado.belongsTo(Pesquisa, { foreignKey: 'pesquisaId', as: 'pesquisa' });

// 10. Eleitor Associations
Eleitor.belongsTo(Regiao, { foreignKey: 'regiaoId', as: 'regiao' });
Eleitor.belongsTo(Usuario, { foreignKey: 'usuarioCadastroId', as: 'cadastradoPor' });
Eleitor.belongsTo(Apoiador, { foreignKey: 'apoiadorId', as: 'apoiadorVoluntario' });
Apoiador.hasMany(Eleitor, { foreignKey: 'apoiadorId', as: 'eleitores' });

// 11. Doador & Contribuicao
Doador.hasMany(Contribuicao, { foreignKey: 'doadorId', as: 'contribuicoes' });
Contribuicao.belongsTo(Doador, { foreignKey: 'doadorId', as: 'doador' });

Doador.belongsTo(Apoiador, { foreignKey: 'apoiadorId', as: 'apoiadorVoluntario' });
Apoiador.hasMany(Doador, { foreignKey: 'apoiadorId', as: 'doadores' });

// 12. Pesquisa Models (com ModeloPesquisa e RespostaPesquisa)
Pesquisa.hasMany(RespostaPesquisa, { foreignKey: 'pesquisaId', as: 'respostasPesquisa' });
RespostaPesquisa.belongsTo(Pesquisa, { foreignKey: 'pesquisaId', as: 'pesquisa' });

ModeloPesquisa.hasMany(RespostaPesquisa, { foreignKey: 'modeloPesquisaId', as: 'respostas' });
RespostaPesquisa.belongsTo(ModeloPesquisa, { foreignKey: 'modeloPesquisaId', as: 'modelo' });

// 13. Instagram Associations
InstagramPost.belongsTo(Usuario, { as: 'autor', foreignKey: 'createdBy' });
InstagramPost.hasMany(InstagramEngagement, { foreignKey: 'postId', as: 'engajamentos' });
InstagramEngagement.belongsTo(InstagramPost, { foreignKey: 'postId', as: 'post' });

Apoiador.hasMany(InstagramEngagement, { foreignKey: 'matchedId', constraints: false, as: 'instagramInteracoes' });
InstagramEngagement.belongsTo(Apoiador, { foreignKey: 'matchedId', constraints: false, as: 'apoiador' });


export {
  sequelize,
  Op,
  fn,
  col,
  literal,
  QueryTypes,
  Usuario,
  Role,
  Apoiador,
  Demanda,
  Evento,
  Tarefa,
  Regiao,
  Notificacao,
  DossiePolitico,
  PropostasCidade,
  Pesquisa,
  PesquisaResultado,
  Eleitor,
  AuditLog,
  Doador,
  Contribuicao,
  ModeloPesquisa,
  RespostaPesquisa,
  InstagramAccount,
  InstagramPost,
  InstagramEngagement
};