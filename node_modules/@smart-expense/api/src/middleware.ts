import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

export interface AuthRequest extends Request { userId?: string }
export function auth(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret') as { sub: string };
    req.userId = payload.sub; next();
  } catch { return res.status(401).json({ error: 'Invalid or expired token' }); }
}
export function asyncHandler(fn: (req: AuthRequest, res: Response, next: NextFunction) => Promise<unknown>) {
  return (req: AuthRequest, res: Response, next: NextFunction) => Promise.resolve(fn(req, res, next)).catch(next);
}
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) return res.status(400).json({ error: 'Validation failed', details: err.flatten() });
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const status = err.code === 'P2025' ? 404 : err.code === 'P2002' ? 409 : 400;
    return res.status(status).json({ error: err.message, code: err.code });
  }
  if (err instanceof Error && err.message === 'Unsupported currency') return res.status(400).json({ error: err.message });
  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
}
