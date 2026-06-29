import React, { createContext, useContext, useState, useEffect } from 'react';

// Interfaces for our PressDesk data types
export interface AppMeta {
  company: string;
  currentUser: string;
  role: string;
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  jobsHandled: number;
  jobsCompleted: number;
  errors: number;
}

export interface Customer {
  id: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
  orders: number;
  spent: number;
  lastOrder: string;
  tag: string;
}

export interface Job {
  id: string;
  customer: string;
  title: string;
  staff: string;
  deadline: string;
  status: string;
  priority: string;
  created: string;
  specs: string;
}

export interface Quotation {
  id: string;
  customer: string;
  items: string;
  total: number;
  status: string;
  date: string;
}

export interface Invoice {
  id: string;
  jobId: string;
  customer: string;
  amount: number;
  paid: number;
  date: string;
}

export interface Material {
  id: string;
  name: string;
  category: string;
  unit: string;
  stock: number;
  reorder: number;
  cost: number;
}

export interface MaterialTx {
  id: string;
  materialId: string;
  type: 'in' | 'out' | 'wastage';
  qty: number;
  jobId: string | null;
  date: string;
  note: string;
}

export interface Machine {
  id: string;
  name: string;
  type: string;
  status: 'Running' | 'Idle' | 'Fault' | 'Maintenance';
  hours: number;
  lastMaint: string;
  nextMaint: string;
}

export interface MachineLog {
  id: string;
  machineId: string;
  type: 'fault' | 'maintenance' | 'downtime';
  note: string;
  date: string;
}

export interface DispatchItem {
  id: string;
  jobId: string;
  customer: string;
  method: 'Pickup' | 'Delivery';
  status: 'Pending' | 'Ready' | 'Delivered';
  date: string;
}

export interface SalesHistory {
  month: string;
  sales: number;
}

export interface AppState {
  meta: AppMeta;
  staff: Staff[];
  customers: Customer[];
  jobs: Job[];
  jobStages: string[];
  quotations: Quotation[];
  invoices: Invoice[];
  materials: Material[];
  materialTx: MaterialTx[];
  machines: Machine[];
  machineLogs: MachineLog[];
  dispatch: DispatchItem[];
  salesHistory: SalesHistory[];
}

