import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler, AuthRequest } from '../middleware';
const router = Router();
router.get('/summary', asyncHandler(async (req: AuthRequest, res) => {
  const now = new Date(), monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const tx = await prisma.transaction.findMany({ where: { userId: req.userId, date: { gte: monthStart } }, include: { category: true }, orderBy: { date: 'asc' } });
  const monthIncome = tx.filter(t => t.type === 'INCOME').reduce((s,t) => s + Number(t.amountBase), 0);
  const monthSpend = tx.filter(t => t.type === 'EXPENSE').reduce((s,t) => s + Number(t.amountBase), 0);
  const categoryMap = new Map<string, number>(), daily = new Map<string, { date: string; income: number; expense: number }>();
  for (const t of tx) {
    const amount = Number(t.amountBase);
    if (t.type === 'EXPENSE') categoryMap.set(t.category.name, (categoryMap.get(t.category.name) || 0) + amount);
    const key = t.date.toISOString().slice(0,10);
    const row = daily.get(key) || { date: key, income: 0, expense: 0 };
    row[t.type === 'INCOME' ? 'income' : 'expense'] += amount; daily.set(key, row);
  }
  const budgets = await prisma.budget.findMany({ where: { userId: req.userId }, include: { category: true } });
  const budgetStatus = await Promise.all(budgets.map(async b => {
    const from = b.period === 'monthly' ? new Date(now.getFullYear(), now.getMonth(), 1) : new Date(now.getTime() - 7*86400000);
    const aggregate = await prisma.transaction.aggregate({ where: { userId: req.userId, type: 'EXPENSE', ...(b.categoryId ? { categoryId: b.categoryId } : {}), date: { gte: from } }, _sum: { amountBase: true } });
    const spent = Number(aggregate._sum.amountBase || 0);
    return { name: b.category?.name || 'Overall', amount: Number(b.amount), spent, utilization: Number(b.amount) ? Math.round(spent / Number(b.amount) * 100) : 0 };
  }));
  res.json({ monthIncome, monthSpend, net: monthIncome-monthSpend, byCategory: [...categoryMap].map(([name,value]) => ({ name, value })), dailyCashflow: [...daily.values()], budgetStatus });
}));
export default router;
