import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface InstagramEngagementAttributes {
  id: string;
  postId: string;
  igUserId: string;
  username: string | null;
  fullName: string | null;
  actionType: 'like' | 'comment' | 'mention';
  commentText: string | null;
  matchedType: 'apoiador' | 'eleitor' | 'lideranca' | 'desconhecido' | null;
  matchedId: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface InstagramEngagementCreationAttributes extends Optional<InstagramEngagementAttributes, 'id' | 'username' | 'fullName' | 'commentText' | 'matchedType' | 'matchedId'> {}

class InstagramEngagement extends Model<InstagramEngagementAttributes, InstagramEngagementCreationAttributes> implements InstagramEngagementAttributes {
  declare id: string;
  declare postId: string;
  declare igUserId: string;
  declare username: string | null;
  declare fullName: string | null;
  declare actionType: 'like' | 'comment' | 'mention';
  declare commentText: string | null;
  declare matchedType: 'apoiador' | 'eleitor' | 'lideranca' | 'desconhecido' | null;
  declare matchedId: string | null;
  declare createdAt: Date;
  declare updatedAt: Date;
}

InstagramEngagement.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    postId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'instagram_posts', key: 'id' },
      field: 'post_id',
    },
    igUserId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'ig_user_id',
    },
    username: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    fullName: {
      type: DataTypes.STRING(200),
      allowNull: true,
      field: 'full_name',
    },
    actionType: {
      type: DataTypes.STRING(20),
      allowNull: false,
      field: 'action_type',
    },
    commentText: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'comment_text',
    },
    matchedType: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'matched_type',
    },
    matchedId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'matched_id',
    },
  },
  {
    sequelize,
    tableName: 'instagram_engagements',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['post_id', 'ig_user_id', 'action_type'],
      },
    ],
  }
);

export default InstagramEngagement;
