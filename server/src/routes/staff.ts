import { Router, Response } from 'express';
import prisma from '../utils/db';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Protect all routes
router.use(authenticateToken as any);

const roleTitles: Record<string, string> = {
  "STF-01": "Designer",
  "STF-02": "Press Operator",
  "STF-03": "Finisher",
  "STF-04": "Sales / Front Desk",
  "STF-05": "Press Operator",
};

// GET /api/staff - Get staff performance roster
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const staff = await prisma.user.findMany({
      orderBy: { name: 'asc' }
    });

    const formatted = await Promise.all(staff.map(async (s) => {
      const jobsHandled = await prisma.job.count({
        where: { assignedStaffId: s.id }
      });
      const jobsCompleted = await prisma.job.count({
        where: { assignedStaffId: s.id, status: 'Delivered' }
      });

      return {
        id: s.id,
        name: s.name,
        role: roleTitles[s.id] || s.role.toString(),
        jobsHandled,
        jobsCompleted,
        errors: s.errors
      };
    }));

    return res.json(formatted);
  } catch (err: any) {
    console.error("Fetch staff error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
