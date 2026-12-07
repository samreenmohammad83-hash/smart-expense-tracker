import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../db';
import { asyncHandler, AuthRequest, auth } from '../middleware';

const router = Router();
const registerSchema = z.object({ email: z.string().email(), password: z.string().min(8), name: z.string().min(2), currency: z.enum(['INR','USD','EUR','GBP']).default('INR') });
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
const defaults = [
  ['Food','EXPENSE','utensils'], ['Transport','EXPENSE','car'], ['Shopping','EXPENSE','shopping-bag'],
  ['Housing','EXPENSE','house'], ['Utilities','EXPENSE','zap'], ['Entertainment','EXPENSE','clapperboard'],
  ['Salary','INCOME','wallet'], ['Freelance','INCOME','laptop']
] as const;
function tokenFor(id: string) { return jwt.sign({}, process.env.JWT_SECRET || 'dev-secret', { subject: id, expiresIn: '7d' }); }
router.post('/register', asyncHandler(async (req, res) => {
  const data = registerSchema.parse(req.body);
  const user = await prisma.user.create({ data: { ...data, password: await bcrypt.hash(data.password, 10) } });
  await prisma.category.createMany({ data: defaults.map(([name,type,icon]) => ({ userId: user.id, name, type, icon })) });
  res.status(201).json({ token: tokenFor(user.id), user: { id: user.id, email: user.email, name: user.name, currency: user.currency } });
}));
router.post('/login', asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user || !(await bcrypt.compare(data.password, user.password))) return res.status(401).json({ error: 'Invalid email or password' });
  res.json({ token: tokenFor(user.id), user: { id: user.id, email: user.email, name: user.name, currency: user.currency } });
}));
router.get('/me', auth, asyncHandler(async (req: AuthRequest, res) => {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.userId }, select: { id: true, email: true, name: true, currency: true, createdAt: true } });
  res.json({ user });
}));
export default router;
