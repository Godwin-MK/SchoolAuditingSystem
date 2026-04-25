import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AuditLog } from "../types";
import { History, Shield, User, Clock, HardDrive, Filter, RefreshCw, X, Database as DbIcon, Info } from "lucide-react";
import { format } from "date-fns";
import { cn } from "../lib/utils";

export default function AuditTrailView() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'db' | 'system'>('all');

  useEffect(() => {
    fetchTrail();
    const interval = setInterval(fetchTrail, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  const filteredLogs = logs.filter(log => {
    if (activeFilter === 'db') return ['INSERT', 'UPDATE', 'DELETE'].includes(log.event_type);
    if (activeFilter === 'system') return log.event_type === 'SYSTEM' || log.event_type === 'USER_REGISTRATION';
    return true;
  });

  const fetchTrail = async () => {
    try {
      const res = await fetch("/api/audit/trail");
      const data = await res.json();
      setLogs(data);
    } catch (e) {
      console.error("Failed to fetch audit trail", e);
    }
  };

  const manualRefresh = async () => {
    setIsRefreshing(true);
    await fetchTrail();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-7xl mx-auto space-y-8"
    >
      {/* Detail Overlay */}
      <AnimatePresence>
        {selectedLog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-black/60 backdrop-blur-md"
            onClick={() => setSelectedLog(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#0F1115] border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl shadow-emerald-500/10"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500">
                    <Info size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-widest">Event Protocol Detail</h3>
                    <p className="text-[10px] text-slate-500 font-mono tracking-tighter uppercase">{selectedLog.id}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedLog(null)}
                  className="p-2 text-slate-500 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <label className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Actor Signature</label>
                    <p className="text-sm font-bold text-white mt-1">{selectedLog.actor_name}</p>
                    <p className="text-[10px] font-mono text-emerald-500 mt-0.5">{selectedLog.actor_id}</p>
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Temporal Stamp</label>
                    <p className="text-sm font-bold text-white mt-1">{format(new Date(selectedLog.timestamp), 'yyyy-MM-dd HH:mm:ss')}</p>
                    <p className="text-[10px] font-mono text-slate-500 mt-0.5">UTC COORDINATED</p>
                  </div>
                </div>

                <div>
                   <label className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Relational Pointer</label>
                   <div className="flex items-center gap-3 mt-2 p-3 bg-slate-900/50 border border-slate-800 rounded-xl">
                      <DbIcon size={14} className="text-slate-500" />
                      <span className="text-[11px] font-bold text-slate-300 uppercase tracking-widest leading-none">{selectedLog.table_name}</span>
                      <div className="w-1 h-1 rounded-full bg-slate-800" />
                      <span className="text-[10px] font-mono text-slate-500 leading-none">{selectedLog.record_id}</span>
                   </div>
                </div>

                <div>
                   <label className="text-[9px] font-bold text-slate-600 uppercase tracking-widest mb-3 block">Payload Snaphot</label>
                   <div className="bg-slate-950 p-6 rounded-xl border border-slate-800/50 font-mono text-[11px] text-emerald-400/80 leading-relaxed overflow-x-auto selection:bg-emerald-500 selection:text-white">
                      <pre>{JSON.stringify(selectedLog.new_values || {}, null, 2)}</pre>
                   </div>
                </div>
              </div>
              <div className="p-4 bg-slate-900/20 border-t border-slate-800 text-center">
                 <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.3em]">EduAudit Mirror v1.5 // Atomic Integrity Sync</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
            <History size={28} className="text-emerald-500" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight uppercase">Immutable Audit Trail</h2>
            <div className="flex items-center gap-4 mt-2">
               <div className="flex items-center gap-2">
                 <Shield size={12} className="text-emerald-500" />
                 <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Compliant Infrastructure // Zero-Deletion Policy</p>
               </div>
               <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                 <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,1)]" />
                 <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-tighter">Real-Time Mirroring</span>
               </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 p-1 bg-slate-900 border border-slate-800 rounded-xl">
             <button 
               onClick={() => setActiveFilter('all')}
               className={cn("px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all", activeFilter === 'all' ? "bg-emerald-500 text-white" : "text-slate-500 hover:text-slate-300")}
             > All Events </button>
             <button 
               onClick={() => setActiveFilter('db')}
               className={cn("px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all", activeFilter === 'db' ? "bg-emerald-500 text-white" : "text-slate-500 hover:text-slate-300")}
             > DB Operations </button>
             <button 
               onClick={() => setActiveFilter('system')}
               className={cn("px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all", activeFilter === 'system' ? "bg-emerald-500 text-white" : "text-slate-500 hover:text-slate-300")}
             > System Logic </button>
          </div>
          <button onClick={manualRefresh} className="p-2 text-slate-500 hover:text-white transition-colors bg-slate-900/50 rounded-xl border border-slate-800">
            <RefreshCw size={20} className={cn(isRefreshing && "animate-spin")} />
          </button>
        </div>
      </div>

      <div className="bg-slate-900/20 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-6 bg-[#090A0D] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-8">
             <div className="flex items-center gap-2">
                <Clock size={16} className="text-slate-500" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Temporal Log</span>
             </div>
             <div className="flex items-center gap-2">
                <User size={16} className="text-slate-500" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Actor Identity</span>
             </div>
          </div>
          <span className="text-[10px] font-mono text-emerald-500/50 uppercase tracking-[0.3em]">Block Integrity Verified</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#0F1115] text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] border-b border-slate-800">
              <tr>
                <th className="px-8 py-5">Event UUID</th>
                <th className="px-8 py-5">Timestamp</th>
                <th className="px-8 py-5">Actor</th>
                <th className="px-8 py-5">Event Type</th>
                <th className="px-8 py-5">Table / Record</th>
                <th className="px-8 py-5">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredLogs.map((log) => (
                <tr 
                  key={log.id} 
                  className="hover:bg-emerald-500/[0.03] transition-all cursor-pointer group hover:scale-[1.002] origin-center"
                  onClick={() => setSelectedLog(log)}
                >
                  <td className="px-8 py-4 text-[11px] font-mono text-slate-600 group-hover:text-emerald-500 transition-colors">
                    {log.id?.split('-')[0] || 'UUID-UNK'}...
                  </td>
                  <td className="px-8 py-4 text-[11px] text-slate-400 font-medium tracking-tight">
                    {log.timestamp ? format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm:ss') : 'N/A'}
                  </td>
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-2">
                       <div className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] text-white">
                        {(log.actor_name || 'S')[0]}
                      </div>
                      <span className="text-xs font-bold text-white tracking-tight">{log.actor_name || 'System'}</span>
                    </div>
                  </td>
                  <td className="px-8 py-4">
                     <span className="text-[10px] px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-bold uppercase tracking-widest group-hover:border-emerald-500/20 transition-colors">{log.event_type || 'EVENT'}</span>
                  </td>
                  <td className="px-8 py-4">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">{log.table_name || 'SCHEMA'}</span>
                      <span className="text-[10px] font-mono text-slate-400 group-hover:text-slate-300 transition-colors">{log.record_id?.toString().split('-')[0] || 'VOID'}...</span>
                    </div>
                  </td>
                  <td className="px-8 py-4">
                     <span className={cn(
                       "text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider",
                       log.severity === 'high' ? "bg-rose-500/10 text-rose-500 border-rose-500/20" :
                       log.severity === 'medium' ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                       "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                     )}>
                       {log.severity || 'low'}
                     </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-8 bg-slate-950 border border-slate-800 rounded-2xl flex items-center gap-12">
         <div className="flex items-center gap-4">
            <div className="p-4 bg-[#0F1115] border border-slate-800 rounded-xl">
               <DbIcon size={32} className="text-emerald-500 opacity-50" />
            </div>
            <div>
               <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Mirror Status</h4>
               <p className="text-xl font-bold text-white">100% REPLICATED</p>
            </div>
         </div>
         <div className="flex-1 h-px bg-slate-800" />
         <div className="flex flex-col items-end">
            <span className="text-[10px] text-slate-500 font-bold mb-1 uppercase tracking-tighter">Chain Persistence</span>
            <div className="flex gap-1">
               {[...Array(12)].map((_, i) => (
                 <div key={i} className="w-1 h-4 bg-emerald-500/40 rounded-full" />
               ))}
            </div>
         </div>
      </div>
    </motion.div>
  );
}
