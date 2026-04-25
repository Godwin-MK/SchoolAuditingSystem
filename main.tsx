/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { 
  BarChart3, 
  ShieldCheck, 
  Terminal, 
  FileText, 
  Bell, 
  Search, 
  Menu, 
  X, 
  Database,
  History,
  TrendingUp,
  Settings,
  ShieldHalf,
  ChevronRight,
  LogOut,
  User
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "./lib/utils";
import { useAuth } from "./AuthContext";
import { UserRole } from "./types";

// Components
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Ledger from "./components/Ledger";
import LogViewer from "./components/LogViewer";
import AuditTrailView from "./components/AuditTrail";
import DatabaseSystem from "./components/DatabaseSystem";
import AdminPage from "./components/AdminPage";
import ConfigPage from "./components/Settings";
import { ShieldAlert } from "lucide-react";

function Sidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(true);

  if (!user) return null;

  const menuItems = [
    { group: "Monitor", items: [
      { path: "/", icon: <BarChart3 size={18} />, label: "Health Hub" },
      { path: "/trail", icon: <History size={18} />, label: "Event Stream" },
    ]},
    { group: "Infrastructure", items: [
      { path: "/database", icon: <Database size={18} />, label: "Source DB" },
    ]},
    { group: "Integrity", items: [
      { path: "/ledger", icon: <ShieldCheck size={18} />, label: "Webhook Ledger" },
      { path: "/logs", icon: <Terminal size={18} />, label: "Security Logs" },
    ]},
    ...(user.role === 'Admin' ? [{
      group: "Authority",
      items: [
        { path: "/admin", icon: <ShieldAlert size={18} />, label: "Admin Console" },
      ]
    }] : []),
    { group: "Resources", items: [
      { path: "/settings", icon: <Settings size={18} />, label: "Config" },
    ]}
  ];

  return (
    <>
      <button 
        id="sidebar-toggle"
        className="fixed top-4 right-4 z-50 p-2 bg-slate-900 border border-slate-800 rounded-lg shadow-sm lg:hidden text-white"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-72 bg-[#0F1115] text-slate-300 border-r border-slate-800 transition-transform duration-300 transform lg:translate-x-0",
        !isOpen && "-translate-x-full"
      )}>
        <div className="flex flex-col h-full p-8 font-sans">
          <div className="flex items-center gap-4 text-white hover:scale-[1.02] transition-transform cursor-pointer mb-12">
            <div className="p-2.5 bg-emerald-500 rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.4)]">
              <Bell size={26} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">AMDA webhook</h1>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]">Infrastructure Node</span>
            </div>
          </div>

          <nav className="flex-1 space-y-10">
            {menuItems.map((group) => (
              <div key={group.group}>
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6 px-4">{group.group}</h3>
                <ul className="space-y-2">
                  {group.items.map((item) => (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        className={cn(
                          "flex items-center gap-4 px-4 py-3 rounded-xl transition-all group relative overflow-hidden",
                          location.pathname === item.path
                            ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                            : "text-slate-400 hover:text-white hover:bg-slate-900"
                        )}
                      >
                        <div className={cn(
                          "transition-colors",
                          location.pathname === item.path ? "text-emerald-500" : "text-slate-500 group-hover:text-emerald-400"
                        )}>
                          {item.icon}
                        </div>
                        <span className="text-[11px] font-bold uppercase tracking-widest">{item.label}</span>
                        {location.pathname === item.path && (
                          <motion.div 
                            layoutId="active-pill"
                            className="absolute left-0 w-1 h-4 bg-emerald-500 rounded-full"
                          />
                        )}
                        <ChevronRight size={14} className={cn(
                          "ml-auto opacity-0 group-hover:opacity-100 transition-opacity",
                          location.pathname === item.path && "opacity-100"
                        )} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="pt-8 border-t border-slate-800">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-emerald-500 font-bold">
                {user.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-bold text-white tracking-tight">{user.name}</p>
                <p className="text-[10px] text-emerald-500/80 font-bold uppercase tracking-widest">{user.role}</p>
              </div>
            </div>
            <button 
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-3 bg-slate-900 text-slate-400 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors"
            >
              <LogOut size={14} />
              Terminate Session
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

function TopBar() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <header className="h-20 border-b border-slate-800 flex items-center justify-between px-10 bg-[#0F1115]/50 backdrop-blur-xl sticky top-0 z-40">
      <div className="flex items-center gap-6 flex-1 max-w-xl">
        <div className="relative group flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors" />
          <input
            type="text"
            placeholder="Search webhook events..."
            className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-2.5 pl-12 pr-4 text-xs text-slate-300 outline-none focus:border-emerald-500/50 transition-all placeholder:text-slate-600 font-medium"
          />
        </div>
      </div>

      <div className="flex items-center gap-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={logout}
            className="p-2 text-slate-400 hover:text-rose-500 transition-colors bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-2 px-3"
          >
            <LogOut size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest hidden md:block">Logout</span>
          </button>
          <div className="relative p-2 text-slate-400 hover:text-white transition-colors cursor-pointer bg-slate-900 border border-slate-800 rounded-xl">
            <Bell size={18} />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-emerald-500 rounded-full ring-2 ring-[#0F1115]" />
          </div>
          <div className="flex items-center gap-3 pl-4 border-l border-slate-800">
            <div className="text-right">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{user.role}</p>
              <p className="text-xs font-bold text-emerald-500">Node Verified</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 p-[1px]">
              <div className="w-full h-full bg-[#0F1115] rounded-[11px] flex items-center justify-center">
                <User size={20} className="text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="flex min-h-screen bg-[#0F1115] font-sans selection:bg-emerald-500 selection:text-white">
      <Sidebar />
      <div className="lg:pl-72 flex flex-col min-w-0 flex-1">
        <TopBar />
        <main className="flex-1 p-10 overflow-y-auto scroll-smooth">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/trail" element={<AuditTrailView />} />
              <Route path="/database" element={<DatabaseSystem />} />
              <Route path="/ledger" element={<Ledger />} />
              <Route path="/logs" element={<LogViewer />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/settings" element={<ConfigPage />} />
              <Route path="*" element={<div className="text-slate-500 font-mono">404_TARGET_NOT_FOUND</div>} />
            </Routes>
          </AnimatePresence>
        </main>
        <footer className="p-8 border-t border-slate-800 text-center">
          <p className="text-[10px] text-slate-600 font-mono uppercase tracking-[0.3em] font-bold">
            AMDA webhook Protocol v1.5 // Node ID: AIS-KSSKEPQ7 // WEBHOOK SECURED
          </p>
        </footer>
      </div>
    </div>
  );
}

// Ensure you wrap this with BrowserRouter in main.tsx if it's not already
// But here we'll keep it as the root component export for the current structure

