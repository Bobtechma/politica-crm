import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';

class Pesquisa extends Model {
  public id!: number;
  public titulo!: string;
  public dataRealizacao!: Date;
  public metodologia!: string;
  public amostragem!: number;
  public margemErro!: number;
  public nivelConfianca!: number;
  public contratante!: string;
  public ativo!: boolean;
  public resultados?: any[];

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Pesquisa.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    titulo: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    dataRealizacao: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    metodologia: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    amostragem: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    margemErro: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    nivelConfianca: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    contratante: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    ativo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'pesquisas',
    timestamps: true,
    underscored: true,
  }
);

export default Pesquisa;
