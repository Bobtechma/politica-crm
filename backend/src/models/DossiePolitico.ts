import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface DossiePoliticoAttributes {
  id: string;
  nomePolitico: string;
  cpf: string | null;
  noticiasPositivas: any;
  noticiasNegativas: any;
  bensDeclarados: any;
  processos: any;
  resumoIA: string | null;
  versao: number;
  confidence_score: number | null;
  fontes: any;
  gerado_em: Date | null;
  prompt_utilizado: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface DossiePoliticoCreationAttributes extends Optional<DossiePoliticoAttributes, 'id' | 'cpf' | 'noticiasPositivas' | 'noticiasNegativas' | 'bensDeclarados' | 'processos' | 'resumoIA' | 'versao' | 'confidence_score' | 'fontes' | 'gerado_em' | 'prompt_utilizado'> {}

class DossiePolitico extends Model<DossiePoliticoAttributes, DossiePoliticoCreationAttributes> implements DossiePoliticoAttributes {
  declare id: string;
  declare nomePolitico: string;
  declare cpf: string | null;
  declare noticiasPositivas: any;
  declare noticiasNegativas: any;
  declare bensDeclarados: any;
  declare processos: any;
  declare resumoIA: string | null;
  declare versao: number;
  declare confidence_score: number | null;
  declare fontes: any;
  declare gerado_em: Date | null;
  declare prompt_utilizado: string | null;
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
    versao: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      allowNull: false,
    },
    confidence_score: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
    },
    fontes: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },
    gerado_em: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    prompt_utilizado: {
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
