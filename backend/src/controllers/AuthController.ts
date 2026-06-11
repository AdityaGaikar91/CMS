import { Request, Response } from 'express';
import { authService } from '../services/AuthService';
import { registerSchema, loginSchema } from '../validators/authValidator';

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const data = registerSchema.parse(req.body);
      const result = await authService.register(data);
      res.status(201).json(result);
    } catch (err: any) {
      if (err.name === 'ZodError') {
        res.status(400).json({ error: err.errors });
      } else if (err.message === 'Email already registered') {
        res.status(409).json({ error: err.message });
      } else {
        res.status(500).json({ error: 'Registration failed' });
      }
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const data = loginSchema.parse(req.body);
      const result = await authService.login(data);
      res.json(result);
    } catch (err: any) {
      if (err.name === 'ZodError') {
        res.status(400).json({ error: err.errors });
      } else if (err.message === 'Invalid credentials') {
        res.status(401).json({ error: err.message });
      } else {
        res.status(500).json({ error: 'Login failed' });
      }
    }
  }
}

export const authController = new AuthController();
