import { Router, Response } from 'express';
import prisma from '../utils/db';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';
import { Role, MachineType, MachineStatus, MachineLogType } from '@prisma/client';

const router = Router();

// Protect all routes
router.use(authenticateToken as any);

// GET /api/machines - List all machines
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const machines = await prisma.machine.findMany({
      orderBy: { name: 'asc' }
    });
    return res.json(machines);
  } catch (err: any) {
    console.error("Fetch machines error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/machines/logs - Get all machine logs
router.get('/logs', async (req: AuthRequest, res: Response) => {
  try {
    const logs = await prisma.machineLog.findMany({
      include: {
        machine: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    const formatted = logs.map(l => ({
      id: l.id,
      machineId: l.machineId,
      machineName: l.machine.name,
      type: l.type,
      note: l.note,
      date: l.createdAt.toISOString().split('T')[0]
    }));
    return res.json(formatted);
  } catch (err: any) {
    console.error("Fetch machine logs error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/machines/:id/logs - Log a machine event (e.g. fault, maintenance)
router.post('/:id/logs', async (req: AuthRequest, res: Response) => {
  try {
    const machineId = req.params.id;
    const { type, note } = req.body;

    if (!type || !note) {
      return res.status(400).json({ error: "Type and note are required" });
    }

    if (!['fault', 'maintenance', 'downtime'].includes(type)) {
      return res.status(400).json({ error: "Invalid log type" });
    }

    // Verify machine exists
    const machine = await prisma.machine.findUnique({ where: { id: machineId } });
    if (!machine) {
      return res.status(404).json({ error: "Machine not found" });
    }

    // Run atomically: log event and change machine status if fault
    const result = await prisma.$transaction(async (tx) => {
      const newLog = await tx.machineLog.create({
        data: {
          machineId,
          type: type as MachineLogType,
          note
        }
      });

      let updatedMachine = machine;
      if (type === 'fault') {
        updatedMachine = await tx.machine.update({
          where: { id: machineId },
          data: { status: MachineStatus.Fault }
        });
      }

      return { log: newLog, machine: updatedMachine };
    });

    return res.status(201).json(result);
  } catch (err: any) {
    console.error("Log machine event error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/machines - Create new machine (Admin/Manager only)
router.post('/', requireRole([Role.Admin, Role.Manager]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const { name, type, status, totalHours, lastMaintenance, nextMaintenance } = req.body;

    if (!name || !type || !status || totalHours === undefined || !lastMaintenance || !nextMaintenance) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Auto-generate MCH-ID
    const lastMachine = await prisma.machine.findMany({
      orderBy: { id: 'desc' },
      take: 1
    });
    let customId = `MCH-01`;
    if (lastMachine.length > 0 && lastMachine[0].id.startsWith('MCH-')) {
      const lastNum = parseInt(lastMachine[0].id.split('-')[1]);
      if (!isNaN(lastNum)) {
        customId = `MCH-${String(lastNum + 1).padStart(2, '0')}`;
      }
    }

    const machine = await prisma.machine.create({
      data: {
        id: customId,
        name,
        type: type as MachineType,
        status: status as MachineStatus,
        totalHours: parseFloat(totalHours),
        lastMaintenance: new Date(lastMaintenance),
        nextMaintenance: new Date(nextMaintenance)
      }
    });

    return res.status(201).json(machine);
  } catch (err: any) {
    console.error("Create machine error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/machines/:id - Update machine details (Admin/Manager only)
router.put('/:id', requireRole([Role.Admin, Role.Manager]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const { name, type, status, totalHours, lastMaintenance, nextMaintenance } = req.body;

    const existing = await prisma.machine.findUnique({
      where: { id: req.params.id }
    });
    if (!existing) {
      return res.status(404).json({ error: "Machine not found" });
    }

    const updated = await prisma.machine.update({
      where: { id: req.params.id },
      data: {
        name: name || undefined,
        type: (type as MachineType) || undefined,
        status: (status as MachineStatus) || undefined,
        totalHours: totalHours !== undefined ? parseFloat(totalHours) : undefined,
        lastMaintenance: lastMaintenance ? new Date(lastMaintenance) : undefined,
        nextMaintenance: nextMaintenance ? new Date(nextMaintenance) : undefined
      }
    });

    return res.json(updated);
  } catch (err: any) {
    console.error("Update machine error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/machines/:id - Delete machine (Admin/Manager only)
router.delete('/:id', requireRole([Role.Admin, Role.Manager]) as any, async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.machine.findUnique({
      where: { id: req.params.id }
    });
    if (!existing) {
      return res.status(404).json({ error: "Machine not found" });
    }

    await prisma.machine.delete({
      where: { id: req.params.id }
    });

    return res.json({ message: "Machine deleted successfully" });
  } catch (err: any) {
    console.error("Delete machine error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
