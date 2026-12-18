import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import RoleRoute from './components/RoleRoute'
import Dashboard from './pages/Dashboard'
import Medicines from './pages/Medicines'
import MedicineDetail from './pages/MedicineDetail'
import Inventory from './pages/Inventory'
import { Expiry, LowStock } from './pages/Alerts'
import { NewSale, SalesHistory } from './pages/Sales'
import Reports from './pages/Reports'
import Login from './pages/Login'
import Register from './pages/Register'
import Users from './pages/Users'

export default function App() {
  return <Routes>
    <Route path="/login" element={<Login/>}/>
    <Route path="/register" element={<Register/>}/>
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
        {/* Backend: reports -> ADMIN/PHARMACIST, users -> ADMIN */}
        <Route element={<RoleRoute roles={['ADMIN', 'PHARMACIST']}/>}>
          <Route path="/reports" element={<Reports/>}/>
        </Route>
        <Route element={<RoleRoute roles={['ADMIN']}/>}>
          <Route path="/users" element={<Users/>}/>
        </Route>
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>
}
