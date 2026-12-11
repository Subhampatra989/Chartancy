import { createContext, useContext, useEffect, useState } from 'react'
import api from '../services/api'
const Ctx = createContext()
export const useAuth = () => useContext(Ctx)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null), [loading, setLoading] = useState(true)
  useEffect(() => { (localStorage.getItem('token') || sessionStorage.getItem('token')) ? api.get('/auth/me').then(r => setUser(r.data)).catch(() => {}).finally(() => setLoading(false)) : setLoading(false) }, [])
  const login = async (email, password, role, remember) => {
    const { data } = await api.post('/auth/login', { email, password, role }); (remember ? localStorage : sessionStorage).setItem('token', data.token); localStorage.setItem('chartancy_demo_role', role); setUser(data.user); return data.user }
  const setSession = (d) => { localStorage.setItem('token', d.token); setUser(d.user) }
  const logout = () => { localStorage.removeItem('token'); sessionStorage.removeItem('token'); localStorage.removeItem('chartancy_demo_role'); setUser(null) }
  return <Ctx.Provider value={{ user, loading, login, logout, setSession }}>{children}</Ctx.Provider>
}
