import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { asyncHandler, AuthRequest } from '../middleware';
const router = Router();
router.get('/', asyncHandler(async (req: AuthRequest, res) => res.json(await prisma.category.findMany({ where: { userId: req.userId }, orderBy: [{type:'asc'},{name:'asc'}] }))));
router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = z.object({ name: z.string().min(2), type: z.enum(['EXPENSE','INCOME']), icon: z.string().default('circle') }).parse(req.body);
  res.status(201).json(await prisma.category.create({ data: { ...data, userId: req.userId! } }));
}));
router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const item = await prisma.category.findFirstOrThrow({ where: { id: String(req.params.id), userId: req.userId } });
  await prisma.category.delete({ where: { id: item.id } }); res.json({ success: true });
}));
export default router;

