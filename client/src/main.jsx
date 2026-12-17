import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,useNavigate} from 'react-router-dom';
import axios from 'axios';
import './style.css';

const API='http://localhost:5000/api';
const api=axios.create({baseURL:API});
api.interceptors.request.use(c=>{const t=localStorage.getItem('token');if(t)c.headers.Authorization=`Bearer ${t}`;return c});

function Auth({setUser}){
 const [mode,setMode]=useState('login'),[form,setForm]=useState({name:'',email:'',password:'',role:'Employee'}),[msg,setMsg]=useState('');
 const submit=async e=>{e.preventDefault();try{const r=await api.post(`/auth/${mode}`,form);if(mode==='login'){localStorage.setItem('token',r.data.token);setUser(r.data.user)}else{setMsg('Registered successfully. Please login.');setMode('login')}}catch(x){setMsg(x.response?.data?.message||'Something went wrong')}};
 return <div className="auth"><div className="card authbox"><h1>HRMS</h1><p>Human Resource Management System</p><form onSubmit={submit}>
 {mode==='register'&&<input placeholder="Full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>}
 <input placeholder="Email" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
 <input placeholder="Password" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
 {mode==='register'&&<select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option>Employee</option><option>Manager</option><option>Admin</option></select>}
 <button>{mode==='login'?'Login':'Create account'}</button></form><small>{msg}</small><a onClick={()=>setMode(mode==='login'?'register':'login')}>{mode==='login'?'Create an account':'Back to login'}</a></div></div>
}

function App(){
 const [user,setUser]=useState(()=>JSON.parse(localStorage.getItem('user')||'null'));
 const [tab,setTab]=useState('dashboard');
 const logout=()=>{localStorage.clear();setUser(null)};
 if(!user)return <Auth setUser={u=>{localStorage.setItem('user',JSON.stringify(u));setUser(u)}}/>;
 return <div className="app"><aside><h2>HRMS</h2><p>{user.name}</p><button onClick={()=>setTab('dashboard')}>Dashboard</button><button onClick={()=>setTab('employees')}>Employees</button><button onClick={()=>setTab('attendance')}>Attendance</button><button onClick={()=>setTab('leaves')}>Leave</button><button onClick={logout}>Logout</button></aside><main><header><h1>{tab[0].toUpperCase()+tab.slice(1)}</h1><span>{user.role}</span></header>{tab==='dashboard'?<Dashboard/>:tab==='employees'?<Employees user={user}/>:tab==='attendance'?<Attendance/>:<Leaves user={user}/>}</main></div>
}

function Dashboard(){const [d,setD]=useState({});useEffect(()=>{api.get('/dashboard').then(r=>setD(r.data))},[]);return <section className="grid">{[['Employees',d.employees],['Attendance Records',d.attendance],['Pending Leaves',d.pendingLeaves],['Total Leaves',d.totalLeaves]].map(x=><div className="card stat" key={x[0]}><h3>{x[0]}</h3><strong>{x[1]??0}</strong></div>)}<div className="card wide"><h2>HRMS Dashboard</h2><p>Manage employees, attendance and leave requests from one place.</p></div></section>}

function Employees({user}){const [list,setList]=useState([]),[f,setF]=useState({name:'',email:'',department:'IT',designation:'Employee',phone:'',salary:0});const load=()=>api.get('/employees').then(r=>setList(r.data));useEffect(load,[]);const add=async e=>{e.preventDefault();await api.post('/employees',f);setF({name:'',email:'',department:'IT',designation:'Employee',phone:'',salary:0});load()};return <div className="card"><h2>Employee Management</h2>{user.role==='Admin'&&<form className="formgrid" onSubmit={add}>{Object.keys(f).map(k=><input key={k} placeholder={k} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/>)}<button>Add Employee</button></form>}<table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Department</th><th>Designation</th><th>Status</th></tr></thead><tbody>{list.map(e=><tr key={e._id}><td>{e.employeeId}</td><td>{e.name}</td><td>{e.email}</td><td>{e.department}</td><td>{e.designation}</td><td>{e.status}</td></tr>)}</tbody></table></div>}

function Attendance(){const [list,setList]=useState([]);const load=()=>api.get('/attendance').then(r=>setList(r.data));useEffect(load,[]);return <div className="card"><h2>Attendance</h2><div className="actions"><button onClick={()=>api.post('/attendance/checkin').then(load)}>Check In</button><button onClick={()=>api.post('/attendance/checkout').then(load)}>Check Out</button></div><table><thead><tr><th>Employee</th><th>Date</th><th>Check In</th><th>Check Out</th><th>Hours</th></tr></thead><tbody>{list.map(a=><tr key={a._id}><td>{a.employee?.name}</td><td>{new Date(a.date).toLocaleDateString()}</td><td>{a.checkIn?new Date(a.checkIn).toLocaleTimeString():'-'}</td><td>{a.checkOut?new Date(a.checkOut).toLocaleTimeString():'-'}</td><td>{a.hours||'-'}</td></tr>)}</tbody></table></div>}

function Leaves({user}){const [list,setList]=useState([]),[f,setF]=useState({type:'Casual',from:'',to:'',reason:''});const load=()=>api.get('/leaves').then(r=>setList(r.data));useEffect(load,[]);const add=async e=>{e.preventDefault();await api.post('/leaves',f);setF({type:'Casual',from:'',to:'',reason:''});load()};return <div className="card"><h2>Leave Management</h2>{user.role==='Employee'&&<form className="formgrid" onSubmit={add}><select value={f.type} onChange={e=>setF({...f,type:e.target.value})}><option>Casual</option><option>Sick</option><option>Earned</option></select><input type="date" value={f.from} onChange={e=>setF({...f,from:e.target.value})}/><input type="date" value={f.to} onChange={e=>setF({...f,to:e.target.value})}/><input placeholder="Reason" value={f.reason} onChange={e=>setF({...f,reason:e.target.value})}/><button>Apply Leave</button></form>}<table><thead><tr><th>Employee</th><th>Type</th><th>Dates</th><th>Reason</th><th>Status</th>{user.role!=='Employee'&&<th>Action</th>}</tr></thead><tbody>{list.map(l=><tr key={l._id}><td>{l.employee?.name}</td><td>{l.type}</td><td>{l.from?.slice(0,10)} to {l.to?.slice(0,10)}</td><td>{l.reason}</td><td>{l.status}</td>{user.role!=='Employee'&&<td><button onClick={()=>api.put(`/leaves/${l._id}/status`,{status:'Approved'}).then(load)}>Approve</button> <button onClick={()=>api.put(`/leaves/${l._id}/status`,{status:'Rejected'}).then(load)}>Reject</button></td>}</tr>)}</tbody></table></div>}

createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>);
