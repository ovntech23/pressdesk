import { Router, Response } from 'express';
import prisma from '../utils/db';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';
import { Role, DispatchMethod, DispatchStatus, JobStatus } from '@prisma/client';

const router = Router();

// Protect all routes
router.use(authenticateToken as any);

// GET /api/dispatch - List all dispatch entries
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const dispatch = await prisma.dispatch.findMany({
      include: {
        customer: { select: { name: true } }
      },
      orderBy: { date: 'desc' }
    });

    const formatted = dispatch.map(d => ({
      id: d.id,
      jobId: d.jobId,
      customer: d.customer.name,
      method: d.method,
      status: d.status,
      date: d.date.toISOString().split('T')[0]
    }));

    return res.json(formatted);
  } catch (err: any) {
    console.error("Fetch dispatch error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/dispatch - Create new dispatch record
router.post('/', requireRole([Role.Admin, Role.Manager, Role.Sales]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const { jobId, method, status } = req.body;

    if (!jobId || !method || !status) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Verify job exists
    const job = await prisma.job.findUnique({
      where: { id: jobId }
    });
    if (!job) {
      return res.status(400).json({ error: "Linked job not found" });
    }

    // Auto-generate DSP-ID
    const lastDispatch = await prisma.dispatch.findMany({
      orderBy: { id: 'desc' },
      take: 1
    });
    let customId = `DSP-01`;
    if (lastDispatch.length > 0 && lastDispatch[0].id.startsWith('DSP-')) {
      const lastNum = parseInt(lastDispatch[0].id.split('-')[1]);
      if (!isNaN(lastNum)) {
        customId = `DSP-${String(lastNum + 1).padStart(2, '0')}`;
      }
    }

    const dispatch = await prisma.dispatch.create({
      data: {
        id: customId,
        jobId,
        customerId: job.customerId,
        method: method as DispatchMethod,
        status: status as DispatchStatus,
        date: new Date()
      },
      include: {
        customer: { select: { name: true } }
      }
    });

    return res.status(201).json({
      id: dispatch.id,
      jobId: dispatch.jobId,
      customer: dispatch.customer.name,
      method: dispatch.method,
      status: dispatch.status,
      date: dispatch.date.toISOString().split('T')[0]
    });
  } catch (err: any) {
    console.error("Create dispatch error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/dispatch/:id/deliver - Confirm delivery (atomic transition on job status + history logs)
router.put('/:id/deliver', async (req: AuthRequest, res: Response) => {
  try {
    const dispatchId = req.params.id;

    const dispatchItem = await prisma.dispatch.findUnique({
      where: { id: dispatchId },
      include: {
        job: {
          include: {
            customer: true,
            assignedStaff: { select: { name: true } }
          }
        }
      }
    });

    if (!dispatchItem) {
      return res.status(404).json({ error: "Dispatch record not found" });
    }

    if (dispatchItem.status === DispatchStatus.Delivered) {
      return res.json({ message: "Dispatch already delivered" });
    }

    const job = dispatchItem.job;

    // Perform atomic transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Update dispatch status
      const updatedDispatch = await tx.dispatch.update({
        where: { id: dispatchId },
        data: { status: DispatchStatus.Delivered, date: new Date() }
      });

      // 2. Update job status to Delivered
      const updatedJob = await tx.job.update({
        where: { id: job.id },
        data: { status: JobStatus.Delivered },
        include: {
          customer: true,
          assignedStaff: { select: { id: true, name: true } }
        }
      });

      // 3. Log status history transition
      await tx.jobStatusHistory.create({
        data: {
          jobId: job.id,
          fromStatus: job.status.toString(),
          toStatus: "Delivered",
          changedByUserId: req.user!.id
        }
      });

      return { dispatch: updatedDispatch, job: updatedJob };
    });

    const formattedJob = {
      id: result.job.id,
      customer: result.job.customer.name,
      customerId: result.job.customerId,
      title: result.job.title,
      specs: result.job.specs,
      staff: result.job.assignedStaff.name,
      assignedStaffId: result.job.assignedStaffId,
      deadline: result.job.deadline.toISOString().split('T')[0],
      status: result.job.status,
      priority: result.job.priority,
      created: result.job.createdAt.toISOString().split('T')[0]
    };

    // Emit socket notification
    const io = (req as any).io;
    if (io) {
      io.emit('job_status_changed', {
        jobId: job.id,
        fromStatus: job.status.toString(),
        toStatus: "Delivered",
        job: formattedJob
      });
    }

    return res.json({
      message: "Dispatch confirmed delivered",
      dispatch: {
        id: result.dispatch.id,
        jobId: result.dispatch.jobId,
        status: result.dispatch.status,
        date: result.dispatch.date.toISOString().split('T')[0]
      },
      job: formattedJob
    });
  } catch (err: any) {
    console.error("Confirm dispatch error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/dispatch/:id - Delete dispatch record (Admin/Manager only)
router.delete('/:id', requireRole([Role.Admin, Role.Manager]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.dispatch.findUnique({
      where: { id: req.params.id }
    });
    if (!existing) {
      return res.status(404).json({ error: "Dispatch record not found" });
    }

    await prisma.dispatch.delete({
      where: { id: req.params.id }
    });

    return res.json({ message: "Dispatch record deleted successfully" });
  } catch (err: any) {
    console.error("Delete dispatch error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
