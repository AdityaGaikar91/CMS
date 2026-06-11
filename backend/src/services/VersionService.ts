import sequelize from '../config/database';
import { postVersionRepository } from '../repositories/PostVersionRepository';
import { postRepository } from '../repositories/PostRepository';

export class VersionService {
  async createVersion(
    postId: string,
    authorId: string,
    data: { title: string; excerpt: string | null; content: object }
  ) {
    const post = await postRepository.findById(postId);
    if (!post) throw new Error('Post not found');
    if (post.authorId !== authorId) throw new Error('Forbidden');

    const transaction = await sequelize.transaction();
    try {
      const versionNumber = await postVersionRepository.getNextVersionNumber(postId, transaction);
      
      const version = await postVersionRepository.createVersion(
        {
          postId,
          authorId,
          title: data.title,
          excerpt: data.excerpt,
          content: data.content,
          versionNumber,
        },
        transaction
      );

      await post.update(
        { 
          currentVersionId: version.id,
          updatedAt: new Date(),
        }, 
        { transaction }
      );

      await transaction.commit();
      return {
        postId: version.postId,
        versionId: version.id,
        versionNumber: version.versionNumber,
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getVersionHistory(postId: string, userId?: string) {
    const post = await postRepository.findById(postId);
    if (!post) throw new Error('Post not found');

    if (post.status === 'draft' && post.authorId !== userId) {
      throw new Error('Forbidden');
    }

    const versions = await postVersionRepository.getVersionsForPost(postId);
    return versions.map(v => ({
      id: v.id,
      versionNumber: v.versionNumber,
      title: v.title,
      createdAt: v.createdAt,
      author: (v as any).author,
    }));
  }

  async getVersion(postId: string, versionId: string, userId?: string) {
    const post = await postRepository.findById(postId);
    if (!post) throw new Error('Post not found');

    if (post.status === 'draft' && post.authorId !== userId) {
      throw new Error('Forbidden');
    }

    const version = await postVersionRepository.getVersionById(versionId);
    if (!version || version.postId !== postId) {
      throw new Error('Version not found');
    }

    return {
      id: version.id,
      versionNumber: version.versionNumber,
      title: version.title,
      excerpt: version.excerpt,
      content: version.content,
      createdAt: version.createdAt,
    };
  }

  async restoreVersion(postId: string, versionId: string, authorId: string) {
    const post = await postRepository.findById(postId);
    if (!post) throw new Error('Post not found');
    if (post.authorId !== authorId) throw new Error('Forbidden');

    const sourceVersion = await postVersionRepository.getVersionById(versionId);
    if (!sourceVersion || sourceVersion.postId !== postId) {
      throw new Error('Version not found');
    }

    const transaction = await sequelize.transaction();
    try {
      const versionNumber = await postVersionRepository.getNextVersionNumber(postId, transaction);
      
      const newVersion = await postVersionRepository.createVersion(
        {
          postId,
          authorId,
          title: sourceVersion.title,
          excerpt: sourceVersion.excerpt,
          content: sourceVersion.content,
          versionNumber,
        },
        transaction
      );

      await post.update(
        { 
          currentVersionId: newVersion.id,
          updatedAt: new Date(),
        }, 
        { transaction }
      );

      await transaction.commit();
      return {
        postId: newVersion.postId,
        versionId: newVersion.id,
        versionNumber: newVersion.versionNumber,
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

export const versionService = new VersionService();
