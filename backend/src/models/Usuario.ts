import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';
import bcrypt from 'bcryptjs';
import Role from './Role.js';

interface UsuarioAttributes {
  id: string;
  email: string;
  senhaHash: string;
  nomeCompleto: string;
  cpf: string | null;
  telefone: string | null;
  roleId: string | null;
  fotoUrl: string | null;
  ativo: boolean;
  ultimoLogin: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
  role?: Role;
}

interface UsuarioCreationAttributes extends Optional<UsuarioAttributes, 'id' | 'cpf' | 'telefone' | 'roleId' | 'fotoUrl' | 'ativo' | 'ultimoLogin'> {}

class Usuario extends Model<UsuarioAttributes, UsuarioCreationAttributes> implements UsuarioAttributes {
  declare id: string;
  declare email: string;
  declare senhaHash: string;
  declare nomeCompleto: string;
  declare cpf: string | null;
  declare telefone: string | null;
  declare roleId: string | null;
  declare fotoUrl: string | null;
  declare ativo: boolean;
  declare ultimoLogin: Date | null;
  declare createdAt: Date;
  declare updatedAt: Date;
  declare role?: Role;

  async comparePassword(senha: string): Promise<boolean> {
    return bcrypt.compare(senha, this.senhaHash);
  }
}

Usuario.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    senhaHash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    nomeCompleto: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    cpf: {
      type: DataTypes.STRING(14),
      allowNull: true,
      unique: true,
    },
    telefone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    roleId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'roles', key: 'id' },
    },
    fotoUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    ativo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    ultimoLogin: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'usuarios',
    timestamps: true,
    underscored: true,
    hooks: {
      beforeCreate: async (usuario: Usuario) => {
        if (usuario.senhaHash) {
          usuario.senhaHash = await bcrypt.hash(usuario.senhaHash, 12);
        }
      },
      beforeUpdate: async (usuario: Usuario) => {
        if (usuario.changed('senhaHash')) {
          usuario.senhaHash = await bcrypt.hash(usuario.senhaHash, 12);
        }
      },
    },
  }
);

export default Usuario;
