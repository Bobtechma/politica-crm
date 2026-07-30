import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface InstagramPostAttributes {
  id: string;
  igPostId: string | null;
  caption: string | null;
  imageUrl: string | null;
  status: 'draft' | 'scheduled' | 'published' | 'failed';
  scheduledFor: Date | null;
  publishedAt: Date | null;
  errorMessage: string | null;
  createdBy: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface InstagramPostCreationAttributes extends Optional<InstagramPostAttributes, 'id' | 'igPostId' | 'caption' | 'imageUrl' | 'status' | 'scheduledFor' | 'publishedAt' | 'errorMessage' | 'createdBy'> {}

class InstagramPost extends Model<InstagramPostAttributes, InstagramPostCreationAttributes> implements InstagramPostAttributes {
  declare id: string;
  declare igPostId: string | null;
  declare caption: string | null;
  declare imageUrl: string | null;
  declare status: 'draft' | 'scheduled' | 'published' | 'failed';
  declare scheduledFor: Date | null;
  declare publishedAt: Date | null;
  declare errorMessage: string | null;
  declare createdBy: string | null;
  declare createdAt: Date;
  declare updatedAt: Date;
}

InstagramPost.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    igPostId: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'ig_post_id',
    },
    caption: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    imageUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'image_url',
    },
    status: {
      type: DataTypes.STRING(20),
      defaultValue: 'draft',
      allowNull: false,
    },
    scheduledFor: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'scheduled_for',
    },
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'published_at',
    },
    errorMessage: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'error_message',
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'usuarios', key: 'id' },
      field: 'created_by',
    },
  },
  {
    sequelize,
    tableName: 'instagram_posts',
    timestamps: true,
    underscored: true,
  }
);

export default InstagramPost;
