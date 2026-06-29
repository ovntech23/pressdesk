import { Router, Response } from 'express';
import prisma from '../utils/db';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';
import { Role, MaterialCategory, TransactionType } from '@prisma/client';

const router = Router();

// Protect all routes
router.use(authenticateToken as any);

// GET /api/materials - List all materials
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const materials = await prisma.material.findMany({
      orderBy: { name: 'asc' }
    });
    return res.json(materials);
  } catch (err: any) {
    console.error("Fetch materials error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/materials/low-stock - List materials at or below reorderLevel
router.get('/low-stock', async (req: AuthRequest, res: Response) => {
  try {
    const lowStock = await prisma.material.findMany({
      where: {
        stock: {
          lte: prisma.material.fields.reorderLevel
        }
      },
      orderBy: { name: 'asc' }
    });
    return res.json(lowStock);
  } catch (err: any) {
    console.error("Fetch low stock materials error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/materials/transactions - Get transaction logs
router.get('/transactions', async (req: AuthRequest, res: Response) => {
  try {
    const transactions = await prisma.materialTransaction.findMany({
      include: {
        createdByUser: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(transactions);
  } catch (err: any) {
    console.error("Fetch transactions error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/materials/transactions - Record a new stock transaction (decrements/increments stock atomically)
router.post('/transactions', async (req: AuthRequest, res: Response) => {
  try {
    const { materialId, type, qty, jobId, note } = req.body;

    if (!materialId || !type || qty === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const qtyVal = parseFloat(qty);
    if (isNaN(qtyVal) || qtyVal <= 0) {
      return res.status(400).json({ error: "Quantity must be a positive number" });
    }

    if (!['in', 'out', 'wastage'].includes(type)) {
      return res.status(400).json({ error: "Invalid transaction type" });
    }

    // Verify material exists
    const material = await prisma.material.findUnique({ where: { id: materialId } });
    if (!material) {
      return res.status(404).json({ error: "Material not found" });
    }

    // Verify job exists if jobId is provided
    if (jobId) {
      const job = await prisma.job.findUnique({ where: { id: jobId } });
      if (!job) {
        return res.status(400).json({ error: "Job reference not found" });
      }
    }

    // Auto-generate TX-ID
    const lastTx = await prisma.materialTransaction.findMany({
      orderBy: { id: 'desc' },
      take: 1
    });
    let customId = `TX-001`;
    if (lastTx.length > 0 && lastTx[0].id.startsWith('TX-')) {
      const lastNum = parseInt(lastTx[0].id.split('-')[1]);
      if (!isNaN(lastNum)) {
        customId = `TX-${String(lastNum + 1).padStart(3, '0')}`;
      }
    }

    // Atomically log transaction and update stock
    const result = await prisma.$transaction(async (tx) => {
      const currentMaterial = await tx.material.findUnique({
        where: { id: materialId }
      });

      if (!currentMaterial) throw new Error("Material not found inside transaction");

      let newStock = currentMaterial.stock;
      if (type === 'in') {
        newStock += qtyVal;
      } else {
        newStock -= qtyVal;
      }

      if (newStock < 0) {
        throw new Error("INSUFFICIENT_STOCK");
      }

      // Update Material stock
      const updatedMaterial = await tx.material.update({
        where: { id: materialId },
        data: { stock: newStock }
      });

      // Create transaction record
      const transaction = await tx.materialTransaction.create({
        data: {
          id: customId,
          materialId,
          type: type as TransactionType,
          qty: qtyVal,
          jobId: jobId || null,
          note: note || "",
          createdByUserId: req.user!.id
        }
      });

      return { transaction, updatedMaterial };
    });

    return res.status(201).json(result);
  } catch (err: any) {
    if (err.message === "INSUFFICIENT_STOCK") {
      return res.status(400).json({ error: "Transaction aborted: stock cannot be negative" });
    }
    console.error("Record transaction error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/materials - Create new material catalog item (Admin/Manager only)
router.post('/', requireRole([Role.Admin, Role.Manager]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const { name, category, unit, stock, reorderLevel, costPerUnit } = req.body;

    if (!name || !category || !unit || stock === undefined || reorderLevel === undefined || costPerUnit === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Auto-generate MAT-ID
    const lastMaterial = await prisma.material.findMany({
      orderBy: { id: 'desc' },
      take: 1
    });
    let customId = `MAT-01`;
    if (lastMaterial.length > 0 && lastMaterial[0].id.startsWith('MAT-')) {
      const lastNum = parseInt(lastMaterial[0].id.split('-')[1]);
      if (!isNaN(lastNum)) {
        customId = `MAT-${String(lastNum + 1).padStart(2, '0')}`;
      }
    }

    const material = await prisma.material.create({
      data: {
        id: customId,
        name,
        category: category as MaterialCategory,
        unit,
        stock: parseFloat(stock),
        reorderLevel: parseFloat(reorderLevel),
        costPerUnit: parseFloat(costPerUnit)
      }
    });

    return res.status(201).json(material);
  } catch (err: any) {
    console.error("Create material error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/materials/:id - Update material information (Admin/Manager only)
router.put('/:id', requireRole([Role.Admin, Role.Manager]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const { name, category, unit, stock, reorderLevel, costPerUnit } = req.body;

    const existing = await prisma.material.findUnique({
      where: { id: req.params.id }
    });
    if (!existing) {
      return res.status(404).json({ error: "Material not found" });
    }

    const updated = await prisma.material.update({
      where: { id: req.params.id },
      data: {
        name: name || undefined,
        category: (category as MaterialCategory) || undefined,
        unit: unit || undefined,
        stock: stock !== undefined ? parseFloat(stock) : undefined,
        reorderLevel: reorderLevel !== undefined ? parseFloat(reorderLevel) : undefined,
        costPerUnit: costPerUnit !== undefined ? parseFloat(costPerUnit) : undefined
      }
    });

    return res.json(updated);
  } catch (err: any) {
    console.error("Update material error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/materials/:id - Delete material (Admin/Manager only)
router.delete('/:id', requireRole([Role.Admin, Role.Manager]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.material.findUnique({
      where: { id: req.params.id }
    });
    if (!existing) {
      return res.status(404).json({ error: "Material not found" });
    }

    await prisma.material.delete({
      where: { id: req.params.id }
    });

    return res.json({ message: "Material deleted successfully" });
  } catch (err: any) {
    console.error("Delete material error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
