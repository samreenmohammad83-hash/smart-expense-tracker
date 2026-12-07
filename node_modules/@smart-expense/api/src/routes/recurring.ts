import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { asyncHandler, AuthRequest } from '../middleware';
import { convertCurrency } from '../utils/fx';
import { runRecurringAndAlerts } from '../worker';
const router = Router();
router.get('/', asyncHandler(async (req: AuthRequest, res) => res.json(await prisma.recurringRule.findMany({ where: { userId: req.userId }, include: { category: true }, orderBy: { nextRun: 'asc' } }))));
router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = z.object({ pattern: z.string().regex(/^(monthly|weekly):[1-9][0-9]?$/), type: z.enum(['EXPENSE','INCOME']), amount: z.coerce.number().positive(), currency: z.enum(['INR','USD','EUR','GBP']), categoryId: z.string(), description: z.string().min(1), nextRun: z.string() }).parse(req.body);
  await prisma.category.findFirstOrThrow({ where: { id: data.categoryId, userId: req.userId, type: data.type } });
  res.status(201).json(await prisma.recurringRule.create({ data: { ...data, userId: req.userId!, nextRun: new Date(data.nextRun) } }));
}));
router.patch('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const data = z.object({ active: z.boolean() }).parse(req.body);
  const rule = await prisma.recurringRule.findFirstOrThrow({ where: { id: String(req.params.id), userId: req.userId } });
  res.json(await prisma.recurringRule.update({ where: { id: rule.id }, data }));
}));
router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const rule = await prisma.recurringRule.findFirstOrThrow({ where: { id: String(req.params.id), userId: req.userId } });
  await prisma.recurringRule.delete({ where: { id: rule.id } }); res.json({ success: true });
}));
router.post('/run-now', asyncHandler(async (req: AuthRequest, res) => {
  const result = await runRecurringAndAlerts(req.userId);
  res.json(result);
}));
export default router;

