import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface TarefaAttributes {
  id: string;
  titulo: string;
  descricao: string | null;
  eventoId: string | null;
  responsavelId: string;
  regiaoId: string | null;
  apoiadorId: string | null;
  status: string;
  prioridade: string;
  dataLimite: Date | null;
  dataConclusao: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface TarefaCreationAttributes extends Optional<TarefaAttributes, 'id' | 'descricao' | 'eventoId' | 'regiaoId' | 'apoiadorId' | 'status' | 'prioridade' | 'dataLimite' | 'dataConclusao'> {}

class Tarefa extends Model<TarefaAttributes, TarefaCreationAttributes> implements TarefaAttributes {
  declare id: string;
  declare titulo: string;
  declare descricao: string | null;
  declare eventoId: string | null;
  declare responsavelId: string;
  declare regiaoId: string | null;
  declare apoiadorId: string | null;
  declare status: string;
  declare prioridade: string;
  declare dataLimite: Date | null;
  declare dataConclusao: Date | null;
  declare createdAt: Date;
  declare updatedAt: Date;
}

Tarefa.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    titulo: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    descricao: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    eventoId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'eventos', key: 'id' },
    },
    responsavelId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'usuarios', key: 'id' },
    },
    regiaoId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'regioes', key: 'id' },
    },
    apoiadorId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'apoiadores', key: 'id' },
    },
    status: {
      type: DataTypes.STRING(20),
      defaultValue: 'PENDENTE',
    },
    prioridade: {
      type: DataTypes.STRING(20),
      defaultValue: 'MEDIA',
    },
    dataLimite: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    dataConclusao: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'tarefas',
    timestamps: true,
    underscored: true,
  }
);

export default Tarefa;
