import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface NotificacaoAttributes {
  id: string;
  usuarioId: string;
  tipo: string;
  titulo: string;
  mensagem: string;
  lida: boolean;
  link?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface NotificacaoCreationAttributes extends Optional<NotificacaoAttributes, 'id' | 'lida' | 'link'> {}

class Notificacao extends Model<NotificacaoAttributes, NotificacaoCreationAttributes> implements NotificacaoAttributes {
  declare id: string;
  declare usuarioId: string;
  declare tipo: string;
  declare titulo: string;
  declare mensagem: string;
  declare lida: boolean;
  declare link?: string;
  declare createdAt: Date;
  declare updatedAt: Date;
}

Notificacao.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    usuarioId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'usuarios', key: 'id' },
    },
    tipo: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'INFO',
    },
    titulo: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    mensagem: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    lida: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    link: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'notificacoes',
    timestamps: true,
    underscored: true,
  }
);

export default Notificacao;
