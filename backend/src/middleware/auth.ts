import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  authorId?: string;
}

interface JwtPayload {
  authorId: string;
}

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.split(' ')[1];
}

// Hard gate — 401 if no valid JWT
export const requireAuth = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    req.authorId = payload.authorId;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Soft gate — attaches authorId if valid JWT present, continues either way
export const optionalAuth = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const token = extractToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
      req.authorId = payload.authorId;
    } catch {
      // invalid token — just ignore it, treat as unauthenticated
    }
  }
  next();
};
