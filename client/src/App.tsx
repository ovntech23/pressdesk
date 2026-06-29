import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { JobProduction } from './pages/JobProduction';
import { Customers } from './pages/Customers';
import { Quotations } from './pages/Quotations';
import { Inventory } from './pages/Inventory';
import { Machines } from './pages/Machines';
import { Staff } from './pages/Staff';
import { Dispatch } from './pages/Dispatch';
import { Reports } from './pages/Reports';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="jobs" element={<JobProduction />} />
            <Route path="crm" element={<Customers />} />
            <Route path="quotations" element={<Quotations />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="machines" element={<Machines />} />
            <Route path="staff" element={<Staff />} />
            <Route path="dispatch" element={<Dispatch />} />
            <Route path="reports" element={<Reports />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
