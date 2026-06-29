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

// GET /api/reports/dashboard - Aggregated stats for charts
router.get('/dashboard', async (req: AuthRequest, res: Response) => {
  try {
    // 1. Sales history (Baseline mock data + dynamic invoices summation)
    const baselineSales = [
      { month: "Jan", sales: 38200 },
      { month: "Feb", sales: 41500 },
      { month: "Mar", sales: 39800 },
      { month: "Apr", sales: 46200 },
      { month: "May", sales: 52100 },
      { month: "Jun", sales: 58900 }
    ];

    // Read invoices from DB and add to respective months (to simulate actual growth)
    const invoices = await prisma.invoice.findMany();
    const monthlySum: Record<string, number> = {};

    invoices.forEach(inv => {
      const date = new Date(inv.createdAt);
      const monthName = date.toLocaleString('en-US', { month: 'short' }); // "Jan", "Feb", etc.
      monthlySum[monthName] = (monthlySum[monthName] || 0) + inv.amount;
    });

    const salesHistory = baselineSales.map(item => {
      const dbSales = monthlySum[item.month] || 0;
      // We take the max or sum them. Summing is realistic since seed invoices represent a portion of the month's sales
      return {
        month: item.month,
        sales: item.sales + dbSales
      };
    });

    // 2. Material consumption by category
    const transactions = await prisma.materialTransaction.findMany({
      where: { type: 'out' },
      include: { material: true }
    });

    const materialCategories: Record<string, number> = {};
    transactions.forEach(t => {
      const cat = t.material.category.toString();
      materialCategories[cat] = (materialCategories[cat] || 0) + t.qty;
    });

    // Format category distribution as an array of objects
    const materialConsumption = Object.entries(materialCategories).map(([category, qty]) => ({
      category,
      qty
    }));

    // 3. Top Customers by Spend (aggregate invoice totals per customer)
    const customers = await prisma.customer.findMany({
      include: { invoices: true }
    });

    const customerSpend = customers.map(c => {
      // Sum invoice totals
      const invoiceSum = c.invoices.reduce((acc, inv) => acc + inv.amount, 0);
      
      // Map back to baseline spent or sum them to preserve realistic lifetime spent numbers
      // Baseline mock spent: Zamtel (48200), Marathon (21300), Savanna (15600), Kalingalinga (13250), Council (9800), Bloom (6100)
      const baseMap: Record<string, number> = {
        "CUS-101": 48200,
        "CUS-102": 21300,
        "CUS-103": 15600,
        "CUS-104": 9800,
        "CUS-105": 13250,
        "CUS-106": 6100
      };

      const baseSpend = baseMap[c.id] || 0;

      return {
        id: c.id,
        name: c.name,
        orders: c.invoices.length + (baseSpend > 0 ? 3 : 0), // Mock orders + actual invoices count
        spent: baseSpend + invoiceSum
      };
    });

    const topCustomers = customerSpend.sort((a, b) => b.spent - a.spent).slice(0, 5);

    // 4. Staff Productivity
    const staffMembers = await prisma.user.findMany({
      orderBy: { name: 'asc' }
    });

    const staffProductivity = await Promise.all(staffMembers.map(async (s) => {
      const jobsHandled = await prisma.job.count({ where: { assignedStaffId: s.id } });
      const jobsCompleted = await prisma.job.count({ where: { assignedStaffId: s.id, status: 'Delivered' } });
      
      // baseline metrics mapping for presentation matching original mock data
      const baseHandled: Record<string, number> = { "STF-01": 34, "STF-02": 41, "STF-03": 28, "STF-04": 52, "STF-05": 22 };
      const baseCompleted: Record<string, number> = { "STF-01": 31, "STF-02": 39, "STF-03": 27, "STF-04": 52, "STF-05": 18 };

      const totalHandled = (baseHandled[s.id] || 0) + jobsHandled;
      const totalCompleted = (baseCompleted[s.id] || 0) + jobsCompleted;
      const rate = totalHandled > 0 ? Math.round((totalCompleted / totalHandled) * 100) : 0;

      return {
        name: s.name,
        role: roleTitles[s.id] || s.role.toString(),
        jobsHandled: totalHandled,
        jobsCompleted: totalCompleted,
        errors: s.errors,
        completionRate: rate
      };
    }));

    // 5. Machine performance
    const machines = await prisma.machine.findMany({
      orderBy: { name: 'asc' }
    });

    const machinePerformance = machines.map(m => ({
      name: m.name,
      hours: m.totalHours,
      status: m.status,
      nextMaint: m.nextMaintenance.toISOString().split('T')[0]
    }));

    return res.json({
      salesHistory,
      materialConsumption,
      topCustomers,
      staffProductivity,
      machinePerformance
    });
  } catch (err: any) {
    console.error("Fetch reports dashboard error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
