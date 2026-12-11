import { useCallback, useEffect, useState } from 'react'
import { Users, ClipboardList, AlertCircle, CalendarCheck2, Plus, Download, MoreHorizontal, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import api, { err } from '../services/api'
import { Stat, Avatar, colorFor, Chip, Status, Modal, Field } from '../components/ui'
import { toCSV, dt, tm } from '../utils/format'
const ROLES = ['Senior CA', 'Junior CA', 'Article Assistant', 'Tax Consultant', 'HR Manager']
const STATUS = ['Active', 'Break', 'In Meeting', 'Inactive']
export default function Team() {
  const [d, setD] = useState({ list: [], stats: {} }), [q, setQ] = useState(''), [role, setRole] = useState(''), [modal, setModal] = useState(null), [form, setForm] = useState({}), [menu, setMenu] = useState(null), [detail, setDetail] = useState(null), [taskFor, setTaskFor] = useState(null), [clients, setClients] = useState([])
  const load = useCallback(() => api.get('/admin/employees', { params: { search: q || undefined, designation: role || undefined } }).then(r => setD(r.data)), [q, role])
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t) }, [load])
  useEffect(() => { api.get('/clients').then(r => setClients(r.data)) }, [])
  const s = d.stats, set = k => v => setForm({ ...form, [k]: v })
  const save = async e => { e.preventDefault(); try { form.id ? await api.put(`/admin/employees/${form.id}`, form) : await api.post('/admin/employees', form); toast.success('Saved'); setModal(null); load() } catch (x) { toast.error(err(x)) } }
  const del = async m => { if (confirm(`Delete ${m.name}? Their tasks will be unassigned.`)) { try { await api.delete(`/admin/employees/${m.id}`); toast.success('Deleted'); load() } catch (x) { toast.error(err(x)) } } }
  const assign = async e => { e.preventDefault(); try { await api.post('/tasks', { ...form, assigneeId: taskFor.id, status: 'Pending' }); toast.success('Task assigned'); setTaskFor(null); load() } catch (x) { toast.error(err(x)) } }
  const view = async m => setDetail((await api.get(`/admin/employees/${m.id}`)).data)
  const bar = (p) => p >= 95 ? 'bg-green-500' : p >= 85 ? 'bg-brand-500' : 'bg-red-500'
  return <div className="space-y-4" onClick={() => setMenu(null)}>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Stat label="Total Members" value={s.total ?? '–'} sub="Team directory" icon={Users} />
      <Stat label="Pending Tasks" value={s.pending ?? '–'} sub={`${s.dueToday ?? 0} Due Today`} subClass="text-red-500" icon={ClipboardList} accent="border-l-orange-500" tint="bg-orange-50 text-orange-600" />
      <Stat label="Deadlines / Overdue" value={s.overdue ?? '–'} sub={`${s.overdue ?? 0} Overdue`} subClass="text-red-500" icon={AlertCircle} accent="border-l-red-500" tint="bg-red-50 text-red-600" />
      <Stat label="Attendance" value={`${s.attendance ?? 0}%`} sub="Average attendance" icon={CalendarCheck2} accent="border-l-green-500" tint="bg-green-50 text-green-600" /></div>
    <div className="flex flex-wrap justify-between gap-3"><div className="flex gap-2"><div className="relative"><Search size={14} className="absolute left-3 top-3 text-slate-400" /><input className="input pl-8 w-52" placeholder="Search employees…" value={q} onChange={e => setQ(e.target.value)} /></div>
      <select className="input w-auto" value={role} onChange={e => setRole(e.target.value)}><option value="">Filter Role</option>{ROLES.map(r => <option key={r}>{r}</option>)}</select></div>
      <button className="btn btn-primary" onClick={() => { setForm({ designation: 'Junior CA' }); setModal({}) }}><Plus size={14} />Add Member</button></div>
    <div className="card overflow-hidden"><div className="p-5 flex justify-between"><div><div className="font-bold">All Team Members</div><div className="text-[11px] text-slate-400">{d.list.length} members</div></div>
      <button className="btn" onClick={() => toCSV(d.list.map(e => ({ Name: e.name, Email: e.email, Role: e.designation, Attendance: e.attendancePct + '%', Status: e.status })), 'team')}><Download size={14} />Export</button></div>
      <div className="overflow-x-auto"><table className="w-full"><thead><tr>{['Member', 'Role', 'Attendance History', 'Status', 'Actions'].map(c => <th className="th" key={c}>{c}</th>)}</tr></thead><tbody>
        {d.list.map((m, i) => <tr key={m.id}><td className="td"><div className="flex items-center gap-3"><Avatar name={m.name} color={colorFor(i)} size="w-10 h-10" /><div><div className="font-semibold">{m.name}</div><div className="text-[11px] text-slate-400">{m.email}</div></div></div></td>
          <td className="td"><Chip>{m.designation}</Chip></td><td className="td"><div className="flex items-center gap-2 w-40"><div className="h-1 flex-1 bg-slate-100 rounded"><div className={`h-1 rounded ${bar(m.attendancePct)}`} style={{ width: `${m.attendancePct}%` }} /></div><span className="text-xs">{m.attendancePct}%</span></div></td>
          <td className="td"><Status s={m.status} /></td>
          <td className="td relative"><button className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center" onClick={e => { e.stopPropagation(); setMenu(menu === m.id ? null : m.id) }}><MoreHorizontal size={14} /></button>
            {menu === m.id && <div className="absolute right-4 top-12 z-10 card w-44 py-1 text-sm shadow-lg">{[['View details', () => view(m)], ['Edit / change status', () => { setForm(m); setModal(m) }], ['Assign task', () => { setForm({ priority: 'Medium', type: 'General' }); setTaskFor(m) }], ['View attendance', () => view(m)], ['Delete', () => del(m)]].map(([l, f]) => <button key={l} className={`block w-full text-left px-3 py-1.5 hover:bg-slate-50 ${l === 'Delete' ? 'text-red-500' : ''}`} onClick={f}>{l}</button>)}</div>}</td></tr>)}
        {!d.list.length && <tr><td colSpan={5} className="td text-center text-slate-400 py-8">No team members</td></tr>}</tbody></table></div></div>
    {modal && <Modal title={form.id ? 'Edit Member' : 'Add Team Member'} onClose={() => setModal(null)}><form onSubmit={save} className="grid grid-cols-2 gap-3">
      <Field f={{ label: 'Name', required: true }} value={form.name} onChange={set('name')} /><Field f={{ label: 'Email', type: 'email', required: true }} value={form.email} onChange={set('email')} />
      <Field f={{ label: 'Phone' }} value={form.phone} onChange={set('phone')} /><Field f={{ label: 'Role', type: 'select', options: ROLES, required: true }} value={form.designation} onChange={set('designation')} />
      {form.id ? <Field f={{ label: 'Status', type: 'select', options: STATUS }} value={form.status} onChange={set('status')} /> : <Field f={{ label: 'Initial password (default Welcome@123)' }} value={form.password} onChange={set('password')} />}
      <div className="col-span-2 flex justify-end gap-2"><button type="button" className="btn" onClick={() => setModal(null)}>Cancel</button><button className="btn btn-primary">Save</button></div></form></Modal>}
    {taskFor && <Modal title={`Assign task to ${taskFor.name}`} onClose={() => setTaskFor(null)}><form onSubmit={assign} className="grid grid-cols-2 gap-3">
      <Field f={{ label: 'Title', required: true, full: true }} value={form.title} onChange={set('title')} /><Field f={{ label: 'Client', type: 'select', options: clients.map(c => ({ value: c.id, label: c.name })) }} value={form.clientId} onChange={set('clientId')} />
      <Field f={{ label: 'Due date', type: 'date', required: true }} value={form.dueDate} onChange={set('dueDate')} /><Field f={{ label: 'Type', type: 'select', options: ['GST', 'ITR', 'TDS', 'ROC', 'Audit', 'Documents', 'General'] }} value={form.type} onChange={set('type')} /><Field f={{ label: 'Priority', type: 'select', options: ['High', 'Medium', 'Low'] }} value={form.priority} onChange={set('priority')} />
      <div className="col-span-2 flex justify-end gap-2"><button type="button" className="btn" onClick={() => setTaskFor(null)}>Cancel</button><button className="btn btn-primary">Assign</button></div></form></Modal>}
    {detail && <Modal wide title={detail.name} onClose={() => setDetail(null)}><div className="text-sm text-slate-500 mb-3">{detail.designation} · {detail.email} · Leave balance {detail.leaveBalance} days</div>
      <div className="grid md:grid-cols-2 gap-4"><div><div className="font-semibold text-sm mb-1">Tasks ({detail.tasks.length})</div><div className="max-h-52 overflow-auto text-xs space-y-1">{detail.tasks.map(t => <div key={t.id} className="flex justify-between border-b py-1"><span>{t.title}</span><Status s={t.status} /></div>)}</div></div>
        <div><div className="font-semibold text-sm mb-1">Recent attendance</div><div className="max-h-52 overflow-auto text-xs space-y-1">{detail.attendance.map(a => <div key={a.id} className="flex justify-between border-b py-1"><span>{dt(a.date)}</span><span>{tm(a.checkIn)}–{tm(a.checkOut)} · {a.hours ?? '–'}h</span></div>)}</div></div></div></Modal>}
  </div>
}
