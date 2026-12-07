import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { asyncHandler, AuthRequest } from '../middleware';
const router = Router();
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const budgets = await prisma.budget.findMany({ where: { userId: req.userId }, include: { category: true }, orderBy: { createdAt: 'desc' } });
  const result = await Promise.all(budgets.map(async b => {
    const start = new Date(b.startOn);
    if (b.period === 'monthly') start.setDate(1); else start.setDate(start.getDate() - 6);
    const spend = await prisma.transaction.aggregate({ where: { userId: req.userId, type: 'EXPENSE', ...(b.categoryId ? { categoryId: b.categoryId } : {}), date: { gte: start } }, _sum: { amountBase: true } });
    const spent = Number(spend._sum.amountBase || 0), amount = Number(b.amount);
    return { ...b, spent, utilization: amount ? Math.round(spent / amount * 100) : 0 };
  }));
  res.json(result);
}));
router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = z.object({ categoryId: z.string().optional().nullable(), period: z.enum(['monthly','weekly']), amount: z.coerce.number().positive(), currency: z.enum(['INR','USD','EUR','GBP']).default('INR'), startOn: z.string().optional() }).parse(req.body);
  if (data.categoryId) await prisma.category.findFirstOrThrow({ where: { id: data.categoryId, userId: req.userId } });
  res.status(201).json(await prisma.budget.create({ data: { ...data, userId: req.userId!, startOn: data.startOn ? new Date(data.startOn) : new Date() } }));
}));
router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const item = await prisma.budget.findFirstOrThrow({ where: { id: String(req.params.id), userId: req.userId } });
  await prisma.budget.delete({ where: { id: item.id } }); res.json({ success: true });
}));
export default router;

