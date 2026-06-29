import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import * as Icons from 'lucide-react';

export const Regmark: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} style={style}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
    <line x1="12" y1="0" x2="12" y2="24" stroke="currentColor" strokeWidth="1.6" />
    <line x1="0" y1="12" x2="24" y2="12" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export const DynamicIcon = ({ name, className, style }: { name: string; className?: string; style?: React.CSSProperties }) => {
  const map: Record<string, keyof typeof Icons> = {
    'layout-dashboard': 'LayoutDashboard',
    'clipboard-list': 'ClipboardList',
    'users': 'Users',
    'file-text': 'FileText',
    'boxes': 'Boxes',
    'settings-2': 'Settings2',
    'user-check': 'UserCheck',
    'truck': 'Truck',
    'bar-chart-3': 'BarChart',
    'search': 'Search',
    'bell': 'Bell',
    'alert-triangle': 'AlertTriangle',
    'wrench': 'Wrench',
    'clock': 'Clock',
    'printer': 'Printer',
    'flame': 'Flame',
    'scissors': 'Scissors',
    'plus': 'Plus',
    'x': 'X',
    'check-circle-2': 'CheckCircle2',
    'play-circle': 'PlayCircle',
    'inbox': 'Inbox'
  };

  const lucideName = map[name] || 'Cog';
  const Component = (Icons[lucideName] || Icons.Cog) as React.ComponentType<any>;
  return <Component className={className} style={style} />;
};

const NAV = [
  { id: "dashboard", label: "Dashboard", href: "/", icon: "layout-dashboard" },
  { id: "jobs", label: "Job Production", href: "/jobs", icon: "clipboard-list" },
  { id: "crm", label: "Customers", href: "/crm", icon: "users" },
  { id: "quotations", label: "Quotes & Sales", href: "/quotations", icon: "file-text" },
  { id: "inventory", label: "Inventory", href: "/inventory", icon: "boxes" },
  { id: "machines", label: "Machines", href: "/machines", icon: "settings-2" },
  { id: "staff", label: "Staff Productivity", href: "/staff", icon: "user-check" },
  { id: "dispatch", label: "Dispatch", href: "/dispatch", icon: "truck" },
  { id: "reports", label: "Reports", href: "/reports", icon: "bar-chart-3" },
];

export const Layout: React.FC = () => {
  const { state } = useApp();
  const location = useLocation();

  // Find page title and subtitle from navigation
  const currentNav = NAV.find(n => n.href === location.pathname);
  const title = currentNav ? currentNav.label : "PressDesk";
  
  const subtitleMap: Record<string, string> = {
    "/": `Northbank Print & Brand Co. — overview as of ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`,
    "/jobs": "Track every job through its production stage",
    "/crm": "Customer database, order history and payment record",
    "/quotations": "Generate quotations, convert approved quotes into jobs, track payments",
    "/inventory": "Material stock, consumption per job, and wastage tracking",
    "/machines": "Usage, downtime, maintenance schedule and fault reporting",
    "/staff": "Jobs handled, completion rates and error tracking per staff member",
    "/dispatch": "Track completed jobs through pickup or delivery to confirmed receipt",
    "/reports": "Sales, profitability, consumption, customers, staff and machine performance"
  };

  const subtitle = subtitleMap[location.pathname] || "";

  return (
    <div className="bg-paper text-ink font-sans min-h-screen">
      {/* Sidebar */}
      <div id="sidebar-root">
        <div className="brand">
          <Regmark className="regmark" style={{ width: 22, height: 22, color: '#7C86D6' }} />
          <div>
            <div className="brand-word">PRESSDESK</div>
            <div className="brand-sub">Production ERP</div>
          </div>
        </div>
        
        <div className="nav-section-label">Operations</div>
        <nav>
          {NAV.slice(0, 5).map(item => (
            <NavLink
              key={item.id}
              to={item.href}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <DynamicIcon name={item.icon} style={{ width: 17, height: 17 }} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        
        <div className="nav-section-label">Resources</div>
        <nav>
          {NAV.slice(5).map(item => (
            <NavLink
              key={item.id}
              to={item.href}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <DynamicIcon name={item.icon} style={{ width: 17, height: 17 }} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        
        <div style={{ flex: 1 }}></div>
        <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid rgba(255,255,255,.08)', fontSize: '.72rem', color: '#7E86C2' }}>
          <div style={{ fontWeight: 600, color: '#C9CCE8' }}>{state.meta.currentUser}</div>
          <div>{state.meta.role}</div>
        </div>
      </div>

      {/* Main Shell */}
      <div className="main-shell" style={{ marginLeft: '15rem' }}>
        {/* Topbar */}
        <div id="topbar-root">
          <div>
            <div className="page-title">{title}</div>
            {subtitle && <div className="page-sub">{subtitle}</div>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <DynamicIcon name="search" style={{ position: 'absolute', left: '.6rem', top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#757B82' }} />
              <input
                type="text"
                placeholder="Search jobs, customers, materials…"
                style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: '.4rem', padding: '.5rem .8rem .5rem 2rem', fontSize: '.8rem', width: 260 }}
              />
            </div>
            <button className="btn-ghost" style={{ padding: '.5rem', borderRadius: '.4rem', lineHeight: 0 }}>
              <DynamicIcon name="bell" style={{ width: 16, height: 16 }} />
            </button>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--press-blue)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Archivo",sans-serif', fontWeight: 700, fontSize: '.78rem' }}>
              MB
            </div>
          </div>
        </div>

        {/* Content */}
        <Outlet />
      </div>
    </div>
  );
};
