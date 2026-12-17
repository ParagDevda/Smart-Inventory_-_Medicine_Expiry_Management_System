import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import Dashboard from './pages/Dashboard'
import Medicines from './pages/Medicines'
import MedicineDetail from './pages/MedicineDetail'
import Inventory from './pages/Inventory'
import { Expiry, LowStock } from './pages/Alerts'
import { NewSale, SalesHistory } from './pages/Sales'
import Reports from './pages/Reports'
import Login from './pages/Login'

export default function App() {
  return <Routes>
    <Route path="/login" element={<Login/>}/>
    <Route element={<ProtectedRoute/>}>
      <Route element={<AppLayout/>}>
        <Route path="/" element={<Dashboard/>}/>
        <Route path="/medicines" element={<Medicines/>}/>
        <Route path="/medicines/:id" element={<MedicineDetail/>}/>
        <Route path="/batches" element={<Inventory/>}/>
        <Route path="/inventory" element={<Navigate to="/batches" replace/>}/>
        <Route path="/low-stock" element={<LowStock/>}/>
        <Route path="/expiry" element={<Expiry/>}/>
        <Route path="/sales/new" element={<NewSale/>}/>
        <Route path="/sales" element={<SalesHistory/>}/>
        <Route path="/reports" element={<Reports/>}/>
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>
}
