import { Router, Response } from 'express';
import prisma from '../utils/db';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';
import { Role, JobStatus, Priority, QuotationStatus } from '@prisma/client';

const router = Router();

// Protect all routes
router.use(authenticateToken as any);

// GET /api/jobs - List all jobs with customer and staff details
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const jobs = await prisma.job.findMany({
      include: {
        customer: true,
        assignedStaff: {
          select: { id: true, name: true, email: true, role: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Format response to match mock data shape (mapping assignedStaff object to 'staff' name string)
    const formatted = jobs.map(j => ({
      id: j.id,
      customer: j.customer.name,
      customerId: j.customerId,
      title: j.title,
      specs: j.specs,
      staff: j.assignedStaff.name,
      assignedStaffId: j.assignedStaffId,
      deadline: j.deadline.toISOString().split('T')[0],
      status: j.status,
      priority: j.priority,
      created: j.createdAt.toISOString().split('T')[0]
    }));

    return res.json(formatted);
  } catch (err: any) {
    console.error("Fetch jobs error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/jobs/:id - Get single job details
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const job = await prisma.job.findUnique({
      where: { id: req.params.id },
      include: {
        customer: true,
        assignedStaff: {
          select: { id: true, name: true, email: true }
        },
        statusHistory: {
          include: {
            changedByUser: { select: { name: true } }
          },
          orderBy: { changedAt: 'desc' }
        }
      }
    });

    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }

    return res.json({
      id: job.id,
      customer: job.customer.name,
      customerId: job.customerId,
      title: job.title,
      specs: job.specs,
      staff: job.assignedStaff.name,
      assignedStaffId: job.assignedStaffId,
      deadline: job.deadline.toISOString().split('T')[0],
      status: job.status,
      priority: job.priority,
      created: job.createdAt.toISOString().split('T')[0],
      statusHistory: job.statusHistory
    });
  } catch (err: any) {
    console.error("Fetch job error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/jobs - Create a new job
router.post('/', requireRole([Role.Admin, Role.Manager, Role.Sales]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const { customerId, title, specs, assignedStaffId, deadline, priority } = req.body;

    if (!customerId || !title || !assignedStaffId || !deadline || !priority) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Verify customer and staff exist
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) return res.status(400).json({ error: "Customer not found" });

    const staff = await prisma.user.findUnique({ where: { id: assignedStaffId } });
    if (!staff) return res.status(400).json({ error: "Assigned staff member not found" });

    // Auto-generate JOB-ID
    const lastJob = await prisma.job.findMany({
      orderBy: { id: 'desc' },
      take: 1
    });
    let customId = `JOB-2031`;
    if (lastJob.length > 0 && lastJob[0].id.startsWith('JOB-')) {
      const lastNum = parseInt(lastJob[0].id.split('-')[1]);
      if (!isNaN(lastNum)) {
        customId = `JOB-${lastNum + 1}`;
      }
    }

    const job = await prisma.job.create({
      data: {
        id: customId,
        customerId,
        title,
        specs: specs || "",
        assignedStaffId,
        deadline: new Date(deadline),
        priority: priority as Priority,
        status: JobStatus.New
      },
      include: {
        customer: true,
        assignedStaff: { select: { id: true, name: true } }
      }
    });

    // Log status history transition
    await prisma.jobStatusHistory.create({
      data: {
        jobId: job.id,
        fromStatus: "None",
        toStatus: "New",
        changedByUserId: req.user!.id
      }
    });

    const formattedJob = {
      id: job.id,
      customer: job.customer.name,
      customerId: job.customerId,
      title: job.title,
      specs: job.specs,
      staff: job.assignedStaff.name,
      assignedStaffId: job.assignedStaffId,
      deadline: job.deadline.toISOString().split('T')[0],
      status: job.status,
      priority: job.priority,
      created: job.createdAt.toISOString().split('T')[0]
    };

    // Emit Socket.io event for real-time LAN update
    const io = (req as any).io;
    if (io) {
      io.emit('job_created', { job: formattedJob });
    }

    return res.status(201).json(formattedJob);
  } catch (err: any) {
    console.error("Create job error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/jobs/:id/status - Update job status and log transition
router.put('/:id/status', async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body;
    const jobId = req.params.id;

    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }

    // Verify valid status string matches Enum keys
    const validStages = Object.values(JobStatus) as string[];
    const normalizedStatus = status.replace(/\s+/g, '_'); // Convert spaces to underscores
    
    // Check match
    const matchedEnum = Object.keys(JobStatus).find(key => key === normalizedStatus || (JobStatus as any)[key] === status);
    if (!matchedEnum) {
      return res.status(400).json({ error: `Invalid status stage. Allowed stages: ${validStages.join(', ')}` });
    }

    const targetStatus = matchedEnum as JobStatus;

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        customer: true,
        assignedStaff: { select: { id: true, name: true } }
      }
    });

    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }

    if (job.status === targetStatus) {
      return res.json({ message: "Status already up to date" });
    }

    const oldStatusLabel = job.status.toString();
    const newStatusLabel = status;

    // Update job status
    const updatedJob = await prisma.job.update({
      where: { id: jobId },
      data: { status: targetStatus },
      include: {
        customer: true,
        assignedStaff: { select: { id: true, name: true } }
      }
    });

    // Log the change in JobStatusHistory
    await prisma.jobStatusHistory.create({
      data: {
        jobId,
        fromStatus: oldStatusLabel,
        toStatus: newStatusLabel,
        changedByUserId: req.user!.id
      }
    });

    const formattedJob = {
      id: updatedJob.id,
      customer: updatedJob.customer.name,
      customerId: updatedJob.customerId,
      title: updatedJob.title,
      specs: updatedJob.specs,
      staff: updatedJob.assignedStaff.name,
      assignedStaffId: updatedJob.assignedStaffId,
      deadline: updatedJob.deadline.toISOString().split('T')[0],
      status: updatedJob.status,
      priority: updatedJob.priority,
      created: updatedJob.createdAt.toISOString().split('T')[0]
    };

    // Emit Socket.io update for real-time LAN update
    const io = (req as any).io;
    if (io) {
      io.emit('job_status_changed', {
        jobId: job.id,
        fromStatus: oldStatusLabel,
        toStatus: newStatusLabel,
        job: formattedJob
      });
    }

    return res.json({
      message: "Job status updated",
      job: formattedJob
    });
  } catch (err: any) {
    console.error("Update job status error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/jobs/convert-quote/:qid - Convert approved quote into a job
router.post('/convert-quote/:qid', requireRole([Role.Admin, Role.Manager, Role.Sales]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const qid = req.params.qid;

    const quote = await prisma.quotation.findUnique({
      where: { id: qid },
      include: { customer: true }
    });

    if (!quote) {
      return res.status(404).json({ error: "Quotation not found" });
    }

    if (quote.status !== QuotationStatus.Approved) {
      return res.status(400).json({ error: "Only approved quotations can be converted to jobs" });
    }

    // Default first staff user
    const defaultStaff = await prisma.user.findFirst({
      where: { role: { in: [Role.Designer, Role.Production, Role.Manager] } }
    });

    if (!defaultStaff) {
      return res.status(400).json({ error: "No available production/design staff found to assign job" });
    }

    // Auto-generate JOB-ID
    const lastJob = await prisma.job.findMany({
      orderBy: { id: 'desc' },
      take: 1
    });
    let customId = `JOB-2031`;
    if (lastJob.length > 0 && lastJob[0].id.startsWith('JOB-')) {
      const lastNum = parseInt(lastJob[0].id.split('-')[1]);
      if (!isNaN(lastNum)) {
        customId = `JOB-${lastNum + 1}`;
      }
    }

    // Begin Transaction to convert quote and create job
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the job
      const newJob = await tx.job.create({
        data: {
          id: customId,
          customerId: quote.customerId,
          title: quote.items,
          specs: quote.items,
          assignedStaffId: defaultStaff.id,
          deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days deadline
          priority: Priority.Medium,
          status: JobStatus.New
        },
        include: {
          customer: true,
          assignedStaff: { select: { name: true } }
        }
      });

      // 2. Update quotation status
      await tx.quotation.update({
        where: { id: qid },
        data: { status: QuotationStatus.Converted }
      });

      // 3. Log history
      await tx.jobStatusHistory.create({
        data: {
          jobId: newJob.id,
          fromStatus: "None",
          toStatus: "New",
          changedByUserId: req.user!.id
        }
      });

      return newJob;
    });

    const formattedJob = {
      id: result.id,
      customer: result.customer.name,
      customerId: result.customerId,
      title: result.title,
      specs: result.specs,
      staff: result.assignedStaff.name,
      assignedStaffId: result.assignedStaffId,
      deadline: result.deadline.toISOString().split('T')[0],
      status: result.status,
      priority: result.priority,
      created: result.createdAt.toISOString().split('T')[0]
    };

    // Emit socket trigger
    const io = (req as any).io;
    if (io) {
      io.emit('job_created', { job: formattedJob });
    }

    return res.status(201).json({
      message: `Quotation converted successfully to job ${result.id}`,
      job: formattedJob
    });
  } catch (err: any) {
    console.error("Convert quote to job error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/jobs/:id - Delete job (Admin/Manager only)
router.delete('/:id', requireRole([Role.Admin, Role.Manager]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.job.findUnique({
      where: { id: req.params.id }
    });
    if (!existing) {
      return res.status(404).json({ error: "Job not found" });
    }

    await prisma.job.delete({
      where: { id: req.params.id }
    });

    return res.json({ message: "Job deleted successfully" });
  } catch (err: any) {
    console.error("Delete job error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
