import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface PostAttributes {
  id: string;
  slug: string;
  status: 'draft' | 'published';
  authorId: string;
  currentVersionId: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface PostCreationAttributes extends Optional<PostAttributes, 'id' | 'status' | 'currentVersionId'> {}

class Post extends Model<PostAttributes, PostCreationAttributes>
  implements PostAttributes {
  public id!: string;
  public slug!: string;
  public status!: 'draft' | 'published';
  public authorId!: string;
  public currentVersionId!: string | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Post.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    slug: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    status: {
      type: DataTypes.ENUM('draft', 'published'),
      defaultValue: 'draft',
      allowNull: false,
    },
    authorId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'authors', key: 'id' },
    },
    currentVersionId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'posts',
    modelName: 'Post',
  }
);

export default Post;
