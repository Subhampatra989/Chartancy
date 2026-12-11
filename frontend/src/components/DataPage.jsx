// Generic CRUD page: search, filter, add/edit modal, delete, CSV export. Used by many modules.
import { useCallback, useEffect, useState } from 'react'
import { Plus, Search, Download, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api, { err } from '../services/api'
import { Modal, Field, Table } from './ui'
import { toCSV } from '../utils/format'
export default function DataPage({ title, endpoint, cols, fields, filters = [], canAdd = true, canEdit = true, canDelete = true, extraActions, stats, transform, addLabel = 'Add', exportName, prefix }) {
  const [rows, setRows] = useState([]), [q, setQ] = useState(''), [fv, setFv] = useState({}), [modal, setModal] = useState(null), [form, setForm] = useState({}), [loading, setLoading] = useState(true)
  const load = useCallback(() => { setLoading(true); api.get(endpoint, { params: { search: q || undefined, ...fv } }).then(r => setRows(transform ? transform(r.data) : r.data)).catch(e => toast.error(err(e))).finally(() => setLoading(false)) }, [endpoint, q, fv])
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t) }, [load])
  const open = (row) => { setForm(row ? Object.fromEntries(fields.map(f => [f.name, f.type === 'date' ? (row[f.name] ? String(row[f.name]).slice(0, 10) : '') : row[f.name]])) : {}); setModal(row || {}) }
  const save = async (e) => { e.preventDefault(); try { modal.id ? await api.put(`${endpoint}/${modal.id}`, form) : await api.post(endpoint, form); toast.success('Saved'); setModal(null); load() } catch (x) { toast.error(err(x)) } }
  const del = async (r) => { if (!confirm('Delete this record?')) return; try { await api.delete(`${endpoint}/${r.id}`); toast.success('Deleted'); load() } catch (x) { toast.error(err(x)) } }
  const flat = () => rows.map(r => Object.fromEntries(cols.filter(c => c.csv !== false).map(c => [c.label, c.text ? c.text(r) : r[c.key]])))
  return <div className="space-y-4">
    {stats && <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{stats(rows)}</div>}
    <div className="flex flex-wrap gap-3 items-center justify-between">
      <div className="flex gap-2 flex-wrap"><div className="relative"><Search size={14} className="absolute left-3 top-3 text-slate-400" /><input className="input pl-8 w-56" placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} /></div>
        {filters.map(f => <select key={f.name} className="input w-auto" value={fv[f.name] || ''} onChange={e => setFv({ ...fv, [f.name]: e.target.value })}><option value="">{f.label}</option>{f.options.map(o => <option key={o}>{o}</option>)}</select>)}</div>
      <div className="flex gap-2"><button className="btn" onClick={() => toCSV(flat(), exportName || title)}><Download size={14} />Export</button>
        {canAdd && <button className="btn btn-primary" onClick={() => open()}><Plus size={14} />{addLabel}</button>}</div></div>
    <div className="card overflow-hidden"><div className="px-5 pt-4 font-bold">{title} <span className="text-xs text-slate-400 font-medium ml-1">{rows.length} total</span></div>
      <Table cols={[...cols.map(c => c.label), 'Actions']}>
        {rows.map(r => <tr key={r.id} className="hover:bg-slate-50/60">{cols.map(c => <td key={c.label} className="td">{c.render ? c.render(r) : (r[c.key] ?? '—')}</td>)}
          <td className="td"><div className="flex gap-1.5 items-center">{extraActions?.(r, load)}{canEdit && <button title="Edit" className="p-1.5 rounded-lg hover:bg-slate-100" onClick={() => open(r)}><Pencil size={14} /></button>}{canDelete && <button title="Delete" className="p-1.5 rounded-lg hover:bg-red-50 text-red-500" onClick={() => del(r)}><Trash2 size={14} /></button>}</div></td></tr>)}
        {!rows.length && <tr><td colSpan={cols.length + 1} className="td text-center text-slate-400 py-10">{loading ? 'Loading…' : 'No records found'}</td></tr>}
      </Table></div>
    {modal && <Modal title={`${modal.id ? 'Edit' : 'Add'} ${title}`} onClose={() => setModal(null)} wide><form onSubmit={save} className="grid grid-cols-2 gap-3">
      {fields.map(f => <Field key={f.name} f={f} value={form[f.name]} onChange={v => setForm({ ...form, [f.name]: v })} />)}
      <div className="col-span-2 flex justify-end gap-2 mt-2"><button type="button" className="btn" onClick={() => setModal(null)}>Cancel</button><button className="btn btn-primary">Save</button></div></form></Modal>}
  </div>
}
