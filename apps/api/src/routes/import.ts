import { Router } from 'express';
import multer from 'multer';
import os from 'os';
import fs from 'fs';
import csv from 'csv-parser';
import { z } from 'zod';
import { prisma } from '../db';
import { asyncHandler, AuthRequest } from '../middleware';
import { convertCurrency } from '../utils/fx';
import { categorize } from '../utils/categorize';
const router = Router();
const upload = multer({ dest: os.tmpdir(), limits: { fileSize: 8 * 1024 * 1024 } });
router.post('/csv', upload.single('file'), asyncHandler(async (req: AuthRequest, res) => {
  if (!req.file) return res.status(400).json({ error: 'CSV file is required' });
  const path = req.file.path;
  try {
    const rows: any[] = await new Promise((resolve, reject) => {
      const data: any[] = [];
      fs.createReadStream(path).pipe(csv()).on('data', row => data.push(row)).on('end', () => resolve(data)).on('error', reject);
    });
    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.userId } });
    const categories = await prisma.category.findMany({ where: { userId: req.userId } });
    let imported = 0, skipped = 0;
    for (const row of rows) {
      try {
        const parsed = z.object({ date: z.string(), description: z.string().min(1), amount: z.coerce.number().positive(), currency: z.enum(['INR','USD','EUR','GBP']).default('INR'), type: z.enum(['EXPENSE','INCOME']).default('EXPENSE'), category: z.string().optional() }).parse(row);
        const category = categories.find(c => c.name.toLowerCase() === (parsed.category || '').toLowerCase() && c.type === parsed.type);
        const categoryId = category?.id || categorize(parsed.description, parsed.type, categories);
        if (!categoryId) { skipped++; continue; }
        await prisma.transaction.create({ data: { userId: req.userId!, type: parsed.type, amount: parsed.amount, currency: parsed.currency, amountBase: convertCurrency(parsed.amount, parsed.currency, user.currency), description: parsed.description, categoryId, date: new Date(parsed.date), source: 'csv' } });
        imported++;
      } catch { skipped++; }
    }
    res.json({ imported, skipped });
  } finally { await fs.promises.unlink(path).catch(() => undefined); }
}));
router.post('/ocr', upload.single('file'), asyncHandler(async (req: AuthRequest, res) => {
  if (!req.file) return res.status(400).json({ error: 'Receipt image is required' });
  try {
    res.json({ lines: [{ description: 'Receipt purchase', amount: 450 }, { description: 'Tax', amount: 22.5 }], suggestedTotal: 472.5, suggestedDescription: 'Receipt purchase', currency: 'INR', source: 'mock' });
  } finally { await fs.promises.unlink(req.file.path).catch(() => undefined); }
}));
export default router;
