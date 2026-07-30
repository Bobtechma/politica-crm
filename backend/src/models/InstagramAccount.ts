import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface InstagramAccountAttributes {
  id: string;
  igUserId: string;
  username: string;
  name: string | null;
  accessToken: string;
  tokenExpires: Date;
  pageId: string | null;
  profilePicture: string | null;
  isActive: boolean;
  connectedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface InstagramAccountCreationAttributes extends Optional<InstagramAccountAttributes, 'id' | 'name' | 'pageId' | 'profilePicture' | 'isActive' | 'connectedAt'> {}

class InstagramAccount extends Model<InstagramAccountAttributes, InstagramAccountCreationAttributes> implements InstagramAccountAttributes {
  declare id: string;
  declare igUserId: string;
  declare username: string;
  declare name: string | null;
  declare accessToken: string;
  declare tokenExpires: Date;
  declare pageId: string | null;
  declare profilePicture: string | null;
  declare isActive: boolean;
  declare connectedAt: Date;
  declare createdAt: Date;
  declare updatedAt: Date;
}

InstagramAccount.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    igUserId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      field: 'ig_user_id',
    },
    username: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    accessToken: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'access_token',
    },
    tokenExpires: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'token_expires',
    },
    pageId: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'page_id',
    },
    profilePicture: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'profile_picture',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active',
    },
    connectedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'connected_at',
    },
  },
  {
    sequelize,
    tableName: 'instagram_accounts',
    timestamps: true,
    underscored: true,
  }
);

export default InstagramAccount;
