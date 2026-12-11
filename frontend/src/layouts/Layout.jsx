import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LayoutGrid, Building2, Target, Users, Briefcase, CreditCard, CalendarCheck, Megaphone, BarChart3, Settings, LifeBuoy, Search, Bell, Menu, LogOut, ShieldCheck, FileText, ListChecks, Clock, Plane, StickyNote, User, Calendar } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Avatar } from '../components/ui'
import api from '../services/api'
const NAV = {
  ADMIN: { base: '/admin', title: 'Admin Portal', main: [['', 'Dashboard', LayoutGrid], ['overview', 'Company Overview', Building2], ['acquisition', 'Client Acquisition', Target], ['team', 'Team Management', Users], ['clients', 'Clients', Briefcase], ['payments', 'Client Payments', CreditCard], ['attendance', 'Attendance & Leave', CalendarCheck], ['announcements', 'Announcements', Megaphone], ['reports', 'Reports & Analytics', BarChart3]], sys: [['settings', 'Settings', Settings], ['help', 'Help & Support', LifeBuoy]] },
  CA: { base: '/ca', title: 'Senior CA Portal', main: [['', 'Compliance Overview', ShieldCheck], ['clients', 'Client Management', Briefcase], ['calendar', 'Filing Schedules', Calendar], ['documents', 'Documents & OCR', FileText], ['tasks', 'Assigned Tasks', ListChecks], ['notifications', 'Notifications', Bell]], sys: [['help', 'Help & Support', LifeBuoy]] },
  JUNIOR_CA: { base: '/junior', title: 'Junior CA Portal', main: [['', 'Dashboard', LayoutGrid], ['attendance', 'Attendance', Clock], ['tasks', 'Assigned Tasks', ListChecks], ['leaves', 'Leave Applications', Plane], ['notes', 'Client Notes', StickyNote], ['notifications', 'Notifications', Bell]], sys: [['help', 'Help & Support', LifeBuoy]] },
  CLIENT: { base: '/client', title: 'Client Portal', main: [['', 'Dashboard', LayoutGrid], ['profile', 'Profile', User], ['documents', 'Documents', FileText], ['compliance', 'Compliance Status', ShieldCheck], ['invoices', 'Invoices', CreditCard], ['payments', 'Payment Records', Briefcase], ['notifications', 'Notifications', Bell]], sys: [['help', 'Help & Support', LifeBuoy]] }
}
export default function Layout() {
  const { user, logout } = useAuth(), nav = useNavigate(), loc = useLocation(), cfg = NAV[user.role], [open, setOpen] = useState(false), [unread, setUnread] = useState(0), [q, setQ] = useState('')
  useEffect(() => { setOpen(false); api.get('/common/notifications').then(r => setUnread(r.data.filter(n => !n.read).length)).catch(() => {}) }, [loc.pathname])
  useEffect(() => { const h = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); document.getElementById('gs')?.focus() } }; addEventListener('keydown', h); return () => removeEventListener('keydown', h) }, [])
  const all = [...cfg.main, ...cfg.sys]
  const cur = all.find(([p]) => loc.pathname === (p ? `${cfg.base}/${p}` : cfg.base))?.[1] || all.find(([p]) => p && loc.pathname.startsWith(`${cfg.base}/${p}`))?.[1] || 'Dashboard'
  const search = (e) => { e.preventDefault(); const m = all.find(([, l]) => l.toLowerCase().includes(q.toLowerCase())); if (m && q) { nav(m[0] ? `${cfg.base}/${m[0]}` : cfg.base); setQ('') } }
  const Item = ([p, label, Icon]) => <NavLink key={p} end={p === ''} to={p ? `${cfg.base}/${p}` : cfg.base} className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium ${isActive ? 'bg-brand-100 text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}><Icon size={16} />{label}</NavLink>
  return <div className="min-h-screen flex">
    {open && <div className="fixed inset-0 bg-black/30 z-30 lg:hidden" onClick={() => setOpen(false)} />}
    <aside className={`fixed lg:sticky top-0 h-screen z-40 w-60 bg-white border-r border-slate-200 p-4 flex flex-col transition-transform ${open ? '' : '-translate-x-full lg:translate-x-0'}`}>
      <div className="flex items-center gap-3 mb-4 px-1"><div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-brand-500 text-white font-bold flex items-center justify-center">{cfg.title[0]}</div><div className="font-bold">{cfg.title}</div></div>
      <form onSubmit={search} className="relative mb-4"><Search size={14} className="absolute left-3 top-3 text-slate-400" /><input id="gs" value={q} onChange={e => setQ(e.target.value)} className="input pl-8" placeholder="Search... (Ctrl+K)" /></form>
      <div className="text-[10px] font-semibold text-slate-400 px-3 mb-1">MAIN</div><nav className="space-y-0.5 flex-1 overflow-auto">{cfg.main.map(Item)}</nav>
      <div className="text-[10px] font-semibold text-slate-400 px-3 mb-1 mt-3">SYSTEM</div><nav className="space-y-0.5">{cfg.sys.map(Item)}<button onClick={() => { logout(); nav('/login') }} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-red-500 hover:bg-red-50"><LogOut size={16} />Logout</button></nav>
    </aside>
    <div className="flex-1 min-w-0">
      <header className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3"><button className="lg:hidden" onClick={() => setOpen(true)}><Menu /></button><h1 className="font-bold text-lg">{cur}</h1></div>
        <div className="flex items-center gap-3"><span className="hidden sm:flex items-center gap-2 text-xs bg-slate-100 rounded-lg px-3 py-1.5 text-slate-600"><Calendar size={13} />{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
          <button className="relative" onClick={() => nav(user.role === 'ADMIN' ? '/admin/announcements' : `${cfg.base}/notifications`)}><Bell size={18} />{unread > 0 && <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center">{unread}</span>}</button>
          <div title={user.name}><Avatar name={user.name} color="bg-brand-500" /></div></div></header>
      <main className="p-5 max-w-[1400px]"><Outlet /></main></div></div>
}
