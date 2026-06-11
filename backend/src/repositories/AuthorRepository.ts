import { Author } from '../models';

export class AuthorRepository {
  async findByEmail(email: string): Promise<Author | null> {
    return Author.findOne({ where: { email } });
  }

  async create(data: { name: string; email: string; passwordHash: string }): Promise<Author> {
    return Author.create(data);
  }
}

export const authorRepository = new AuthorRepository();
