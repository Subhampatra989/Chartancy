import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './layouts/Layout'
import { Login, Register, Forgot, Reset } from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Team from './pages/Team'
import Payments from './pages/Payments'
import { Acquisition, Clients, ClientProfile, Tasks, AnnouncementsAdmin, Notifications, AttendanceAdmin, Reports, Overview, Help, Settings } from './pages/Modules'
import { Compliance, Documents, CADashboard, JuniorDashboard, JuniorAttendance, JuniorTasks, JuniorLeaves, JuniorNotes, ClientDashboard, ClientProfileEdit, ClientInvoices, ClientPayments, ClientCompliance } from './pages/Portals'
import { home } from './utils/format'
const Guard = ({ role, children }) => { const { user, loading } = useAuth(); if (loading) return <div className="p-10 text-slate-400">Loading…</div>; if (!user) return <Navigate to="/login" replace />; if (user.role !== role) return <Navigate to={home(user.role)} replace />; return children }
const Root = () => { const { user, loading } = useAuth(); return loading ? null : <Navigate to={user ? home(user.role) : '/login'} replace /> }
export default function App() {
  return <Routes>
    <Route path="/" element={<Root />} /><Route path="/login" element={<Login />} /><Route path="/register" element={<Register />} /><Route path="/forgot" element={<Forgot />} /><Route path="/reset" element={<Reset />} />
    <Route path="/admin" element={<Guard role="ADMIN"><Layout /></Guard>}>
      <Route index element={<Dashboard />} /><Route path="overview" element={<Overview base="/admin" />} /><Route path="acquisition" element={<Acquisition />} /><Route path="team" element={<Team />} />
      <Route path="clients" element={<Clients base="/admin" />} /><Route path="clients/:id" element={<ClientProfile base="/admin" />} /><Route path="payments" element={<Payments />} /><Route path="attendance" element={<AttendanceAdmin />} />
      <Route path="announcements" element={<AnnouncementsAdmin />} /><Route path="reports" element={<Reports />} /><Route path="compliance" element={<Compliance />} /><Route path="documents" element={<Documents canVerify />} /><Route path="tasks" element={<Tasks />} />
      <Route path="settings" element={<Settings />} /><Route path="help" element={<Help />} /></Route>
    <Route path="/ca" element={<Guard role="CA"><Layout /></Guard>}>
      <Route index element={<CADashboard />} /><Route path="clients" element={<Clients base="/ca" />} /><Route path="clients/:id" element={<ClientProfile base="/ca" />} /><Route path="calendar" element={<Compliance />} /><Route path="documents" element={<Documents canVerify />} /><Route path="tasks" element={<Tasks />} /><Route path="notifications" element={<Notifications />} /><Route path="help" element={<Help />} /></Route>
    <Route path="/junior" element={<Guard role="JUNIOR_CA"><Layout /></Guard>}>
      <Route index element={<JuniorDashboard />} /><Route path="attendance" element={<JuniorAttendance />} /><Route path="tasks" element={<JuniorTasks />} /><Route path="leaves" element={<JuniorLeaves />} /><Route path="notes" element={<JuniorNotes />} /><Route path="notifications" element={<Notifications />} /><Route path="help" element={<Help />} /></Route>
    <Route path="/client" element={<Guard role="CLIENT"><Layout /></Guard>}>
      <Route index element={<ClientDashboard />} /><Route path="profile" element={<ClientProfileEdit />} /><Route path="documents" element={<Documents isClient />} /><Route path="compliance" element={<ClientCompliance />} /><Route path="invoices" element={<ClientInvoices />} /><Route path="payments" element={<ClientPayments />} /><Route path="notifications" element={<Notifications />} /><Route path="help" element={<Help />} /></Route>
    <Route path="*" element={<Root />} /></Routes>
}
