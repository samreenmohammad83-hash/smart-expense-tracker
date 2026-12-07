import cron from 'node-cron';
import { prisma } from './db';
import { convertCurrency } from './utils/fx';

export async function runRecurringAndAlerts(userId?: string) {
  const now = new Date();
  const rules = await prisma.recurringRule.findMany({ where: { active: true, nextRun: { lte: now }, ...(userId ? { userId } : {}) } });
  let created = 0;
  for (const rule of rules) {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: rule.userId } });
    await prisma.transaction.create({ data: { userId: rule.userId, type: rule.type, amount: rule.amount, currency: rule.currency, amountBase: convertCurrency(Number(rule.amount), rule.currency, user.currency), description: rule.description, categoryId: rule.categoryId, date: rule.nextRun, source: 'manual', recurringId: rule.id } });
    const [kind, value] = rule.pattern.split(':');
    const next = new Date(rule.nextRun);
    if (kind === 'weekly') next.setDate(next.getDate() + 7);
    else next.setMonth(next.getMonth() + 1);
    if (kind === 'monthly' && Number(value) > 0) next.setDate(Math.min(Number(value), 28));
    await prisma.recurringRule.update({ where: { id: rule.id }, data: { nextRun: next } });
    created++;
  }
  const users = userId ? [{ id: userId }] : await prisma.user.findMany({ select: { id: true } });
  let alerts = 0;
  for (const user of users) {
    const budgets = await prisma.budget.findMany({ where: { userId: user.id }, include: { category: true } });
    for (const b of budgets) {
      const from = b.period === 'monthly' ? new Date(now.getFullYear(), now.getMonth(), 1) : new Date(now.getTime() - 7*86400000);
      const aggregate = await prisma.transaction.aggregate({ where: { userId: user.id, type: 'EXPENSE', ...(b.categoryId ? { categoryId: b.categoryId } : {}), date: { gte: from } }, _sum: { amountBase: true } });
      const spent = Number(aggregate._sum.amountBase || 0), utilization = Number(b.amount) ? spent / Number(b.amount) : 0;
      if (utilization >= 0.8) {
        const message = `${b.category?.name || 'Overall'} budget is ${Math.round(utilization*100)}% used`;
        const recent = await prisma.notification.findFirst({ where: { userId: user.id, message, createdAt: { gte: new Date(now.getTime()-86400000) } } });
        if (!recent) { await prisma.notification.create({ data: { userId: user.id, message } }); alerts++; }
      }
    }
  }
  return { created, alerts };
}
export function startWorker() {
  cron.schedule('0 6 * * *', () => runRecurringAndAlerts().catch(console.error));
}
