import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface PropostasCidadeAttributes {
  id: string;
  nomeCidade: string;
  codigoIbge: string | null;
  dadosEstatisticos: any;
  propostasIA: any;
  versao: number;
  confidence_score: number | null;
  dados_frescos: any;
  gerado_em: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface PropostasCidadeCreationAttributes extends Optional<PropostasCidadeAttributes, 'id' | 'codigoIbge' | 'dadosEstatisticos' | 'propostasIA' | 'versao' | 'confidence_score' | 'dados_frescos' | 'gerado_em'> {}

class PropostasCidade extends Model<PropostasCidadeAttributes, PropostasCidadeCreationAttributes> implements PropostasCidadeAttributes {
  declare id: string;
  declare nomeCidade: string;
  declare codigoIbge: string | null;
  declare dadosEstatisticos: any;
  declare propostasIA: any;
  declare versao: number;
  declare confidence_score: number | null;
  declare dados_frescos: any;
  declare gerado_em: Date | null;
  declare createdAt: Date;
  declare updatedAt: Date;
}

PropostasCidade.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    nomeCidade: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    codigoIbge: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    dadosEstatisticos: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },
    propostasIA: {
      type: DataTypes.JSONB,
      defaultValue: [],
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
    dados_frescos: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },
    gerado_em: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'propostas_cidade',
    timestamps: true,
    underscored: true,
  }
);

export default PropostasCidade;
