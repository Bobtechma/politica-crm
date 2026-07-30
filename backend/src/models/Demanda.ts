import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface DemandaAttributes {
  id: string;
  titulo: string;
  descricao: string | null;
  categoria: string;
  subcategoria: string | null;
  latitude: number | null;
  longitude: number | null;
  enderecoCompleto: string | null;
  bairro: string | null;
  regiaoId: string | null;
  status: string;
  prioridade: string;
  usuarioCadastroId: string | null;
  apoiadorSolicitanteId: string | null;
  usuarioResponsavelId: string | null;
  dataResolucao: Date | null;
  historicoStatus: any[];
  createdAt?: Date;
  updatedAt?: Date;
}

interface DemandaCreationAttributes extends Optional<DemandaAttributes, 'id' | 'descricao' | 'subcategoria' | 'latitude' | 'longitude' | 'enderecoCompleto' | 'bairro' | 'regiaoId' | 'status' | 'prioridade' | 'usuarioCadastroId' | 'apoiadorSolicitanteId' | 'usuarioResponsavelId' | 'dataResolucao' | 'historicoStatus'> {}

class Demanda extends Model<DemandaAttributes, DemandaCreationAttributes> implements DemandaAttributes {
  declare id: string;
  declare titulo: string;
  declare descricao: string | null;
  declare categoria: string;
  declare subcategoria: string | null;
  declare latitude: number | null;
  declare longitude: number | null;
  declare enderecoCompleto: string | null;
  declare bairro: string | null;
  declare regiaoId: string | null;
  declare status: string;
  declare prioridade: string;
  declare usuarioCadastroId: string | null;
  declare apoiadorSolicitanteId: string | null;
  declare usuarioResponsavelId: string | null;
  declare dataResolucao: Date | null;
  declare historicoStatus: any[];
  declare createdAt: Date;
  declare updatedAt: Date;
}

Demanda.init(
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
    categoria: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    subcategoria: {
      type: DataTypes.STRING(100),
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
    bairro: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    regiaoId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'regioes', key: 'id' },
    },
    status: {
      type: DataTypes.STRING(20),
      defaultValue: 'ABERTA',
    },
    prioridade: {
      type: DataTypes.STRING(20),
      defaultValue: 'MEDIA',
    },
    usuarioCadastroId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'usuarios', key: 'id' },
    },
    apoiadorSolicitanteId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'apoiadores', key: 'id' },
    },
    usuarioResponsavelId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'usuarios', key: 'id' },
    },
    dataResolucao: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    historicoStatus: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },
  },
  {
    sequelize,
    tableName: 'demandas',
    timestamps: true,
    underscored: true,
  }
);

export default Demanda;
