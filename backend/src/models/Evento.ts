import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface EventoAttributes {
  id: string;
  nome: string;
  descricao: string | null;
  dataInicio: Date;
  horaInicio: string;
  dataFim: Date | null;
  horaFim: string | null;
  localNome: string | null;
  latitude: number | null;
  longitude: number | null;
  enderecoCompleto: string | null;
  tipoEvento: string;
  importancia: string | null;
  regiaoId: string | null;
  responsavelId: string | null;
  status: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface EventoCreationAttributes extends Optional<EventoAttributes, 'id' | 'descricao' | 'dataFim' | 'horaFim' | 'localNome' | 'latitude' | 'longitude' | 'enderecoCompleto' | 'importancia' | 'regiaoId' | 'responsavelId' | 'status'> {}

class Evento extends Model<EventoAttributes, EventoCreationAttributes> implements EventoAttributes {
  declare id: string;
  declare nome: string;
  declare descricao: string | null;
  declare dataInicio: Date;
  declare horaInicio: string;
  declare dataFim: Date | null;
  declare horaFim: string | null;
  declare localNome: string | null;
  declare latitude: number | null;
  declare longitude: number | null;
  declare enderecoCompleto: string | null;
  declare tipoEvento: string;
  declare importancia: string | null;
  declare regiaoId: string | null;
  declare responsavelId: string | null;
  declare status: string;
  declare createdAt: Date;
  declare updatedAt: Date;
}

Evento.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    nome: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    descricao: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    dataInicio: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    horaInicio: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    dataFim: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    horaFim: {
      type: DataTypes.TIME,
      allowNull: true,
    },
    localNome: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true,
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true,
    },
    enderecoCompleto: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    tipoEvento: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    importancia: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    regiaoId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'regioes', key: 'id' },
    },
    responsavelId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'usuarios', key: 'id' },
    },
    status: {
      type: DataTypes.STRING(20),
      defaultValue: 'AGENDADO',
    },
  },
  {
    sequelize,
    tableName: 'eventos',
    timestamps: true,
    underscored: true,
  }
);

export default Evento;
