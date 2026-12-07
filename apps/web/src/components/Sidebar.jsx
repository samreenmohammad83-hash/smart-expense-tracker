import React from 'react';
import { LayoutDashboard, ArrowLeftRight, Wallet, Repeat, Upload, LogOut, Bell, X } from 'lucide-react';
const links = [
  ['Dashboard', LayoutDashboard], ['Transactions', ArrowLeftRight], ['Budgets & Recurring', Wallet],
  ['Import', Upload], ['Notifications', Bell]
];
export default function Sidebar({ page, setPage, user, logout, mobileOpen, close }) {
  return <><div className={`fixed inset-0 z-30 bg-slate-950/40 md:hidden ${mobileOpen ? 'block' : 'hidden'}`} onClick={close}/><aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-ink px-5 py-6 text-white transition-transform md:static md:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
    <div className="mb-10 flex items-center justify-between"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-mint text-xl font-black text-ink">₹</div><div><div className="font-bold">Pennywise</div><div className="text-xs text-slate-400">Smart Expense Tracker</div></div></div><button className="md:hidden" onClick={close}><X size={20}/></button></div>
    <nav className="space-y-2">{links.map(([label, Icon]) => <button key={label} onClick={() => {setPage(label);close();}} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${page === label ? 'bg-white text-ink shadow' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}><Icon size={18}/>{label}</button>)}</nav>
    <div className="mt-auto rounded-2xl bg-white/10 p-4"><div className="mb-1 text-sm font-semibold">{user?.name || 'Your account'}</div><div className="mb-4 truncate text-xs text-slate-400">{user?.email}</div><button onClick={logout} className="flex items-center gap-2 text-sm text-slate-300 hover:text-white"><LogOut size={16}/> Sign out</button></div>
  </aside></>;
}
