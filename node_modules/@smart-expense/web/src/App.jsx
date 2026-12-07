import React, { useEffect, useState } from 'react';
import { Menu, Bell } from 'lucide-react';
import { api, getToken } from './api';
import Auth from './pages/Auth';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import ImportPage from './pages/Import';
import Notifications from './pages/Notifications';
export default function App() {
  const [user,setUser]=useState(null),[page,setPage]=useState('Dashboard'),[summary,setSummary]=useState(null),[mobileOpen,setMobileOpen]=useState(false),[loading,setLoading]=useState(!!getToken());
  useEffect(()=>{if(getToken())api('/auth/me').then(r=>setUser(r.user)).catch(()=>localStorage.removeItem('expense-token')).finally(()=>setLoading(false));},[]);
  useEffect(()=>{if(user)api('/reports/summary').then(setSummary).catch(console.error);},[user,page]);
  function logout(){localStorage.removeItem('expense-token');setUser(null);setSummary(null);}
  if(loading)return <div className="grid min-h-screen place-items-center text-slate-500">Loading your workspace…</div>;
  if(!user)return <Auth onLogin={setUser}/>;
  return <div className="min-h-screen bg-slate-50 md:flex"><Sidebar page={page} setPage={setPage} user={user} logout={logout} mobileOpen={mobileOpen} close={()=>setMobileOpen(false)}/><main className="min-w-0 flex-1"><header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/70 bg-white/90 px-5 backdrop-blur md:px-8"><div className="flex items-center gap-3"><button onClick={()=>setMobileOpen(true)} className="rounded-lg p-2 text-slate-600 md:hidden"><Menu/></button><span className="text-sm font-semibold text-slate-500">{page}</span></div><div className="flex items-center gap-3"><span className="hidden text-xs text-slate-400 sm:block">Base currency · {user.currency}</span><div className="grid h-9 w-9 place-items-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">{user.name?.slice(0,1).toUpperCase()}</div></div></header><div className="mx-auto max-w-7xl p-5 md:p-8">{page==='Dashboard'&&<Dashboard summary={summary} currency={user.currency}/ >}{page==='Transactions'&&<Transactions currency={user.currency}/ >}{page==='Budgets & Recurring'&&<Budgets currency={user.currency}/ >}{page==='Import'&&<ImportPage/>}{page==='Notifications'&&<Notifications/>}</div></main></div>;
}
