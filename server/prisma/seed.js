"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database...');
    // 1. Hash passwords
    const passwordHash = await bcrypt.hash('password123', 10);
    // 2. Clear existing data
    await prisma.dispatch.deleteMany({});
    await prisma.machineLog.deleteMany({});
    await prisma.machine.deleteMany({});
    await prisma.materialTransaction.deleteMany({});
    await prisma.material.deleteMany({});
    await prisma.invoice.deleteMany({});
    await prisma.jobStatusHistory.deleteMany({});
    await prisma.job.deleteMany({});
    await prisma.quotation.deleteMany({});
    await prisma.customer.deleteMany({});
    await prisma.user.deleteMany({});
    // 3. Seed Users (Staff)
    console.log('Seeding Users...');
    const users = [
        { id: "STF-01", name: "Mwansa Banda", email: "mwansa@pressdesk.com", passwordHash, role: client_1.Role.Manager, errors: 1 },
        { id: "STF-02", name: "Chanda Mulenga", email: "chanda@pressdesk.com", passwordHash, role: client_1.Role.Production, errors: 2 },
        { id: "STF-03", name: "Temwa Phiri", email: "temwa@pressdesk.com", passwordHash, role: client_1.Role.Production, errors: 0 },
        { id: "STF-04", name: "Bwalya Sata", email: "bwalya@pressdesk.com", passwordHash, role: client_1.Role.Sales, errors: 0 },
        { id: "STF-05", name: "Lubinda Mwale", email: "lubinda@pressdesk.com", passwordHash, role: client_1.Role.Production, errors: 3 },
        { id: "STF-ADMIN", name: "Administrator", email: "admin@pressdesk.com", passwordHash, role: client_1.Role.Admin, errors: 0 },
    ];
    for (const u of users) {
        await prisma.user.create({ data: u });
    }
    // 4. Seed Customers
    console.log('Seeding Customers...');
    const customers = [
        { id: "CUS-101", name: "Zamtel Branding Dept.", contactPerson: "Grace Tembo", phone: "+260 97 712 3456", email: "g.tembo@zamtel.zm", tag: client_1.CustomerTag.Corporate },
        { id: "CUS-102", name: "Lusaka Marathon Org.", contactPerson: "Henry Chola", phone: "+260 96 233 1190", email: "events@lusakamarathon.org", tag: client_1.CustomerTag.Event },
        { id: "CUS-103", name: "Savanna Coffee Roasters", contactPerson: "Mary Banda", phone: "+260 95 884 7723", email: "mary@savannacoffee.zm", tag: client_1.CustomerTag.SME },
        { id: "CUS-104", name: "City Council - Comms", contactPerson: "Joseph Mwale", phone: "+260 97 110 0021", email: "comms@lcc.gov.zm", tag: client_1.CustomerTag.Government },
        { id: "CUS-105", name: "Kalingalinga FC", contactPerson: "Patrick Zulu", phone: "+260 96 552 0090", email: "kalingalingafc@gmail.com", tag: client_1.CustomerTag.SportsClub },
        { id: "CUS-106", name: "Bloom Bridal Studio", contactPerson: "Natasha Phiri", phone: "+260 95 002 8841", email: "natasha@bloombridal.zm", tag: client_1.CustomerTag.SME },
    ];
    for (const c of customers) {
        await prisma.customer.create({ data: c });
    }
    // 5. Seed Quotations
    console.log('Seeding Quotations...');
    const quotations = [
        { id: "QT-5081", customerId: "CUS-106", items: "Welcome signage + 30 table mugs", total: 4250, status: client_1.QuotationStatus.Converted, date: "2026-06-20" },
        { id: "QT-5082", customerId: "CUS-103", items: "Shop fascia signage, 2 panels", total: 7800, status: client_1.QuotationStatus.Sent, date: "2026-06-23" },
        { id: "QT-5083", customerId: "CUS-101", items: "300x event wristbands", total: 3100, status: client_1.QuotationStatus.Draft, date: "2026-06-25" },
        { id: "QT-5084", customerId: "CUS-104", items: "Fleet decals - 6 trucks", total: 18600, status: client_1.QuotationStatus.Sent, date: "2026-06-21" },
        { id: "QT-5085", customerId: "CUS-105", items: "Pitch-side hoarding boards", total: 9400, status: client_1.QuotationStatus.Approved, date: "2026-06-24" },
    ];
    for (const q of quotations) {
        await prisma.quotation.create({
            data: {
                id: q.id,
                customerId: q.customerId,
                items: q.items,
                total: q.total,
                status: q.status,
                createdAt: new Date(q.date)
            }
        });
    }
    // 6. Seed Jobs
    console.log('Seeding Jobs...');
    const jobs = [
        { id: "JOB-2031", customerId: "CUS-101", title: "Branded gazebo + 6x pull-up banners", assignedStaffId: "STF-02", deadline: "2026-07-02", status: client_1.JobStatus.Printing, priority: client_1.Priority.High, created: "2026-06-22", specs: "3x3m gazebo canopy print, 6x 850x2000mm roll-up banners, full colour" },
        { id: "JOB-2032", customerId: "CUS-103", title: "200x branded paper cups + 50 staff polos", assignedStaffId: "STF-03", deadline: "2026-06-29", status: client_1.JobStatus.Finishing, priority: client_1.Priority.Medium, created: "2026-06-20", specs: "Vinyl logo transfer on 50 polo shirts, cup sleeve print x200" },
        { id: "JOB-2033", customerId: "CUS-105", title: "Match-day jersey numbering (22 sets)", assignedStaffId: "STF-02", deadline: "2026-06-30", status: client_1.JobStatus.Cutting, priority: client_1.Priority.High, created: "2026-06-21", specs: "Heat transfer vinyl numbers + names, 22 jerseys, club colours" },
        { id: "JOB-2034", customerId: "CUS-102", title: "12x event banners, 3x archway", assignedStaffId: "STF-01", deadline: "2026-07-05", status: client_1.JobStatus.Design_in_Progress, priority: client_1.Priority.High, created: "2026-06-23", specs: "12x 1000x3000mm banners, branded start/finish archway graphics" },
        { id: "JOB-2035", customerId: "CUS-106", title: "Welcome signage + 30 table mugs", assignedStaffId: "STF-01", deadline: "2026-07-08", status: client_1.JobStatus.Awaiting_Approval, priority: client_1.Priority.Low, created: "2026-06-24", specs: "A1 welcome board, 30x sublimated mugs with monogram" },
        { id: "JOB-2036", customerId: "CUS-104", title: "Public notice banners (8)", assignedStaffId: "STF-05", deadline: "2026-06-28", status: client_1.JobStatus.Ready_for_Pickup, priority: client_1.Priority.Medium, created: "2026-06-19", specs: "8x A1 PVC notice boards, council branding" },
        { id: "JOB-2037", customerId: "CUS-101", title: "Staff ID lanyards (300 units)", assignedStaffId: "STF-03", deadline: "2026-06-25", status: client_1.JobStatus.Delivered, priority: client_1.Priority.Low, created: "2026-06-15", specs: "300x printed lanyards + PVC card holders" },
        { id: "JOB-2038", customerId: "CUS-103", title: "Window decals - 3 branches", assignedStaffId: "STF-04", deadline: "2026-06-26", status: client_1.JobStatus.New, priority: client_1.Priority.Medium, created: "2026-06-25", specs: "Cut vinyl decals for 3 shopfronts, install included" },
        { id: "JOB-2039", customerId: "CUS-105", title: "Pitch-side hoarding boards", assignedStaffId: "STF-05", deadline: "2026-07-12", status: client_1.JobStatus.Awaiting_Design, priority: client_1.Priority.Low, created: "2026-06-25", specs: "10x 2400x1200mm correx hoarding boards" },
        { id: "JOB-2040", customerId: "CUS-104", title: "Re-print: faded banner set", assignedStaffId: "STF-02", deadline: "2026-06-24", status: client_1.JobStatus.Approved, priority: client_1.Priority.High, created: "2026-06-18", specs: "Reprint of 5 banners due to fading complaint" },
    ];
    for (const j of jobs) {
        await prisma.job.create({
            data: {
                id: j.id,
                customerId: j.customerId,
                title: j.title,
                assignedStaffId: j.assignedStaffId,
                deadline: new Date(j.deadline),
                status: j.status,
                priority: j.priority,
                createdAt: new Date(j.created),
                specs: j.specs
            }
        });
        // Write to JobStatusHistory
        await prisma.jobStatusHistory.create({
            data: {
                jobId: j.id,
                fromStatus: "New",
                toStatus: j.status.toString(),
                changedByUserId: "STF-ADMIN",
                changedAt: new Date(j.created)
            }
        });
    }
    // 7. Seed Invoices
    console.log('Seeding Invoices...');
    const invoices = [
        { id: "INV-9001", jobId: "JOB-2037", customerId: "CUS-101", amount: 5200, paid: 5200, date: "2026-06-22" },
        { id: "INV-9002", jobId: "JOB-2036", customerId: "CUS-104", amount: 6400, paid: 3000, date: "2026-06-25" },
        { id: "INV-9003", jobId: "JOB-2031", customerId: "CUS-101", amount: 14800, paid: 0, date: "2026-06-26" },
    ];
    for (const i of invoices) {
        await prisma.invoice.create({
            data: {
                id: i.id,
                jobId: i.jobId,
                customerId: i.customerId,
                amount: i.amount,
                paid: i.paid,
                createdAt: new Date(i.date)
            }
        });
    }
    // 8. Seed Materials
    console.log('Seeding Materials...');
    const materials = [
        { id: "MAT-01", name: "PVC Banner Material (440gsm)", category: client_1.MaterialCategory.Banner, unit: "sqm", stock: 142, reorderLevel: 60, costPerUnit: 38 },
        { id: "MAT-02", name: "Self-Adhesive Vinyl - Gloss", category: client_1.MaterialCategory.Vinyl, unit: "sqm", stock: 38, reorderLevel: 50, costPerUnit: 52 },
        { id: "MAT-03", name: "Eco-Solvent Ink - Cyan", category: client_1.MaterialCategory.Ink, unit: "litre", stock: 6, reorderLevel: 8, costPerUnit: 410 },
        { id: "MAT-04", name: "Eco-Solvent Ink - Magenta", category: client_1.MaterialCategory.Ink, unit: "litre", stock: 9, reorderLevel: 8, costPerUnit: 410 },
        { id: "MAT-05", name: "Eco-Solvent Ink - Black", category: client_1.MaterialCategory.Ink, unit: "litre", stock: 14, reorderLevel: 8, costPerUnit: 410 },
        { id: "MAT-06", name: "Heat Transfer Vinyl - White", category: client_1.MaterialCategory.HeatTransfer, unit: "metre", stock: 21, reorderLevel: 15, costPerUnit: 95 },
        { id: "MAT-07", name: "Plain Cotton T-Shirts (M)", category: client_1.MaterialCategory.TShirts, unit: "pcs", stock: 64, reorderLevel: 40, costPerUnit: 65 },
        { id: "MAT-08", name: "Plain Cotton T-Shirts (L)", category: client_1.MaterialCategory.TShirts, unit: "pcs", stock: 18, reorderLevel: 40, costPerUnit: 65 },
        { id: "MAT-09", name: "Sublimation Mugs - 11oz", category: client_1.MaterialCategory.Mugs, unit: "pcs", stock: 53, reorderLevel: 30, costPerUnit: 28 },
        { id: "MAT-10", name: "Correx Board 5mm", category: client_1.MaterialCategory.Other, unit: "sheet", stock: 9, reorderLevel: 12, costPerUnit: 180 },
    ];
    for (const m of materials) {
        await prisma.material.create({ data: m });
    }
    // 9. Seed Material Transactions
    console.log('Seeding Material Transactions...');
    const materialTx = [
        { id: "TX-001", materialId: "MAT-01", type: client_1.TransactionType.out, qty: 24, jobId: "JOB-2031", date: "2026-06-23", note: "Gazebo + banner print", createdByUserId: "STF-02" },
        { id: "TX-002", materialId: "MAT-03", type: client_1.TransactionType.out, qty: 1.2, jobId: "JOB-2031", date: "2026-06-23", note: "Cyan pass", createdByUserId: "STF-02" },
        { id: "TX-003", materialId: "MAT-06", type: client_1.TransactionType.out, qty: 8, jobId: "JOB-2033", date: "2026-06-24", note: "Jersey numbering", createdByUserId: "STF-02" },
        { id: "TX-004", materialId: "MAT-07", type: client_1.TransactionType.out, qty: 30, jobId: "JOB-2032", date: "2026-06-23", note: "Staff polos (M)", createdByUserId: "STF-03" },
        { id: "TX-005", materialId: "MAT-08", type: client_1.TransactionType.out, qty: 20, jobId: "JOB-2032", date: "2026-06-23", note: "Staff polos (L)", createdByUserId: "STF-03" },
        { id: "TX-006", materialId: "MAT-02", type: client_1.TransactionType.wastage, qty: 2.4, jobId: "JOB-2038", date: "2026-06-25", note: "Misprint - colour mismatch, reprinted", createdByUserId: "STF-04" },
        { id: "TX-007", materialId: "MAT-01", type: client_1.TransactionType.in, qty: 100, jobId: null, date: "2026-06-19", note: "Restock - supplier delivery", createdByUserId: "STF-ADMIN" },
        { id: "TX-008", materialId: "MAT-04", type: client_1.TransactionType.wastage, qty: 0.4, jobId: "JOB-2040", date: "2026-06-24", note: "Banding fault - rerun", createdByUserId: "STF-02" },
        { id: "TX-009", materialId: "MAT-09", type: client_1.TransactionType.out, qty: 30, jobId: "JOB-2035", date: "2026-06-24", note: "Sublimated mugs", createdByUserId: "STF-01" },
        { id: "TX-010", materialId: "MAT-03", type: client_1.TransactionType.in, qty: 5, jobId: null, date: "2026-06-15", note: "Restock - supplier delivery", createdByUserId: "STF-ADMIN" },
    ];
    for (const tx of materialTx) {
        await prisma.materialTransaction.create({
            data: {
                id: tx.id,
                materialId: tx.materialId,
                type: tx.type,
                qty: tx.qty,
                jobId: tx.jobId,
                note: tx.note,
                createdByUserId: tx.createdByUserId,
                createdAt: new Date(tx.date)
            }
        });
    }
    // 10. Seed Machines
    console.log('Seeding Machines...');
    const machines = [
        { id: "MCH-01", name: "Mutoh ValueJet 1638", type: client_1.MachineType.LargeFormatPrinter, status: client_1.MachineStatus.Running, totalHours: 1842, lastMaintenance: "2026-06-01", nextMaintenance: "2026-07-01" },
        { id: "MCH-02", name: "Roland VersaCAMM SP-540", type: client_1.MachineType.LargeFormatPrinter, status: client_1.MachineStatus.Idle, totalHours: 2390, lastMaintenance: "2026-05-20", nextMaintenance: "2026-06-20" },
        { id: "MCH-03", name: "Secabo TC2 Heat Press", type: client_1.MachineType.HeatPress, status: client_1.MachineStatus.Running, totalHours: 905, lastMaintenance: "2026-06-10", nextMaintenance: "2026-07-10" },
        { id: "MCH-04", name: "Graphtec FC9000 Cutter", type: client_1.MachineType.ContourCutter, status: client_1.MachineStatus.Fault, totalHours: 1120, lastMaintenance: "2026-05-28", nextMaintenance: "2026-06-28" },
        { id: "MCH-05", name: "USCutter MH Series Cutter", type: client_1.MachineType.ContourCutter, status: client_1.MachineStatus.Running, totalHours: 670, lastMaintenance: "2026-06-05", nextMaintenance: "2026-07-05" },
    ];
    for (const m of machines) {
        await prisma.machine.create({
            data: {
                id: m.id,
                name: m.name,
                type: m.type,
                status: m.status,
                totalHours: m.totalHours,
                lastMaintenance: new Date(m.lastMaintenance),
                nextMaintenance: new Date(m.nextMaintenance)
            }
        });
    }
    // 11. Seed Machine Logs
    console.log('Seeding Machine Logs...');
    const machineLogs = [
        { id: "ML-01", machineId: "MCH-04", type: client_1.MachineLogType.fault, note: "Blade carriage not registering - reported by Lubinda", date: "2026-06-25" },
        { id: "ML-02", machineId: "MCH-02", type: client_1.MachineLogType.maintenance, note: "Routine head cleaning", date: "2026-05-20" },
        { id: "ML-03", machineId: "MCH-01", type: client_1.MachineLogType.maintenance, note: "Firmware update + nozzle check", date: "2026-06-01" },
        { id: "ML-04", machineId: "MCH-04", type: client_1.MachineLogType.downtime, note: "Awaiting replacement blade carriage part", date: "2026-06-25" },
    ];
    for (const l of machineLogs) {
        await prisma.machineLog.create({
            data: {
                id: l.id,
                machineId: l.machineId,
                type: l.type,
                note: l.note,
                createdAt: new Date(l.date)
            }
        });
    }
    // 12. Seed Dispatch
    console.log('Seeding Dispatch...');
    const dispatch = [
        { id: "DSP-01", jobId: "JOB-2037", customerId: "CUS-101", method: client_1.DispatchMethod.Pickup, status: client_1.DispatchStatus.Delivered, date: "2026-06-25" },
        { id: "DSP-02", jobId: "JOB-2036", customerId: "CUS-104", method: client_1.DispatchMethod.Delivery, status: client_1.DispatchStatus.Ready, date: "2026-06-28" },
        { id: "DSP-03", jobId: "JOB-2033", customerId: "CUS-105", method: client_1.DispatchMethod.Delivery, status: client_1.DispatchStatus.Pending, date: "2026-06-30" },
    ];
    for (const d of dispatch) {
        await prisma.dispatch.create({
            data: {
                id: d.id,
                jobId: d.jobId,
                customerId: d.customerId,
                method: d.method,
                status: d.status,
                date: new Date(d.date)
            }
        });
    }
    console.log('Database seeding complete!');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
