import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

class Contribuicao extends Model {
  public id!: string;
  public valor!: number;
  public data!: Date;
  public metodo!: 'PIX' | 'CartÃ£o' | 'Boleto' | 'Dinheiro';
  public status!: 'Confirmado' | 'Pendente' | 'Cancelado';
  public doadorId!: string;
  public observacoes!: string | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Contribuicao.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    valor: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    data: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    metodo: {
      type: DataTypes.ENUM('PIX', 'CartÃ£o', 'Boleto', 'Dinheiro'),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('Confirmado', 'Pendente', 'Cancelado'),
      defaultValue: 'Confirmado',
    },
    doadorId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    observacoes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'Contribuicao',
    tableName: 'contribuicoes',
    underscored: true,
  }
);

export default Contribuicao;
