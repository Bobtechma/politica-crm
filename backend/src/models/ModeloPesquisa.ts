import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

class ModeloPesquisa extends Model {
  public id!: number;
  public titulo!: string;
  public descricao!: string | null;
  public tipo!: 'WHATSAPP' | 'EMAIL' | 'PRESENCIAL';
  public questoes!: { id: number; pergunta: string; tipo: 'unica' | 'multipla' | 'escala' | 'texto'; opcoes?: string[] }[];
  public ativo!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

ModeloPesquisa.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    titulo: { type: DataTypes.STRING, allowNull: false },
    descricao: { type: DataTypes.TEXT, allowNull: true },
    tipo: { type: DataTypes.ENUM('WHATSAPP', 'EMAIL', 'PRESENCIAL'), defaultValue: 'PRESENCIAL' },
    questoes: { type: DataTypes.JSONB, defaultValue: [] },
    ativo: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  { sequelize, tableName: 'modelos_pesquisa', timestamps: true, underscored: true }
);

export default ModeloPesquisa;
