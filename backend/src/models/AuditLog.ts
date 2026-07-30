import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

class AuditLog extends Model {
  public id!: string;
  public action!: string; // CREATE, UPDATE, DELETE, LOGIN
  public table!: string;
  public recordId!: string | null;
  public oldData!: any | null;
  public newData!: any | null;
  public usuarioId!: string | null;
  public readonly createdAt!: Date;
}

AuditLog.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    action: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    table: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    recordId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    oldData: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    newData: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    usuarioId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'AuditLog',
    tableName: 'audit_logs',
    underscored: true,
    updatedAt: false, // Audit logs are immutable
  }
);

export default AuditLog;
