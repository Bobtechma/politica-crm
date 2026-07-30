import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

class RespostaPesquisa extends Model {
  public id!: number;
  public modeloPesquisaId!: number;
  public pesquisaId!: number;
  public respondentenome!: string;
  public telefone!: string | null;
  public email!: string | null;
  public regiao!: string | null;
  public respostas!: { questaoId: number; resposta: string | string[] | number }[];
  public dataResposta!: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

RespostaPesquisa.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    modeloPesquisaId: { type: DataTypes.INTEGER, allowNull: false },
    pesquisaId: { type: DataTypes.INTEGER, allowNull: false },
    respondentenome: { type: DataTypes.STRING, allowNull: false },
    telefone: { type: DataTypes.STRING(20), allowNull: true },
    email: { type: DataTypes.STRING(255), allowNull: true },
    regiao: { type: DataTypes.STRING(100), allowNull: true },
    respostas: { type: DataTypes.JSONB, defaultValue: [] },
    dataResposta: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { sequelize, tableName: 'respostas_pesquisa', timestamps: true, underscored: true }
);

export default RespostaPesquisa;
