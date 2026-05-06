import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface DossiePoliticoAttributes {
  id: string;
  nomePolitico: string;
  cpf: string | null;
  noticiasPositivas: any; // Armazenar JSON de notícias
  noticiasNegativas: any; // Armazenar JSON de notícias
  bensDeclarados: any; // Armazenar JSON de bens do TSE / Portal
  processos: any; // Resumo ou JSON de processos encontrados
  resumoIA: string | null; // O texto de resumo gerado pela IA (Gemini)
  createdAt?: Date;
  updatedAt?: Date;
}

interface DossiePoliticoCreationAttributes extends Optional<DossiePoliticoAttributes, 'id' | 'cpf' | 'noticiasPositivas' | 'noticiasNegativas' | 'bensDeclarados' | 'processos' | 'resumoIA'> {}

class DossiePolitico extends Model<DossiePoliticoAttributes, DossiePoliticoCreationAttributes> implements DossiePoliticoAttributes {
  declare id: string;
  declare nomePolitico: string;
  declare cpf: string | null;
  declare noticiasPositivas: any;
  declare noticiasNegativas: any;
  declare bensDeclarados: any;
  declare processos: any;
  declare resumoIA: string | null;
  declare createdAt: Date;
  declare updatedAt: Date;
}

DossiePolitico.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    nomePolitico: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    cpf: {
      type: DataTypes.STRING(14),
      allowNull: true,
    },
    noticiasPositivas: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },
    noticiasNegativas: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },
    bensDeclarados: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },
    processos: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },
    resumoIA: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'dossies_politicos',
    timestamps: true,
    underscored: true,
  }
);

export default DossiePolitico;
