import { Post, PostVersion, Author } from '../models';
import sequelize from '../config/database';

export class PostRepository {
  async findAllPublished(): Promise<Post[]> {
    return Post.findAll({
      where: { status: 'published' },
      include: [
        { model: Author, as: 'author', attributes: ['id', 'name'] },
        { model: PostVersion, as: 'currentVersion' }
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  async findBySlug(slug: string): Promise<Post | null> {
    return Post.findOne({
      where: { slug },
      include: [
        { model: Author, as: 'author', attributes: ['id', 'name'] },
        { model: PostVersion, as: 'currentVersion' }
      ],
    });
  }

  async findById(id: string): Promise<Post | null> {
    return Post.findByPk(id, {
      include: [
        { model: PostVersion, as: 'currentVersion' }
      ]
    });
  }

  async findBySlugBase(slug: string): Promise<Post | null> {
    return Post.findOne({ where: { slug } });
  }

  async createWithVersion(
    postData: { slug: string; authorId: string },
    versionData: { title: string; excerpt: string | null; content: object; versionNumber: number }
  ): Promise<{ post: Post; version: PostVersion }> {
    const transaction = await sequelize.transaction();
    try {
      const post = await Post.create(postData, { transaction });
      
      const version = await PostVersion.create({
        ...versionData,
        postId: post.id,
        authorId: post.authorId,
      }, { transaction });

      await post.update({ currentVersionId: version.id }, { transaction });

      await transaction.commit();
      return { post, version };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async addVersion(
    post: Post,
    versionData: { title: string; excerpt: string | null; content: object; versionNumber: number }
  ): Promise<PostVersion> {
    const transaction = await sequelize.transaction();
    try {
      const version = await PostVersion.create({
        ...versionData,
        postId: post.id,
        authorId: post.authorId,
      }, { transaction });

      await post.update({ 
        currentVersionId: version.id,
        updatedAt: new Date()
      }, { transaction });

      await transaction.commit();
      return version;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updateStatus(post: Post, status: 'draft' | 'published'): Promise<Post> {
    return post.update({ status });
  }

  async delete(post: Post): Promise<void> {
    const transaction = await sequelize.transaction();
    try {
      // Unlink currentVersion to avoid foreign key issues during deletion
      await post.update({ currentVersionId: null }, { transaction });
      await PostVersion.destroy({ where: { postId: post.id }, transaction });
      await post.destroy({ transaction });
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

export const postRepository = new PostRepository();
