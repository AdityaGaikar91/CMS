import { Transaction } from 'sequelize';
import { PostVersion, Author } from '../models';
import { extractPlainTextFromTiptap } from '../utils/tiptap';
import sequelize from '../config/database';

export class PostVersionRepository {
  async createVersion(
    data: {
      postId: string;
      authorId: string;
      title: string;
      excerpt: string | null;
      content: object;
      versionNumber: number;
    },
    transaction?: Transaction
  ): Promise<PostVersion> {
    const plainTextContent = extractPlainTextFromTiptap(data.content);

    const version = await PostVersion.create({
      ...data,
      plainTextContent,
    }, { transaction });

    // Update the search_vector
    await sequelize.query(`
      UPDATE post_versions
      SET search_vector = (
        setweight(to_tsvector('english', COALESCE(:title, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(:excerpt, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(:plainText, '')), 'C')
      )
      WHERE id = :id
    `, {
      replacements: {
        title: data.title,
        excerpt: data.excerpt || '',
        plainText: plainTextContent || '',
        id: version.id,
      },
      transaction,
    });

    return version;
  }

  async getLatestVersion(postId: string): Promise<PostVersion | null> {
    return PostVersion.findOne({
      where: { postId },
      order: [['versionNumber', 'DESC']],
    });
  }

  async getVersionById(id: string): Promise<PostVersion | null> {
    return PostVersion.findByPk(id, {
      include: [{ model: Author, as: 'author', attributes: ['id', 'name'] }]
    });
  }

  async getVersionsForPost(postId: string): Promise<PostVersion[]> {
    return PostVersion.findAll({
      where: { postId },
      order: [['versionNumber', 'DESC']],
      include: [{ model: Author, as: 'author', attributes: ['id', 'name'] }]
    });
  }

  async getNextVersionNumber(postId: string, transaction?: Transaction): Promise<number> {
    const latest = await PostVersion.findOne({
      where: { postId },
      order: [['versionNumber', 'DESC']],
      transaction,
    });
    return latest ? latest.versionNumber + 1 : 1;
  }
}

export const postVersionRepository = new PostVersionRepository();
