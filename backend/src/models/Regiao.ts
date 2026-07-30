import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface RegiaoAttributes {
  id: string;
  nome: string;
  tipo: string;
  coordenacaoId: string | null;
  responsavelId: string | null;
  latitude: number | null;
  longitude: number | null;
  poligono: object | null;
  cor: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface RegiaoCreationAttributes extends Optional<RegiaoAttributes, 'id' | 'coordenacaoId' | 'responsavelId'> {}

class Regiao extends Model<RegiaoAttributes, RegiaoCreationAttributes> implements RegiaoAttributes {
  declare id: string;
  declare nome: string;
  declare tipo: string;
  declare coordenacaoId: string | null;
  declare responsavelId: string | null;
  declare latitude: number | null;
  declare longitude: number | null;
  declare poligono: object | null;
  declare cor: string | null;
  declare createdAt: Date;
  declare updatedAt: Date;
}

Regiao.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    nome: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    tipo: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    coordenacaoId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'regioes', key: 'id' },
    },
    responsavelId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'usuarios', key: 'id' },
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true,
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true,
    },
    poligono: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    cor: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'regioes',
    timestamps: true,
    underscored: true,
  }
);

export default Regiao;
