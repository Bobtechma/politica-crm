import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface PropostasCidadeAttributes {
  id: string;
  nomeCidade: string;
  codigoIbge: string | null;
  dadosEstatisticos: any; // Armazenar JSON com os dados recuperados do IBGE
  propostasIA: any; // As propostas geradas pela IA em formato JSON
  createdAt?: Date;
  updatedAt?: Date;
}

interface PropostasCidadeCreationAttributes extends Optional<PropostasCidadeAttributes, 'id' | 'codigoIbge' | 'dadosEstatisticos' | 'propostasIA'> {}

class PropostasCidade extends Model<PropostasCidadeAttributes, PropostasCidadeCreationAttributes> implements PropostasCidadeAttributes {
  declare id: string;
  declare nomeCidade: string;
  declare codigoIbge: string | null;
  declare dadosEstatisticos: any;
  declare propostasIA: any;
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
  },
  {
    sequelize,
    tableName: 'propostas_cidade',
    timestamps: true,
    underscored: true,
  }
);

export default PropostasCidade;
