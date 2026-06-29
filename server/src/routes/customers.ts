import { Router, Response } from 'express';
import prisma from '../utils/db';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';
import { Role, CustomerTag } from '@prisma/client';

const router = Router();

// Protect all routes
router.use(authenticateToken as any);

// GET /api/customers - List all customers
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const customers = await prisma.customer.findMany({
      orderBy: { name: 'asc' }
    });
    return res.json(customers);
  } catch (err: any) {
    console.error("Fetch customers error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/customers/:id - Get single customer
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: req.params.id }
    });
    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }
    return res.json(customer);
  } catch (err: any) {
    console.error("Fetch customer error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/customers - Create new customer
router.post('/', requireRole([Role.Admin, Role.Manager, Role.Sales]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const { name, contactPerson, phone, email, tag } = req.body;

    if (!name || !contactPerson || !phone || !email || !tag) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Auto-generate CUS-ID
    const lastCustomer = await prisma.customer.findMany({
      orderBy: { id: 'desc' },
      take: 1
    });
    let customId = `CUS-101`;
    if (lastCustomer.length > 0 && lastCustomer[0].id.startsWith('CUS-')) {
      const lastNum = parseInt(lastCustomer[0].id.split('-')[1]);
      if (!isNaN(lastNum)) {
        customId = `CUS-${lastNum + 1}`;
      }
    }

    const customer = await prisma.customer.create({
      data: {
        id: customId,
        name,
        contactPerson,
        phone,
        email,
        tag: tag as CustomerTag
      }
    });

    return res.status(201).json(customer);
  } catch (err: any) {
    console.error("Create customer error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/customers/:id - Update customer
router.put('/:id', requireRole([Role.Admin, Role.Manager, Role.Sales]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const { name, contactPerson, phone, email, tag } = req.body;

    const existing = await prisma.customer.findUnique({
      where: { id: req.params.id }
    });
    if (!existing) {
      return res.status(404).json({ error: "Customer not found" });
    }

    const updated = await prisma.customer.update({
      where: { id: req.params.id },
      data: {
        name: name || undefined,
        contactPerson: contactPerson || undefined,
        phone: phone || undefined,
        email: email || undefined,
        tag: (tag as CustomerTag) || undefined
      }
    });

    return res.json(updated);
  } catch (err: any) {
    console.error("Update customer error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/customers/:id - Delete customer (Admin/Manager only)
router.delete('/:id', requireRole([Role.Admin, Role.Manager]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.customer.findUnique({
      where: { id: req.params.id }
    });
    if (!existing) {
      return res.status(404).json({ error: "Customer not found" });
    }

    await prisma.customer.delete({
      where: { id: req.params.id }
    });

    return res.json({ message: "Customer deleted successfully" });
  } catch (err: any) {
    console.error("Delete customer error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
