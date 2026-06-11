import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { authorRepository } from '../repositories/AuthorRepository';
import { RegisterInput, LoginInput } from '../validators/authValidator';

export class AuthService {
  private generateToken(authorId: string): string {
    return jwt.sign({ authorId }, process.env.JWT_SECRET!, { expiresIn: '7d' });
  }

  async register(data: RegisterInput) {
    const existing = await authorRepository.findByEmail(data.email);
    if (existing) {
      throw new Error('Email already registered');
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const author = await authorRepository.create({
      name: data.name,
      email: data.email,
      passwordHash,
    });

    const token = this.generateToken(author.id);

    return {
      token,
      author: { id: author.id, name: author.name, email: author.email },
    };
  }

  async login(data: LoginInput) {
    const author = await authorRepository.findByEmail(data.email);
    if (!author) {
      throw new Error('Invalid credentials');
    }

    const valid = await bcrypt.compare(data.password, author.passwordHash);
    if (!valid) {
      throw new Error('Invalid credentials');
    }

    const token = this.generateToken(author.id);

    return {
      token,
      author: { id: author.id, name: author.name, email: author.email },
    };
  }
}

export const authService = new AuthService();