const SEED: AppState = {
  meta: { company: "Northbank Print & Brand Co.", currentUser: "Mwansa B.", role: "Production Manager" },

  staff: [
    { id: "STF-01", name: "Mwansa Banda", role: "Designer", jobsHandled: 34, jobsCompleted: 31, errors: 1 },
    { id: "STF-02", name: "Chanda Mulenga", role: "Press Operator", jobsHandled: 41, jobsCompleted: 39, errors: 2 },
    { id: "STF-03", name: "Temwa Phiri", role: "Finisher", jobsHandled: 28, jobsCompleted: 27, errors: 0 },
    { id: "STF-04", name: "Bwalya Sata", role: "Sales / Front Desk", jobsHandled: 52, jobsCompleted: 52, errors: 0 },
    { id: "STF-05", name: "Lubinda Mwale", role: "Press Operator", jobsHandled: 22, jobsCompleted: 18, errors: 3 },
  ],

  customers: [
    { id: "CUS-101", name: "Zamtel Branding Dept.", contact: "Grace Tembo", phone: "+260 97 712 3456", email: "g.tembo@zamtel.zm", orders: 14, spent: 48200, lastOrder: "2026-06-18", tag: "Corporate" },
    { id: "CUS-102", name: "Lusaka Marathon Org.", contact: "Henry Chola", phone: "+260 96 233 1190", email: "events@lusakamarathon.org", orders: 6, spent: 21300, lastOrder: "2026-06-10", tag: "Event" },
    { id: "CUS-103", name: "Savanna Coffee Roasters", contact: "Mary Banda", phone: "+260 95 884 7723", email: "mary@savannacoffee.zm", orders: 9, spent: 15600, lastOrder: "2026-06-22", tag: "SME" },
    { id: "CUS-104", name: "City Council - Comms", contact: "Joseph Mwale", phone: "+260 97 110 0021", email: "comms@lcc.gov.zm", orders: 3, spent: 9800, lastOrder: "2026-05-30", tag: "Government" },
    { id: "CUS-105", name: "Kalingalinga FC", contact: "Patrick Zulu", phone: "+260 96 552 0090", email: "kalingalingafc@gmail.com", orders: 11, spent: 13250, lastOrder: "2026-06-15", tag: "Sports Club" },
    { id: "CUS-106", name: "Bloom Bridal Studio", contact: "Natasha Phiri", phone: "+260 95 002 8841", email: "natasha@bloombridal.zm", orders: 4, spent: 6100, lastOrder: "2026-06-05", tag: "SME" },
  ],

  jobs: [
    { id: "JOB-2031", customer: "Zamtel Branding Dept.", title: "Branded gazebo + 6x pull-up banners", staff: "Chanda Mulenga", deadline: "2026-07-02", status: "Printing", priority: "High", created: "2026-06-22", specs: "3x3m gazebo canopy print, 6x 850x2000mm roll-up banners, full colour" },
    { id: "JOB-2032", customer: "Savanna Coffee Roasters", title: "200x branded paper cups + 50 staff polos", staff: "Temwa Phiri", deadline: "2026-06-29", status: "Finishing", priority: "Medium", created: "2026-06-20", specs: "Vinyl logo transfer on 50 polo shirts, cup sleeve print x200" },
    { id: "JOB-2033", customer: "Kalingalinga FC", title: "Match-day jersey numbering (22 sets)", staff: "Chanda Mulenga", deadline: "2026-06-30", status: "Cutting", priority: "High", created: "2026-06-21", specs: "Heat transfer vinyl numbers + names, 22 jerseys, club colours" },
    { id: "JOB-2034", customer: "Lusaka Marathon Org.", title: "12x event banners, 3x archway", staff: "Mwansa Banda", deadline: "2026-07-05", status: "Design in Progress", priority: "High", created: "2026-06-23", specs: "12x 1000x3000mm banners, branded start/finish archway graphics" },
    { id: "JOB-2035", customer: "Bloom Bridal Studio", title: "Welcome signage + 30 table mugs", staff: "Mwansa Banda", deadline: "2026-07-08", status: "Awaiting Approval", priority: "Low", created: "2026-06-24", specs: "A1 welcome board, 30x sublimated mugs with monogram" },
    { id: "JOB-2036", customer: "City Council - Comms", title: "Public notice banners (8)", staff: "Lubinda Mwale", deadline: "2026-06-28", status: "Ready for Pickup", priority: "Medium", created: "2026-06-19", specs: "8x A1 PVC notice boards, council branding" },
    { id: "JOB-2037", customer: "Zamtel Branding Dept.", title: "Staff ID lanyards (300 units)", staff: "Temwa Phiri", deadline: "2026-06-25", status: "Delivered", priority: "Low", created: "2026-06-15", specs: "300x printed lanyards + PVC card holders" },
    { id: "JOB-2038", customer: "Savanna Coffee Roasters", title: "Window decals - 3 branches", staff: "Bwalya Sata", deadline: "2026-06-26", status: "New", priority: "Medium", created: "2026-06-25", specs: "Cut vinyl decals for 3 shopfronts, install included" },
    { id: "JOB-2039", customer: "Kalingalinga FC", title: "Pitch-side hoarding boards", staff: "Lubinda Mwale", deadline: "2026-07-12", status: "Awaiting Design", priority: "Low", created: "2026-06-25", specs: "10x 2400x1200mm correx hoarding boards" },
    { id: "JOB-2040", customer: "City Council - Comms", title: "Re-print: faded banner set", staff: "Chanda Mulenga", deadline: "2026-06-24", status: "Approved", priority: "High", created: "2026-06-18", specs: "Reprint of 5 banners due to fading complaint" },
  ],

  jobStages: ["New", "Awaiting Design", "Design in Progress", "Awaiting Approval", "Approved", "Printing", "Cutting", "Finishing", "Ready for Pickup", "Delivered"],

  quotations: [
    { id: "QT-5081", customer: "Bloom Bridal Studio", items: "Welcome signage + 30 table mugs", total: 4250, status: "Converted", date: "2026-06-20" },
    { id: "QT-5082", customer: "Mukuba Hardware", items: "Shop fascia signage, 2 panels", total: 7800, status: "Sent", date: "2026-06-23" },
    { id: "QT-5083", customer: "Zamtel Branding Dept.", items: "300x event wristbands", total: 3100, status: "Draft", date: "2026-06-25" },
    { id: "QT-5084", customer: "Twalumba Logistics", items: "Fleet decals - 6 trucks", total: 18600, status: "Sent", date: "2026-06-21" },
    { id: "QT-5085", customer: "Kalingalinga FC", items: "Pitch-side hoarding boards", total: 9400, status: "Approved", date: "2026-06-24" },
  ],

  invoices: [
    { id: "INV-9001", jobId: "JOB-2037", customer: "Zamtel Branding Dept.", amount: 5200, paid: 5200, date: "2026-06-22" },
    { id: "INV-9002", jobId: "JOB-2036", customer: "City Council - Comms", amount: 6400, paid: 3000, date: "2026-06-25" },
    { id: "INV-9003", jobId: "JOB-2031", customer: "Zamtel Branding Dept.", amount: 14800, paid: 0, date: "2026-06-26" },
  ],

  materials: [
    { id: "MAT-01", name: "PVC Banner Material (440gsm)", category: "Banner", unit: "sqm", stock: 142, reorder: 60, cost: 38 },
    { id: "MAT-02", name: "Self-Adhesive Vinyl - Gloss", category: "Vinyl", unit: "sqm", stock: 38, reorder: 50, cost: 52 },
    { id: "MAT-03", name: "Eco-Solvent Ink - Cyan", category: "Ink", unit: "litre", stock: 6, reorder: 8, cost: 410 },
    { id: "MAT-04", name: "Eco-Solvent Ink - Magenta", category: "Ink", unit: "litre", stock: 9, reorder: 8, cost: 410 },
    { id: "MAT-05", name: "Eco-Solvent Ink - Black", category: "Ink", unit: "litre", stock: 14, reorder: 8, cost: 410 },
    { id: "MAT-06", name: "Heat Transfer Vinyl - White", category: "Heat Transfer", unit: "metre", stock: 21, reorder: 15, cost: 95 },
    { id: "MAT-07", name: "Plain Cotton T-Shirts (M)", category: "T-Shirts", unit: "pcs", stock: 64, reorder: 40, cost: 65 },
    { id: "MAT-08", name: "Plain Cotton T-Shirts (L)", category: "T-Shirts", unit: "pcs", stock: 18, reorder: 40, cost: 65 },
    { id: "MAT-09", name: "Sublimation Mugs - 11oz", category: "Mugs", unit: "pcs", stock: 53, reorder: 30, cost: 28 },
    { id: "MAT-10", name: "Correx Board 5mm", category: "Other", unit: "sheet", stock: 9, reorder: 12, cost: 180 },
  ],

  materialTx: [
    { id: "TX-001", materialId: "MAT-01", type: "out", qty: 24, jobId: "JOB-2031", date: "2026-06-23", note: "Gazebo + banner print" },
    { id: "TX-002", materialId: "MAT-03", type: "out", qty: 1.2, jobId: "JOB-2031", date: "2026-06-23", note: "Cyan pass" },
    { id: "TX-003", materialId: "MAT-06", type: "out", qty: 8, jobId: "JOB-2033", date: "2026-06-24", note: "Jersey numbering" },
    { id: "TX-004", materialId: "MAT-07", type: "out", qty: 30, jobId: "JOB-2032", date: "2026-06-23", note: "Staff polos (M)" },
    { id: "TX-005", materialId: "MAT-08", type: "out", qty: 20, jobId: "JOB-2032", date: "2026-06-23", note: "Staff polos (L)" },
    { id: "TX-006", materialId: "MAT-02", type: "wastage", qty: 2.4, jobId: "JOB-2038", date: "2026-06-25", note: "Misprint - colour mismatch, reprinted" },
    { id: "TX-007", materialId: "MAT-01", type: "in", qty: 100, jobId: null, date: "2026-06-19", note: "Restock - supplier delivery" },
    { id: "TX-008", materialId: "MAT-04", type: "wastage", qty: 0.4, jobId: "JOB-2040", date: "2026-06-24", note: "Banding fault - rerun" },
    { id: "TX-009", materialId: "MAT-09", type: "out", qty: 30, jobId: "JOB-2035", date: "2026-06-24", note: "Sublimated mugs" },
    { id: "TX-010", materialId: "MAT-03", type: "in", qty: 5, jobId: null, date: "2026-06-15", note: "Restock - supplier delivery" },
  ],

  machines: [
    { id: "MCH-01", name: "Mutoh ValueJet 1638", type: "Large Format Printer", status: "Running", hours: 1842, lastMaint: "2026-06-01", nextMaint: "2026-07-01" },
    { id: "MCH-02", name: "Roland VersaCAMM SP-540", type: "Large Format Printer", status: "Idle", hours: 2390, lastMaint: "2026-05-20", nextMaint: "2026-06-20" },
    { id: "MCH-03", name: "Secabo TC2 Heat Press", type: "Heat Press", status: "Running", hours: 905, lastMaint: "2026-06-10", nextMaint: "2026-07-10" },
    { id: "MCH-04", name: "Graphtec FC9000 Cutter", type: "Contour Cutter", status: "Fault", hours: 1120, lastMaint: "2026-05-28", nextMaint: "2026-06-28" },
    { id: "MCH-05", name: "USCutter MH Series Cutter", type: "Contour Cutter", status: "Running", hours: 670, lastMaint: "2026-06-05", nextMaint: "2026-07-05" },
  ],

  machineLogs: [
    { id: "ML-01", machineId: "MCH-04", type: "fault", note: "Blade carriage not registering - reported by Lubinda", date: "2026-06-25" },
    { id: "ML-02", machineId: "MCH-02", type: "maintenance", note: "Routine head cleaning", date: "2026-05-20" },
    { id: "ML-03", machineId: "MCH-01", type: "maintenance", note: "Firmware update + nozzle check", date: "2026-06-01" },
    { id: "ML-04", machineId: "MCH-04", type: "downtime", note: "Awaiting replacement blade carriage part", date: "2026-06-25" },
  ],

  dispatch: [
    { id: "DSP-01", jobId: "JOB-2037", customer: "Zamtel Branding Dept.", method: "Pickup", status: "Delivered", date: "2026-06-25" },
    { id: "DSP-02", jobId: "JOB-2036", customer: "City Council - Comms", method: "Delivery", status: "Ready", date: "2026-06-28" },
    { id: "DSP-03", jobId: "JOB-2033", customer: "Kalingalinga FC", method: "Delivery", status: "Pending", date: "2026-06-30" },
  ],

  salesHistory: [
    { month: "Jan", sales: 38200 }, { month: "Feb", sales: 41500 }, { month: "Mar", sales: 39800 },
    { month: "Apr", sales: 46200 }, { month: "May", sales: 52100 }, { month: "Jun", sales: 58900 },
  ],
};

