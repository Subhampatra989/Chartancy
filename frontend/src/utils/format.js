export const inr = (n = 0) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })
export const lakh = (n = 0) => n >= 1e5 ? '₹' + (n / 1e5).toFixed(1) + 'L' : inr(n)
export const dt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
export const tm = (d) => d ? new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—'
export const iso = (d) => d ? new Date(d).toISOString().slice(0, 10) : ''
export const initials = (n = '') => n.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase()
export const toCSV = (rows, name) => { if (!rows.length) return; const k = Object.keys(rows[0]); const csv = [k.join(','), ...rows.map(r => k.map(c => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = name + '.csv'; a.click() }
export const home = (role) => ({ ADMIN: '/admin', CA: '/ca', JUNIOR_CA: '/junior', CLIENT: '/client' })[role] || '/login'
