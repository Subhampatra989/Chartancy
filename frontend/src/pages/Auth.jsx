import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, Moon, Sun, Landmark } from 'lucide-react'
import toast from 'react-hot-toast'
import api, { err } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { home } from '../utils/format'
const TopBar = () => { const [d, setD] = useState(document.documentElement.classList.contains('dark')); return <header className="bg-white/80 backdrop-blur border-b border-slate-100 px-6 py-3 flex items-center justify-between">
  <div className="flex items-center gap-10"><Link to="/login" className="flex items-center gap-2 font-bold text-lg"><span className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center"><Landmark size={16} /></span>Chartancy</Link>
    <nav className="hidden md:flex gap-6 text-xs text-slate-600">{['Features', 'Solutions', 'Workflows', 'Pricing', 'FAQ'].map(x => <a key={x} href={`#${x.toLowerCase()}`} onClick={e => { e.preventDefault(); toast(`${x}: marketing page is outside this build's scope`, { icon: 'ℹ️' }) }}>{x}</a>)}</nav></div>
  <div className="flex items-center gap-4"><button className="p-2 rounded-lg border border-slate-200" onClick={() => { document.documentElement.classList.toggle('dark'); setD(!d) }}>{d ? <Sun size={14} /> : <Moon size={14} />}</button>
    <Link to="/login" className="text-xs font-medium">Login</Link><Link to="/register" className="btn btn-primary !py-1.5">Sign Up</Link></div></header> }
const Shell = ({ title, sub, children }) => <div className="min-h-screen bg-gradient-to-b from-[#f4f3ff] to-white"><TopBar /><div className="flex justify-center px-4 pt-14 pb-10"><div className="card w-full max-w-[400px] p-8 shadow-xl">
  <div className="w-9 h-9 mx-auto rounded-lg bg-brand-600 text-white flex items-center justify-center mb-3"><Landmark size={16} /></div><h2 className="text-center text-2xl font-extrabold">{title}</h2><p className="text-center text-xs text-slate-500 mt-1 mb-5">{sub}</p>{children}</div></div></div>
