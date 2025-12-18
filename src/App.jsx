import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import NewOrder from './pages/NewOrder';
import OrderDetail from './pages/OrderDetail';
import Patients from './pages/Patients';
import PatientHistory from './pages/PatientHistory';
import Samples from './pages/Samples';
import Analytics from './pages/Analytics';
import Inventory from './pages/Inventory';
import Kanban from './pages/Kanban';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="nueva-orden" element={<NewOrder />} />
          <Route path="orden/:id" element={<OrderDetail />} />
          <Route path="pacientes" element={<Patients />} />
          <Route path="paciente/:id" element={<PatientHistory />} />
          <Route path="muestras" element={<Samples />} />
          <Route path="analitica" element={<Analytics />} />
          <Route path="inventario" element={<Inventory />} />
          <Route path="tablero" element={<Kanban />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