interface AppContextProps {
  state: AppState;
  addJob: (job: Omit<Job, 'id' | 'created'>) => void;
  updateJobStatus: (jobId: string, status: string) => void;
  addStock: (materialId: string, qty: number, note: string) => void;
  reportFault: (machineId: string, note: string) => void;
  confirmDispatch: (dispatchId: string) => void;
  convertToJob: (quotationId: string) => void;
  resetDB: () => void;
  isDelayed: (job: Job) => boolean;
  fmtMoney: (n: number) => string;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      const raw = localStorage.getItem('pressdesk_db');
      return raw ? JSON.parse(raw) : SEED;
    } catch (e) {
      return SEED;
    }
  });

  useEffect(() => {
    localStorage.setItem('pressdesk_db', JSON.stringify(state));
  }, [state]);

  const addJob = (jobData: Omit<Job, 'id' | 'created'>) => {
    const nextNum = 2030 + state.jobs.length + 1;
    const newJob: Job = {
      ...jobData,
      id: `JOB-${nextNum}`,
      created: new Date().toISOString().split('T')[0]
    };
    setState(prev => ({
      ...prev,
      jobs: [...prev.jobs, newJob]
    }));
  };

  const updateJobStatus = (jobId: string, status: string) => {
    setState(prev => {
      // Find the job
      const updatedJobs = prev.jobs.map(j => j.id === jobId ? { ...j, status } : j);
      
      // Handle automatic changes for inventory or dispatch if needed
      // Check if dispatch entry is needed when status becomes "Ready for Pickup" or "Delivered"
      let updatedDispatch = [...prev.dispatch];
      const job = prev.jobs.find(j => j.id === jobId);
      if (job && (status === "Ready for Pickup" || status === "Delivered")) {
        const dispatchExists = prev.dispatch.some(d => d.jobId === jobId);
        if (!dispatchExists) {
          const nextDispId = `DSP-${String(prev.dispatch.length + 1).padStart(2, '0')}`;
          updatedDispatch.push({
            id: nextDispId,
            jobId: jobId,
            customer: job.customer,
            method: "Delivery", // Default method
            status: status === "Delivered" ? "Delivered" : "Ready",
            date: new Date().toISOString().split('T')[0]
          });
        } else {
          updatedDispatch = updatedDispatch.map(d => d.jobId === jobId ? {
            ...d,
            status: status === "Delivered" ? "Delivered" : "Ready"
          } : d);
        }
      }

      return {
        ...prev,
        jobs: updatedJobs,
        dispatch: updatedDispatch
      };
    });
  };

  const addStock = (materialId: string, qty: number, note: string) => {
    setState(prev => {
      const updatedMaterials = prev.materials.map(m =>
        m.id === materialId ? { ...m, stock: m.stock + qty } : m
      );
      const newTx: MaterialTx = {
        id: `TX-${Date.now()}`,
        materialId,
        type: qty >= 0 ? 'in' : 'out',
        qty: Math.abs(qty),
        jobId: null,
        date: new Date().toISOString().split('T')[0],
        note
      };
      return {
        ...prev,
        materials: updatedMaterials,
        materialTx: [newTx, ...prev.materialTx]
      };
    });
  };

  const reportFault = (machineId: string, note: string) => {
    setState(prev => {
      const updatedMachines = prev.machines.map(m =>
        m.id === machineId ? { ...m, status: 'Fault' as const } : m
      );
      const newLog: MachineLog = {
        id: `ML-${Date.now()}`,
        machineId,
        type: 'fault',
        note,
        date: new Date().toISOString().split('T')[0]
      };
      return {
        ...prev,
        machines: updatedMachines,
        machineLogs: [newLog, ...prev.machineLogs]
      };
    });
  };

  const confirmDispatch = (dispatchId: string) => {
    setState(prev => {
      const dispatchItem = prev.dispatch.find(d => d.id === dispatchId);
      if (!dispatchItem) return prev;

      const updatedDispatch = prev.dispatch.map(d =>
        d.id === dispatchId ? { ...d, status: 'Delivered' as const } : d
      );

      // Also update corresponding job if exists
      const updatedJobs = prev.jobs.map(j =>
        j.id === dispatchItem.jobId ? { ...j, status: 'Delivered' } : j
      );

      return {
        ...prev,
        dispatch: updatedDispatch,
        jobs: updatedJobs
      };
    });
  };

  const convertToJob = (quotationId: string) => {
    setState(prev => {
      const q = prev.quotations.find(x => x.id === quotationId);
      if (!q) return prev;

      const nextNum = 2030 + prev.jobs.length + 1;
      const newJob: Job = {
        id: `JOB-${nextNum}`,
        customer: q.customer,
        title: q.items,
        specs: q.items,
        staff: prev.staff[0]?.name || "Unassigned",
        priority: "Medium",
        deadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 18 days later
        status: "New",
        created: new Date().toISOString().split('T')[0]
      };

      const updatedQuotations = prev.quotations.map(x =>
        x.id === quotationId ? { ...x, status: 'Converted' } : x
      );

      return {
        ...prev,
        jobs: [...prev.jobs, newJob],
        quotations: updatedQuotations
      };
    });
  };

  const resetDB = () => {
    setState(SEED);
  };

  const isDelayed = (job: Job) => {
    if (job.status === "Delivered") return false;
    return new Date(job.deadline) < new Date("2026-06-27");
  };

  const fmtMoney = (n: number) => {
    return "K " + Number(n).toLocaleString(undefined, { minimumFractionDigits: 0 });
  };

  return (
    <AppContext.Provider value={{
      state,
      addJob,
      updateJobStatus,
      addStock,
      reportFault,
      confirmDispatch,
      convertToJob,
      resetDB,
      isDelayed,
      fmtMoney
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
