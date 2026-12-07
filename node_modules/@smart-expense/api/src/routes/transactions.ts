import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { asyncHandler, AuthRequest } from '../middleware';
import { convertCurrency } from '../utils/fx';
import { categorize } from '../utils/categorize';
const router = Router();
const schema = z.object({
  type: z.enum(['EXPENSE','INCOME']), amount: z.coerce.number().positive(), currency: z.enum(['INR','USD','EUR','GBP']).default('INR'),
  description: z.string().min(1).max(250), date: z.string().or(z.date()), categoryId: z.string().optional().nullable(),
  source: z.enum(['manual','csv','ocr']).default('manual')
});
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const page = Math.max(1, Number(req.query.page) || 1), size = Math.min(100, Math.max(1, Number(req.query.size) || 10));
  const where: any = { userId: req.userId };
  if (req.query.categoryId) where.categoryId = String(req.query.categoryId);
  if (req.query.search) where.description = { contains: String(req.query.search), mode: 'insensitive' };
  const [items,total] = await Promise.all([
    prisma.transaction.findMany({ where, include: { category: true }, orderBy: { date: 'desc' }, skip: (page-1)*size, take: size }),
    prisma.transaction.count({ where })
  ]);
  res.json({ items, total, page, size, pages: Math.ceil(total/size) });
}));
router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = schema.parse(req.body);
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.userId } });
  const categories = await prisma.category.findMany({ where: { userId: req.userId } });
  const categoryId = data.categoryId || categorize(data.description, data.type, categories);
  if (!categoryId || !categories.some(c => c.id === categoryId && c.type === data.type)) throw new Error('No valid category available for this transaction type');
  const item = await prisma.transaction.create({ data: {
    userId: req.userId!, type: data.type, amount: data.amount, currency: data.currency,
    amountBase: convertCurrency(data.amount, data.currency, user.currency), description: data.description,
    categoryId, date: new Date(data.date), source: data.source
  }, include: { category: true } });
  res.status(201).json(item);
}));
router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const item = await prisma.transaction.findFirstOrThrow({ where: { id: String(req.params.id), userId: req.userId } });
  await prisma.transaction.delete({ where: { id: item.id } }); res.json({ success: true });
}));
export default router;

