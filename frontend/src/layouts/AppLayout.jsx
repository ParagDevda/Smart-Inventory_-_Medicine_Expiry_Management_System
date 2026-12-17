import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
export default function AppLayout() {
  return <div className="app-shell"><Sidebar/><div className="main-shell"><Header/><main className="page-content"><Outlet/></main></div></div>
}
