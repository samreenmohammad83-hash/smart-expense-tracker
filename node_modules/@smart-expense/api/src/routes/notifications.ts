import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler, AuthRequest } from '../middleware';
const router = Router();
router.get('/', asyncHandler(async (req: AuthRequest, res) => res.json(await prisma.notification.findMany({ where: { userId: req.userId }, orderBy: { createdAt: 'desc' } }))));
router.patch('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const item = await prisma.notification.findFirstOrThrow({ where: { id: String(req.params.id), userId: req.userId } });
  res.json(await prisma.notification.update({ where: { id: item.id }, data: { read: true } }));
}));
export default router;

