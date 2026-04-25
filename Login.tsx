import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Transaction } from "../types";
import { Search, Download, Filter, ArrowUpRight, ArrowDownRight, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import { cn } from "../lib/utils";

export default function Ledger() {
  const [ledger, setLedger] = useState<Transaction[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetch("/api/audit/ledger")
      .then(res => res.json())
      .then(setLedger);
  }, []);

  const filteredLedger = ledger.filter(tx => 
    tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.ref_no.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-7xl mx-auto space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight uppercase tracking-[0.05em]">Audit Ledger</h2>
          <p className="text-slate-500 mt-1 flex items-center gap-2 text-sm font-medium">
            <ShieldCheck size={14} className="text-emerald-500" />
            Immutable operational mirror // Read-Only verified nodes.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:bg-slate-800 transition-colors shadow-sm">
            <Filter size={14} />
            Filters
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-[10px] font-bold uppercase tracking-widest text-emerald-400 hover:bg-emerald-500/20 transition-colors shadow-sm">
            <Download size={14} />
            Export Mirror
          </button>
        </div>
      </div>

      <div className="bg-slate-900/20 border border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-800/50 bg-[#090A0D]/50 backdrop-blur-sm">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder="Search by description or Ref No..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-300 focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none transition-all placeholder:text-slate-600 font-mono"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#090A0D] text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] border-b border-slate-800/50">
              <tr>
                <th className="px-6 py-5 text-center">Status</th>
                <th className="px-6 py-5">Ref No</th>
                <th className="px-6 py-5">TX UUID</th>
                <th className="px-6 py-5">Date</th>
                <th className="px-6 py-5">Description</th>
                <th className="px-6 py-5">Dept</th>
                <th className="px-6 py-5 text-right font-mono">Value (Ksh)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredLedger.map((tx) => (
                <tr key={tx.id} className="hover:bg-emerald-500/[0.02] transition-colors cursor-pointer group">
                  <td className="px-6 py-4 text-center">
                    <span className={cn(
                      "inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-tight border",
                      tx.status === 'Verified' || tx.status === 'Approved' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                      tx.status === 'Rejected' ? "bg-rose-500/10 text-rose-500 border-rose-500/20" :
                      "bg-amber-500/10 text-amber-500 border-amber-500/20"
                    )}>
                       <div className={cn(
                         "w-1 h-1 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]",
                         tx.status === 'Verified' || tx.status === 'Approved' ? "bg-emerald-500" : tx.status === 'Rejected' ? "bg-rose-500" : "bg-amber-500"
                       )} />
                       {tx.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-[11px] font-bold text-slate-300 font-mono">
                    {tx.ref_no}
                  </td>
                  <td className="px-6 py-4 text-[11px] font-mono text-slate-600 group-hover:text-emerald-400 transition-colors uppercase">
                    {tx.id.split('-')[0]}...
                  </td>
                  <td className="px-6 py-4 text-[11px] text-slate-400 font-medium tracking-tighter">
                    {format(new Date(tx.date), 'yyyy-MM-dd')}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-bold text-white tracking-tight">{tx.description}</p>
                    <p className="text-[10px] text-slate-600 uppercase mt-0.5 font-bold tracking-widest">{tx.category}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{tx.department}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={cn(
                      "text-xs font-mono font-bold px-2 py-1 rounded bg-slate-900 border border-slate-800",
                      tx.amount < 0 ? "text-rose-500" : "text-emerald-500"
                    )}>
                      Ksh {Math.abs(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}

function DatabaseIcon(props: any) {
    return (
      <svg 
        {...props}
        viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      >
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M3 5V19A9 3 0 0 0 21 19V5" />
        <path d="M3 12A9 3 0 0 0 21 12" />
      </svg>
    );
}
