import { X } from 'lucide-react'
import { initials } from '../utils/format'
export const Modal = ({ title, onClose, children, wide }) => (
  <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <div className={`card w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} max-h-[90vh] overflow-auto p-6`}>
      <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-lg">{title}</h3><button onClick={onClose}><X size={18} /></button></div>{children}</div></div>)
export const Avatar = ({ name, color = 'bg-brand-500', size = 'w-9 h-9' }) => <div className={`${size} ${color} rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0`}>{initials(name)}</div>
const AV = ['bg-violet-500', 'bg-blue-500', 'bg-orange-500', 'bg-green-500', 'bg-red-500', 'bg-pink-500', 'bg-teal-500']
export const colorFor = (i) => AV[i % AV.length]
export const Stat = ({ label, value, sub, icon: Icon, accent = 'border-l-brand-500', subClass = 'text-green-600', tint = 'bg-brand-50 text-brand-600' }) => (
  <div className={`card border-l-4 ${accent} p-4 flex justify-between items-start`}>
    <div><div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</div><div className="text-2xl font-extrabold mt-1">{value}</div>{sub && <div className={`text-[11px] mt-1 font-medium ${subClass}`}>{sub}</div>}</div>
    {Icon && <div className={`p-2 rounded-lg ${tint}`}><Icon size={18} /></div>}</div>)
const DOT = { Paid: 'bg-green-500 text-green-700', Filed: 'bg-green-500 text-green-700', Active: 'bg-green-500 text-green-700', Approved: 'bg-green-500 text-green-700', Completed: 'bg-green-500 text-green-700', Verified: 'bg-green-500 text-green-700', Converted: 'bg-green-500 text-green-700',
  Overdue: 'bg-red-500 text-red-600', Rejected: 'bg-red-500 text-red-600', Break: 'bg-red-500 text-red-600', Inactive: 'bg-slate-400 text-slate-500', Partial: 'bg-orange-500 text-orange-700', Pending: 'bg-amber-500 text-amber-600', 'In Meeting': 'bg-red-500 text-red-600', 'In Progress': 'bg-blue-500 text-blue-700', New: 'bg-blue-500 text-blue-700' }
export const Status = ({ s }) => { const c = DOT[s] || 'bg-slate-400 text-slate-600'; return <span className={`badge ${c.split(' ')[1]}`}><i className={`w-1.5 h-1.5 rounded-full ${c.split(' ')[0]}`} />{s}</span> }
export const Chip = ({ children }) => <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-medium">{children}</span>
export const Table = ({ cols, children }) => <div className="overflow-x-auto"><table className="w-full"><thead><tr>{cols.map(c => <th key={c} className="th">{c}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
export const Field = ({ f, value, onChange }) => (
  <div className={f.full ? 'col-span-2' : ''}><label className="label">{f.label}</label>
    {f.type === 'select' ? <select className="input" value={value ?? ''} onChange={e => onChange(e.target.value)} required={f.required}><option value="">Select…</option>{(f.options || []).map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}</select>
      : f.type === 'textarea' ? <textarea className="input" rows={3} value={value ?? ''} onChange={e => onChange(e.target.value)} required={f.required} />
      : <input className="input" type={f.type || 'text'} value={value ?? ''} onChange={e => onChange(e.target.value)} required={f.required} min={f.min} />}</div>)
