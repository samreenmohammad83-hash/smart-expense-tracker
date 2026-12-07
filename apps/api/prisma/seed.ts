import { PrismaClient, CategoryType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const defaults = [
  ['Food','EXPENSE','utensils'], ['Transport','EXPENSE','car'], ['Shopping','EXPENSE','shopping-bag'],
  ['Housing','EXPENSE','house'], ['Utilities','EXPENSE','zap'], ['Entertainment','EXPENSE','clapperboard'],
  ['Salary','INCOME','wallet'], ['Freelance','INCOME','laptop']
] as const;

async function main() {
  const password = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: { email: 'demo@example.com', password, name: 'Demo User', currency: 'INR' }
  });
  const categories = [];
  for (const [name, type, icon] of defaults) {
    categories.push(await prisma.category.upsert({
      where: { userId_name_type: { userId: user.id, name, type: type as CategoryType } },
      update: {},
      create: { userId: user.id, name, type: type as CategoryType, icon }
    }));
  }
  const byName = (name: string) => categories.find(c => c.name === name)!;
  if (await prisma.transaction.count({ where: { userId: user.id } }) === 0) {
    const examples = [
      ['Salary','Monthly salary',52000,'INCOME',0], ['Food','Groceries',1450,'EXPENSE',1],
      ['Transport','Metro and cab',620,'EXPENSE',2], ['Housing','Rent payment',14000,'EXPENSE',3],
      ['Utilities','Electricity bill',1250,'EXPENSE',4], ['Food','Dinner with friends',850,'EXPENSE',5],
      ['Shopping','Online shopping',2100,'EXPENSE',6], ['Freelance','Design project',7500,'INCOME',7],
      ['Entertainment','Movie tickets',540,'EXPENSE',8], ['Food','Weekly groceries',1800,'EXPENSE',9],
      ['Transport','Ola rides',430,'EXPENSE',10], ['Utilities','Internet bill',999,'EXPENSE',11],
      ['Food','Cafe and lunch',480,'EXPENSE',12], ['Shopping','Household items',1350,'EXPENSE',13],
      ['Salary','Payroll',52000,'INCOME',14], ['Food','Swiggy order',390,'EXPENSE',15],
      ['Transport','Fuel',1600,'EXPENSE',16], ['Entertainment','Streaming',649,'EXPENSE',17],
      ['Freelance','Consulting',3200,'INCOME',18], ['Food','Restaurant',920,'EXPENSE',19]
    ] as const;
    for (const [cat, description, amount, type, daysAgo] of examples) {
      const date = new Date(); date.setDate(date.getDate() - daysAgo);
      await prisma.transaction.create({ data: {
        userId: user.id, categoryId: byName(cat).id, type: type as CategoryType,
        amount, amountBase: amount, currency: 'INR', description, date, source: 'manual'
      }});
    }
  }
  if (await prisma.budget.count({ where: { userId: user.id } }) === 0) {
    for (const [name, amount] of [['Food',8000],['Transport',4000],['Shopping',5000]] as const) {
      await prisma.budget.create({ data: { userId: user.id, categoryId: byName(name).id, period: 'monthly', amount, currency: 'INR', startOn: new Date(new Date().getFullYear(), new Date().getMonth(), 1) } });
    }
  }
  if (await prisma.recurringRule.count({ where: { userId: user.id } }) === 0) {
    await prisma.recurringRule.createMany({ data: [
      { userId: user.id, pattern: 'monthly:1', type: 'EXPENSE', amount: 14000, currency: 'INR', categoryId: byName('Housing').id, description: 'Monthly rent', nextRun: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1) },
      { userId: user.id, pattern: 'monthly:15', type: 'INCOME', amount: 52000, currency: 'INR', categoryId: byName('Salary').id, description: 'Monthly salary', nextRun: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 15) }
    ]});
  }
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