const Pw = ({ value, onChange, placeholder = '••••••••' }) => { const [s, setS] = useState(false); return <div className="relative"><input className="input pr-9" type={s ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} required /><button type="button" className="absolute right-3 top-2.5 text-slate-400" onClick={() => setS(!s)}>{s ? <EyeOff size={15} /> : <Eye size={15} />}</button></div> }
export function Login() {
  const [role, setRole] = useState('ADMIN'), [email, setEmail] = useState('admin@chartancy.demo'), [pw, setPw] = useState('Demo@1234'), [rem, setRem] = useState(false), [busy, setBusy] = useState(false), { login } = useAuth(), nav = useNavigate()
  const tabs = [['ADMIN', 'Admin'], ['CA', 'CA'], ['JUNIOR_CA', 'Junior CA']], label = (tabs.find(t => t[0] === role) || [0, 'Client'])[1]
  const submit = async (e) => { e.preventDefault(); setBusy(true); try { const u = await login(email, pw, role, rem); nav(home(u.role)) } catch (x) { toast.error(err(x)) } setBusy(false) }
  const demo = { ADMIN: 'admin@chartancy.demo', CA: 'aman@firmca.in', JUNIOR_CA: 'priya@firmca.in', CLIENT: 'client@chartancy.demo' }
  return <Shell title="Welcome to Chartancy" sub="Access your role-specific practice management portal.">
    <div className="grid grid-cols-3 bg-slate-50 border border-slate-100 rounded-xl p-1 mb-4">{tabs.map(([k, l]) => <button key={k} type="button" onClick={() => { setRole(k); setEmail(({ADMIN:'admin@chartancy.demo',CA:'aman@firmca.in',JUNIOR_CA:'priya@firmca.in'})[k]); setPw('Demo@1234') }} className={`py-1.5 text-xs font-semibold rounded-lg ${role === k ? 'bg-brand-600 text-white shadow' : 'text-slate-600'}`}>{l}</button>)}</div>
    <form onSubmit={submit} className="space-y-3"><div><label className="label">Email Address</label><input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="partner@yourfirm.com" required /></div>
      <div><label className="label">Password</label><Pw value={pw} onChange={setPw} /></div>
      <div className="flex justify-between text-[11px]"><label className="flex items-center gap-1.5 text-slate-600"><input type="checkbox" checked={rem} onChange={e => setRem(e.target.checked)} />Remember Me</label><Link to="/forgot" className="text-brand-600 font-medium">Forgot Password?</Link></div>
      <button disabled={busy} className="btn btn-primary w-full justify-center !py-2.5">{busy ? 'Signing in…' : `Login as ${label}`}</button></form>
    <button type="button" className="text-[11px] text-slate-500 mt-3 block mx-auto" onClick={() => { setRole('CLIENT'); setEmail('client@chartancy.demo'); setPw('Demo@1234') }}>Are you a client? <u>Client login</u></button>
    <div className="mt-4 text-[11px] bg-brand-50 text-slate-600 rounded-lg p-3">Demo (password <b>Demo@1234</b>): <button type="button" className="underline text-brand-700" onClick={() => { setEmail(demo[role]); setPw('Demo@1234') }}>fill {demo[role]}</button></div>
    <Link to="/register" className="block text-center text-xs text-slate-500 mt-4">← Back to Home</Link></Shell>
}
export function Register() {
  const [f, setF] = useState({ name: '', email: '', password: '', phone: '', businessType: 'Individual' }), { setSession } = useAuth(), nav = useNavigate(), set = k => v => setF({ ...f, [k]: v })
  const submit = async (e) => { e.preventDefault(); try { const { data } = await api.post('/auth/register', f); setSession(data); nav('/client') } catch (x) { toast.error(err(x)) } }
  return <Shell title="Create client account" sub="Staff accounts are created by your firm's Admin."><form onSubmit={submit} className="space-y-3">
    {[['name', 'Full / Company name'], ['email', 'Email', 'email'], ['phone', 'Phone']].map(([k, l, t]) => <div key={k}><label className="label">{l}</label><input className="input" type={t || 'text'} value={f[k]} onChange={e => set(k)(e.target.value)} required={k !== 'phone'} /></div>)}
    <div><label className="label">Business type</label><select className="input" value={f.businessType} onChange={e => set('businessType')(e.target.value)}>{['Individual', 'Proprietorship', 'Partnership', 'LLP', 'Private Limited'].map(x => <option key={x}>{x}</option>)}</select></div>
    <div><label className="label">Password (min 8)</label><Pw value={f.password} onChange={set('password')} /></div>
    <button className="btn btn-primary w-full justify-center">Sign Up</button></form><Link to="/login" className="block text-center text-xs text-slate-500 mt-4">← Back to Login</Link></Shell>
}
export function Forgot() {
  const [email, setEmail] = useState(''), [res, setRes] = useState(null)
  return <Shell title="Reset password" sub="Enter your email to generate a reset link."><form onSubmit={async e => { e.preventDefault(); try { setRes((await api.post('/auth/forgot', { email })).data) } catch (x) { toast.error(err(x)) } }} className="space-y-3">
    <input className="input" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required /><button className="btn btn-primary w-full justify-center">Send reset link</button></form>
    {res && <div className="mt-4 text-xs bg-brand-50 rounded-lg p-3">{res.message}{res.resetLink && <div className="mt-2 break-all">Dev link: <a className="underline text-brand-700" href={res.resetLink}>open reset page</a></div>}</div>}<Link to="/login" className="block text-center text-xs text-slate-500 mt-4">← Back to Login</Link></Shell>
}
export function Reset() {
  const [sp] = useSearchParams(), [pw, setPw] = useState(''), nav = useNavigate()
  return <Shell title="Set new password" sub="Choose a new password (min 8 characters)."><form onSubmit={async e => { e.preventDefault(); try { await api.post('/auth/reset', { token: sp.get('token'), password: pw }); toast.success('Password updated'); nav('/login') } catch (x) { toast.error(err(x)) } }} className="space-y-3"><Pw value={pw} onChange={setPw} /><button className="btn btn-primary w-full justify-center">Update password</button></form></Shell>
}
