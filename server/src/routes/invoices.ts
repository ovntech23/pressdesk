import { Router, Response } from 'express';
import prisma from '../utils/db';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';
import { Role } from '@prisma/client';

const router = Router();

// Protect all routes
router.use(authenticateToken as any);

// GET /api/invoices - List all invoices
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const invoices = await prisma.invoice.findMany({
      include: {
        customer: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = invoices.map(i => ({
      id: i.id,
      jobId: i.jobId,
      customer: i.customer.name,
      amount: i.amount,
      paid: i.paid,
      createdAt: i.createdAt.toISOString().split('T')[0]
    }));

    return res.json(formatted);
  } catch (err: any) {
    console.error("Fetch invoices error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/invoices - Create new invoice (Admin/Manager/Finance/Sales)
router.post('/', requireRole([Role.Admin, Role.Manager, Role.Finance, Role.Sales]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const { jobId, customerId, amount } = req.body;

    if (!jobId || !customerId || amount === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Verify job and customer
    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job) return res.status(400).json({ error: "Linked job not found" });

    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) return res.status(400).json({ error: "Linked customer not found" });

    // Auto-generate INV-ID
    const lastInvoice = await prisma.invoice.findMany({
      orderBy: { id: 'desc' },
      take: 1
    });
    let customId = `INV-9001`;
    if (lastInvoice.length > 0 && lastInvoice[0].id.startsWith('INV-')) {
      const lastNum = parseInt(lastInvoice[0].id.split('-')[1]);
      if (!isNaN(lastNum)) {
        customId = `INV-${lastNum + 1}`;
      }
    }

    const invoice = await prisma.invoice.create({
      data: {
        id: customId,
        jobId,
        customerId,
        amount: parseFloat(amount),
        paid: 0.0
      },
      include: {
        customer: { select: { name: true } }
      }
    });

    return res.status(201).json({
      id: invoice.id,
      jobId: invoice.jobId,
      customer: invoice.customer.name,
      amount: invoice.amount,
      paid: invoice.paid,
      createdAt: invoice.createdAt.toISOString().split('T')[0]
    });
  } catch (err: any) {
    console.error("Create invoice error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/invoices/:id/payment - Edit invoice payments (only Finance, Admin, Manager allowed)
router.put('/:id/payment', requireRole([Role.Admin, Role.Manager, Role.Finance]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const { paid } = req.body;
    const invoiceId = req.params.id;

    if (paid === undefined) {
      return res.status(400).json({ error: "Paid amount is required" });
    }

    const paidVal = parseFloat(paid);
    if (isNaN(paidVal) || paidVal < 0) {
      return res.status(400).json({ error: "Paid amount must be a positive number" });
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId }
    });

    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }

    if (paidVal > invoice.amount) {
      return res.status(400).json({ error: "Paid amount cannot exceed invoice total amount" });
    }

    const updated = await prisma.invoice.update({
      where: { id: invoiceId },
      data: { paid: paidVal },
      include: {
        customer: { select: { name: true } }
      }
    });

    return res.json({
      id: updated.id,
      jobId: updated.jobId,
      customer: updated.customer.name,
      amount: updated.amount,
      paid: updated.paid,
      createdAt: updated.createdAt.toISOString().split('T')[0]
    });
  } catch (err: any) {
    console.error("Record payment error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
