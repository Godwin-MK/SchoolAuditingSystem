import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { SystemLog } from "../types";
import { Terminal, RefreshCcw, Lock, Shield } from "lucide-react";
import { format } from "date-fns";
import { cn } from "../lib/utils";

export default function LogViewer() {
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await fetch("/api/dev/logs");
      setLogs(await res.json());
    } catch (e) {
      console.error("Failed to fetch logs", e);
    }
  };

  const manualRefresh = async () => {
    setIsRefreshing(true);
    await fetchLogs();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="max-w-7xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg">
            <Terminal size={24} className="text-emerald-500" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">DEV_SERVER_LOGS</h2>
            <div className="flex items-center gap-2 mt-0.5">
               <Lock size={12} className="text-slate-600" />
               <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Internal Read-Only Console</p>
            </div>
          </div>
        </div>
        <button 
          onClick={manualRefresh}
          className="p-2 text-slate-500 hover:text-white transition-colors bg-slate-900/50 rounded-lg border border-slate-800"
        >
          <RefreshCcw size={16} className={cn(isRefreshing && "animate-spin")} />
        </button>
      </div>

      <div className="bg-[#090A0D] rounded-2xl border border-slate-800 shadow-2xl overflow-hidden font-mono flex flex-col h-[650px]">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-[#0F1115]">
           <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/20" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500/20" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/20" />
           </div>
           <span className="text-[10px] text-slate-600 uppercase tracking-[0.3em] font-bold">session::ais_handshake</span>
        </div>
        
        <div className="p-6 overflow-y-auto text-[11px] leading-relaxed space-y-1.5 flex-1 custom-scrollbar bg-black/40">
          {logs.map((log, i) => (
            <div key={i} className="group flex gap-4">
              <span className="text-slate-700 shrink-0 select-none">[{format(new Date(log.timestamp), 'HH:mm:ss')}]</span>
              <span className={cn(
                "font-bold shrink-0 uppercase w-12",
                log.level === 'error' ? "text-rose-600" : 
                log.level === 'warn' ? "text-amber-500" : 
                log.level === 'system' ? "text-white" : "text-emerald-500/80"
              )}>
                {log.level}
              </span>
              <span className="text-slate-400 group-hover:text-slate-200 transition-colors">{log.message}</span>
              {log.status && (
                <span className={cn(
                  "shrink-0 font-bold",
                  log.status >= 400 ? "text-rose-600" : "text-emerald-500"
                )}>
                  {log.status}
                </span>
              )}
            </div>
          ))}
          <div className="animate-pulse text-emerald-500/40">_</div>
          {logs.length === 0 && (
            <div className="flex items-center justify-center h-full text-slate-800 font-bold uppercase tracking-[0.5em]">
              Awaiting Buffer...
            </div>
          )}
        </div>
      </div>
      
      <div className="p-4 bg-emerald-500/[0.03] border border-emerald-500/10 rounded-xl flex items-start gap-4">
         <div className="p-2 bg-emerald-500/10 rounded-lg">
           <Shield size={16} className="text-emerald-500" />
         </div>
         <p className="text-[11px] text-slate-500 leading-relaxed uppercase tracking-wider font-medium font-mono">
           <strong className="text-emerald-500">Security Note:</strong> These logs are volatile and exist only in application memory. No PII is logged in this environment. All system events are cryptographically signed.
         </p>
      </div>
    </motion.div>
  );
}

function AlertTriangleIcon(props: any) {
  return (
    <svg 
      {...props}
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}
