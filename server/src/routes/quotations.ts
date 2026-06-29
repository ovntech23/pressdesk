import { Router, Response } from 'express';
import prisma from '../utils/db';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';
import { Role, QuotationStatus } from '@prisma/client';

const router = Router();

// Protect all routes
router.use(authenticateToken as any);

// GET /api/quotations - List all quotations
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const quotations = await prisma.quotation.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return res.json(quotations);
  } catch (err: any) {
    console.error("Fetch quotations error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/quotations/:id - Get single quotation
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const quote = await prisma.quotation.findUnique({
      where: { id: req.params.id }
    });
    if (!quote) {
      return res.status(404).json({ error: "Quotation not found" });
    }
    return res.json(quote);
  } catch (err: any) {
    console.error("Fetch quotation error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/quotations - Create new quotation
router.post('/', requireRole([Role.Admin, Role.Manager, Role.Sales]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const { customerId, items, total, status } = req.body;

    if (!customerId || !items || total === undefined || !status) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Verify customer exists
    const customer = await prisma.customer.findUnique({
      where: { id: customerId }
    });
    if (!customer) {
      return res.status(400).json({ error: "Customer not found" });
    }

    // Auto-generate QT-ID
    const lastQuote = await prisma.quotation.findMany({
      orderBy: { id: 'desc' },
      take: 1
    });
    let customId = `QT-5081`;
    if (lastQuote.length > 0 && lastQuote[0].id.startsWith('QT-')) {
      const lastNum = parseInt(lastQuote[0].id.split('-')[1]);
      if (!isNaN(lastNum)) {
        customId = `QT-${lastNum + 1}`;
      }
    }

    const quotation = await prisma.quotation.create({
      data: {
        id: customId,
        customerId,
        items,
        total: parseFloat(total),
        status: status as QuotationStatus
      }
    });

    return res.status(201).json(quotation);
  } catch (err: any) {
    console.error("Create quotation error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/quotations/:id - Update quotation
router.put('/:id', requireRole([Role.Admin, Role.Manager, Role.Sales]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const { customerId, items, total, status } = req.body;

    const existing = await prisma.quotation.findUnique({
      where: { id: req.params.id }
    });
    if (!existing) {
      return res.status(404).json({ error: "Quotation not found" });
    }

    if (customerId) {
      const customer = await prisma.customer.findUnique({
        where: { id: customerId }
      });
      if (!customer) {
        return res.status(400).json({ error: "Customer not found" });
      }
    }

    const updated = await prisma.quotation.update({
      where: { id: req.params.id },
      data: {
        customerId: customerId || undefined,
        items: items || undefined,
        total: total !== undefined ? parseFloat(total) : undefined,
        status: (status as QuotationStatus) || undefined
      }
    });

    return res.json(updated);
  } catch (err: any) {
    console.error("Update quotation error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/quotations/:id - Delete quotation (Admin/Manager only)
router.delete('/:id', requireRole([Role.Admin, Role.Manager]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.quotation.findUnique({
      where: { id: req.params.id }
    });
    if (!existing) {
      return res.status(404).json({ error: "Quotation not found" });
    }

    await prisma.quotation.delete({
      where: { id: req.params.id }
    });

    return res.json({ message: "Quotation deleted successfully" });
  } catch (err: any) {
    console.error("Delete quotation error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
