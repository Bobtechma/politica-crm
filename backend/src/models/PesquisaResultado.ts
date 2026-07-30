import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

class PesquisaResultado extends Model {
  public id!: number;
  public pesquisaId!: number;
  public nomeCandidato!: string;
  public porcentagem!: number;
  public eNossoCandidato!: boolean;
  public pesquisa?: any;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

PesquisaResultado.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    pesquisaId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'pesquisas',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    nomeCandidato: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    porcentagem: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
    },
    eNossoCandidato: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    tableName: 'pesquisas_resultados',
    timestamps: true,
    underscored: true,
  }
);

export default PesquisaResultado;
