import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface PostVersionAttributes {
  id: string;
  postId: string;
  authorId: string;
  title: string;
  excerpt: string | null;
  content: object;
  plainTextContent: string | null;
  search_vector?: any;
  versionNumber: number;
  createdAt?: Date;
}

interface PostVersionCreationAttributes
  extends Optional<PostVersionAttributes, 'id' | 'excerpt' | 'plainTextContent' | 'search_vector'> {}

class PostVersion
  extends Model<PostVersionAttributes, PostVersionCreationAttributes>
  implements PostVersionAttributes {
  public id!: string;
  public postId!: string;
  public authorId!: string;
  public title!: string;
  public excerpt!: string | null;
  public content!: object;
  public plainTextContent!: string | null;
  public search_vector!: any;
  public versionNumber!: number;
  public readonly createdAt!: Date;
}

PostVersion.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    postId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'posts', key: 'id' },
    },
    authorId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'authors', key: 'id' },
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    excerpt: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    content: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    plainTextContent: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    search_vector: {
      type: DataTypes.TSVECTOR,
      allowNull: true,
    },
    versionNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'post_versions',
    modelName: 'PostVersion',
    updatedAt: false, // versions are immutable — no updatedAt
  }
);

export default PostVersion;
