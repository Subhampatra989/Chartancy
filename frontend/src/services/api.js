import axios from 'axios'

/*
 * FRONTEND PRACTICAL DEMO MODE
 * No backend, PostgreSQL or environment variables are required.
 * All demo records are stored in browser localStorage.
 */
const DB_KEY = 'chartancy_demo_db'
const seed = () => ({
  employees: [
    {id:'e1',name:'Aman Sharma',email:'aman@firmca.in',designation:'Senior CA',role:'CA',status:'Active',phone:'9876543210',joinedAt:'2025-01-10'},
    {id:'e2',name:'Priya Verma',email:'priya@firmca.in',designation:'Junior CA',role:'JUNIOR_CA',status:'Active',phone:'9876543211',joinedAt:'2025-03-12'},
    {id:'e3',name:'Rohan Mehta',email:'rohan@firmca.in',designation:'Accountant',role:'JUNIOR_CA',status:'Active',phone:'9876543212',joinedAt:'2025-05-08'}
  ],
  clients: [
    {id:'c1',name:'Acme Technologies Pvt Ltd',email:'accounts@acme.in',phone:'9876500001',businessType:'Private Limited',status:'Active',pan:'AABCA1234F',gstin:'03AABCA1234F1Z5'},
    {id:'c2',name:'Neha Enterprises',email:'neha@example.com',phone:'9876500002',businessType:'Proprietorship',status:'Active',pan:'ABCPN1234G'},
    {id:'c3',name:'Greenfield Traders',email:'greenfield@example.com',phone:'9876500003',businessType:'Partnership',status:'Pending',pan:'AABFG1234H'}
  ],
  tasks: [
    {id:'t1',title:'Prepare quarterly GST return',client:{id:'c1',name:'Acme Technologies Pvt Ltd'},clientId:'c1',assigneeId:'e1',dueDate:'2026-11-20',priority:'High',status:'In Progress'},
    {id:'t2',title:'Verify purchase invoices',client:{id:'c2',name:'Neha Enterprises'},clientId:'c2',assigneeId:'e2',dueDate:'2026-11-18',priority:'Medium',status:'Pending'},
    {id:'t3',title:'Review ITR documents',client:{id:'c3',name:'Greenfield Traders'},clientId:'c3',assigneeId:'e1',dueDate:'2026-11-25',priority:'High',status:'Completed'}
  ],
  invoices: [
    {id:'i1',invoiceNo:'INV-2026-001',client:{id:'c1',name:'Acme Technologies Pvt Ltd'},clientId:'c1',amount:25000,paid:15000,status:'Partially Paid',date:'2026-11-01',dueDate:'2026-11-20'},
    {id:'i2',invoiceNo:'INV-2026-002',client:{id:'c2',name:'Neha Enterprises'},clientId:'c2',amount:12000,paid:12000,status:'Paid',date:'2026-10-20',dueDate:'2026-11-05'},
    {id:'i3',invoiceNo:'INV-2026-003',client:{id:'c3',name:'Greenfield Traders'},clientId:'c3',amount:18000,paid:0,status:'Pending',date:'2026-11-05',dueDate:'2026-11-22'}
  ],
  compliance: [
    {id:'co1',client:{id:'c1',name:'Acme Technologies Pvt Ltd'},clientId:'c1',category:'GST',period:'October 2026',dueDate:'2026-11-20',status:'Due Soon'},
    {id:'co2',client:{id:'c2',name:'Neha Enterprises'},clientId:'c2',category:'ITR',period:'FY 2025-26',dueDate:'2026-11-30',status:'Pending'},
    {id:'co3',client:{id:'c3',name:'Greenfield Traders'},clientId:'c3',category:'TDS',period:'Q2 FY 2026-27',dueDate:'2026-11-10',status:'Overdue'}
  ],
  documents: [
    {id:'d1',name:'Acme_GST_Return.pdf',client:{id:'c1',name:'Acme Technologies Pvt Ltd'},category:'GST',size:245760,createdAt:'2026-11-10',status:'Verified',filePath:'#'},
    {id:'d2',name:'PAN_Neha.png',client:{id:'c2',name:'Neha Enterprises'},category:'PAN',size:102400,createdAt:'2026-11-12',status:'Pending Verification',filePath:'#',ocr:{status:'Extracted',engine:'Demo OCR',docType:'PAN',confidence:.94,extracted:{pan:'ABCPN1234G'}}}
  ],
  notifications:[{id:'n1',title:'GST filing due soon',message:'Acme Technologies GST filing is due shortly.',read:false,createdAt:'2026-11-15'}],
  announcements:[{id:'a1',title:'Monthly review meeting',message:'Team review meeting on Friday at 4 PM.',published:true,createdAt:'2026-11-12'}],
  leaves:[{id:'l1',type:'Casual',fromDate:'2026-11-20',toDate:'2026-11-21',reason:'Personal work',status:'Pending',employee:{name:'Priya Verma'}}],
  notes:[{id:'no1',client:{id:'c1',name:'Acme Technologies Pvt Ltd'},note:'GST purchase data received; verification pending.',authorName:'Priya Verma',createdAt:'2026-11-14'}],
  leads:[{id:'ld1',name:'Northstar Retail',email:'contact@northstar.in',phone:'9876500004',businessType:'Private Limited',status:'New'}],
  attendance:[{id:'at1',date:'2026-11-14',checkIn:'2026-11-14T09:30:00',checkOut:'2026-11-14T17:30:00',hours:8}]
})
const db = () => { try { const v=JSON.parse(localStorage.getItem(DB_KEY)); if(v) return v } catch{} const v=seed(); localStorage.setItem(DB_KEY,JSON.stringify(v)); return v }
const save = v => localStorage.setItem(DB_KEY,JSON.stringify(v))
const users = {
 ADMIN:{id:'u1',name:'Chartancy Admin',email:'admin@chartancy.demo',role:'ADMIN'},
 CA:{id:'u2',name:'Aman Sharma',email:'aman@firmca.in',role:'CA'},
 JUNIOR_CA:{id:'u3',name:'Priya Verma',email:'priya@firmca.in',role:'JUNIOR_CA'},
 CLIENT:{id:'u4',name:'Acme Technologies Pvt Ltd',email:'client@chartancy.demo',role:'CLIENT',clientId:'c1'}
}
const response = (data, config) => Promise.resolve({data,status:200,statusText:'OK',headers:{},config})
const list = (d,k) => d[k] || []
const pathOf = c => (c.url || '').replace(/^\/api/,'').split('?')[0]
const api = axios.create({baseURL:'/api'})
api.defaults.adapter = async config => {
  const method=(config.method||'get').toLowerCase(), path=pathOf(config), parts=path.split('/').filter(Boolean), d=db()
  let data={}
  const body = typeof config.data==='string' ? (()=>{try{return JSON.parse(config.data)}catch{return {}}})() : (config.data||{})
  const id=parts[parts.length-1]
  const find = (arr,x) => arr.find(v=>String(v.id)===String(x))
  const collection = key => {
    const arr=list(d,key)
    if(method==='get') return arr
    if(method==='post'){const row={...body,id:`${key}-${Date.now()}`,createdAt:new Date().toISOString().slice(0,10)};arr.unshift(row);d[key]=arr;save(d);return row}
    const idx=arr.findIndex(x=>String(x.id)===String(id))
    if(method==='put'||method==='patch'){if(idx>=0)arr[idx]={...arr[idx],...body};else arr.unshift({...body,id});save(d);return idx>=0?arr[idx]:{...body,id}}
    if(method==='delete'){d[key]=arr.filter(x=>String(x.id)!==String(id));save(d);return {success:true}}
    return arr
  }
  if(path==='/auth/login' && method==='post'){
    const role=body.role||'ADMIN', user=users[role]||users.ADMIN
    const token='chartancy-demo-'+role.toLowerCase()
    data={token,user}
  } else if(path==='/auth/me') {
    const role=(localStorage.getItem('chartancy_demo_role')||'ADMIN'); data=users[role]||users.ADMIN
  } else if(path==='/auth/register'&&method==='post'){
    data={token:'chartancy-demo-client',user:{...body,id:'u'+Date.now(),role:'CLIENT'}}
  } else if(path.startsWith('/auth/')) data={message:'Demo mode: password reset request recorded locally.',resetLink:'#/reset?token=demo'}
  else if(path==='/admin/dashboard') data={stats:{clients:d.clients.length,activeClients:d.clients.filter(x=>x.status==='Active').length,dueToday:1,overdue:1,activeTasks:d.tasks.filter(x=>x.status!=='Completed').length,tasksDue:1},finance:{thisMonth:42000,received:57000,outstanding:28000,collectionRate:67,trend:[{month:'Jun',value:18},{month:'Jul',value:24},{month:'Aug',value:31},{month:'Sep',value:27},{month:'Oct',value:39},{month:'Nov',value:42}]},recent:d.invoices.slice(0,3).map(x=>({id:x.id,name:x.invoiceNo,client:x.client?.name||'Client',amount:x.amount,date:x.date,status:x.status})),teamActive:3,teamTotal:3,team:d.employees.slice(0,3).map(x=>({...x,activity:'Working'})),filing:[{category:'ITR',done:8,total:12},{category:'GST',done:14,total:18},{category:'TDS',done:5,total:8},{category:'ROC',done:3,total:4}]}
  else if(path==='/admin/overview') data={clients:d.clients.length,employees:d.employees.length,revenue:57000}
  else if(path==='/admin/reports') data={revenue:57000,outstanding:28000,clients:d.clients.length,monthly:[]}
  else if(path==='/admin/employees'||path.startsWith('/admin/employees/')) {const x=collection('employees');data=path==='/admin/employees'?{list:x}:x}
  else if(path==='/clients'||path.startsWith('/clients/')) {const x=collection('clients');data=path==='/clients'?x:find(x,id)||x[0]}
  else if(path==='/tasks'||path.startsWith('/tasks/')) data=collection('tasks')
  else if(path==='/admin/invoices'||path.startsWith('/admin/invoices/')) data=collection('invoices')
  else if(path==='/compliance/calendar'||path==='/compliance'||path.startsWith('/compliance/')) data=collection('compliance')
  else if(path==='/ocr/documents'||path.startsWith('/ocr/documents/')) data=collection('documents')
  else if(path==='/common/notifications') data=d.notifications
  else if(path==='/common/notifications/read-all'){d.notifications.forEach(x=>x.read=true);save(d);data={success:true}}
  else if(path==='/common/announcements') data=d.announcements
  else if(path.startsWith('/common/announcements/')) data={success:true}
  else if(path==='/admin/leads'||path.startsWith('/admin/leads/')) data=collection('leads')
  else if(path==='/admin/attendance'||path==='/junior/attendance') data=d.attendance
  else if(path==='/admin/leaves'||path==='/junior/leaves') data=collection('leaves')
  else if(path.startsWith('/admin/leaves/')) data={success:true}
  else if(path==='/admin/announcements'||path.startsWith('/admin/announcements/')) data=collection('announcements')
  else if(path==='/admin/attendance') data=d.attendance
  else if(path==='/admin/overview') data={clients:d.clients.length,employees:d.employees.length}
  else if(path==='/junior/dashboard') data={openTasks:d.tasks.filter(x=>x.status!=='Completed').length,pendingLeaves:d.leaves.filter(x=>x.status==='Pending').length,leaveBalance:8,notes:d.notes.length,today:null,tasks:d.tasks}
  else if(path==='/junior/tasks') data=d.tasks
  else if(path==='/junior/notes') data=d.notes
  else if(path==='/junior/clients') data=d.clients
  else if(path==='/junior/check-in'||path==='/junior/check-out') data={success:true}
  else if(path==='/client-portal/dashboard') data={client:d.clients[0],invoiced:25000,paid:15000,outstanding:10000,documents:d.documents.length,upcoming:d.compliance}
  else if(path==='/client-portal/profile') data=d.clients[0]
  else if(path.startsWith('/client-portal/')) data=path.includes('invoice')?d.invoices:path.includes('payment')?d.invoices:d.compliance
  else if(path==='/compliance') data=d.compliance
  else if(path==='/admin/overview') data={clients:d.clients.length,employees:d.employees.length}
  else if(path.startsWith('/admin/')) data=[]
  else data=[]
  if(method==='post' && (path.endsWith('/process')||path.endsWith('/verify')||path.endsWith('/file')||path.endsWith('/mark-paid')||path.includes('/payments'))){data={success:true}}
  if(method==='post' && path==='/ocr/documents') {const docs=d.documents;docs.unshift({id:'d'+Date.now(),name:'Uploaded demo document',client:d.clients[0],category:'Other',size:102400,createdAt:new Date().toISOString(),status:'Pending Verification'});save(d);data={success:true}}
  if(method==='post' && path==='/junior/leaves'){d.leaves.unshift({...body,id:'l'+Date.now(),status:'Pending'});save(d);data={success:true}}
  if(method==='post' && path==='/junior/notes'){d.notes.unshift({...body,id:'no'+Date.now(),client:find(d.clients,body.clientId)||d.clients[0],authorName:'Priya Verma',createdAt:new Date().toISOString()});save(d);data={success:true}}
  return response(data,config)
}
api.interceptors.request.use(c=>{const t=localStorage.getItem('token')||sessionStorage.getItem('token');if(t)c.headers.Authorization=`Bearer ${t}`;return c})
export const err=e=>e.response?.data?.error||e.message
export const token=()=>localStorage.getItem('token')||sessionStorage.getItem('token')
export default api
