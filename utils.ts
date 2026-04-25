import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { WebhookEvent, Transaction } from "../types";
import { Bell, Activity, CheckCircle2, AlertTriangle, Play, Check, Database, Terminal, Shield } from "lucide-react";
import { format } from "date-fns";
import { cn } from "../lib/utils";

export default function Dashboard() {
  const [events, setEvents] = useState<WebhookEvent[]>([]);
  const [ledger, setLedger] = useState<Transaction[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Unified 30s fetch cycle
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [evRes, ledRes] = await Promise.all([
        fetch("/api/webhooks/events"),
        fetch("/api/audit/ledger")
      ]);
      setEvents(await evRes.json());
      setLedger(await ledRes.json());
    } catch (e) {
      console.error("Failed to fetch dashboard data", e);
    }
  };

  const simulateWebhook = async () => {
    setIsSimulating(true);
    try {
      await fetch("/api/webhooks/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "integrity_violation_check",
          message: "Manual probe requested: verifying block integrity."
        })
      });
      await fetchData();
    } finally {
      setTimeout(() => setIsSimulating(false), 500);
    }
  };

  const simulateTransaction = async () => {
    setIsSimulating(true);
    try {
      await fetch("/api/audit/transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: "Manual Audit Test: Lab Funds",
          category: "Testing",
          department: "Finance",
          amount: -(Math.random() * 5000).toFixed(2),
          user: "Test Auditor",
          userId: "550e8400-e29b-41d4-a716-test001"
        })
      });
      await fetchData();
    } finally {
      setTimeout(() => setIsSimulating(false), 500);
    }
  };

  const totalBalance = ledger.reduce((acc, tx) => acc + tx.amount, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto space-y-8"
    >
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight leading-none">Webhook Stream</h2>
          <p className="text-slate-500 mt-2 text-sm uppercase tracking-widest font-bold">Real-time event monitoring • Infrastructure D-42</p>
        </div>
        <div className="flex gap-4">
           <button 
             id="trigger-webhook"
             onClick={simulateWebhook}
             disabled={isSimulating}
             className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-slate-400 border border-slate-800 rounded-xl font-bold text-xs uppercase tracking-widest hover:text-white transition-all active:scale-95 disabled:opacity-50"
           >
             {isSimulating ? <Check size={16} /> : <Play size={16} />}
             Probe System
           </button>
           <button 
             id="inject-transaction"
             onClick={simulateTransaction}
             disabled={isSimulating}
             className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-emerald-500/20 transition-all active:scale-95 disabled:opacity-50"
           >
             <Database size={16} />
             Inject TX
           </button>
        </div>
      </div>

      {/* Stats Grid - Clickable */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="active:scale-[0.98] transition-transform">
          <StatCard 
            label="Managed Fund" 
            value={`Ksh ${totalBalance.toLocaleString()}`} 
            trend={totalBalance >= 0 ? "+2.4%" : "-1.2%"} 
            trendUp={totalBalance >= 0}
            icon={<Activity size={20} className={totalBalance >= 0 ? "text-emerald-500" : "text-rose-500"} />}
          />
        </div>
        <Link to="/ledger" className="active:scale-[0.98] transition-transform">
          <StatCard 
            label="Immutable Ledger" 
            value={ledger.length.toString()} 
            trend="AUTO-SYNCED" 
            trendUp={true}
            icon={<Database size={20} className="text-emerald-500" />}
          />
        </Link>
        <Link to="/trail" className="active:scale-[0.98] transition-transform">
          <StatCard 
            label="Active Webhooks" 
            value={events.length.toString()} 
            trend="LISTENING" 
            trendUp={true}
            icon={<Bell size={20} className="text-amber-500" />}
          />
        </Link>
        <Link to="/logs" className="active:scale-[0.98] transition-transform">
          <StatCard 
            label="System Health" 
            value="100%" 
            trend="OPTIMAL" 
            trendUp={true}
            icon={<CheckCircle2 size={20} className="text-emerald-500" />}
          />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Webhook Activity Feed */}
        <div className="lg:col-span-8 space-y-6">
          <section className="bg-slate-900/20 border border-slate-800 rounded-2xl p-8">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <Bell size={16} className="text-emerald-500" />
                Webhook Activity Feed
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800/50 text-slate-500 font-bold tracking-widest uppercase">Live Buffer</span>
            </div>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {events.map((event) => (
                <div key={event.id} className="flex items-center gap-4 p-5 bg-slate-900/50 border border-slate-800 rounded-xl hover:border-emerald-500/20 transition-all group">
                  <div className={cn(
                    "w-2.5 h-2.5 rounded-full",
                    event.status === 'alert' ? "bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.4)]" : "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]"
                  )} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-xs text-white font-bold tracking-[0.1em] uppercase">{event.type.replace(/_/g, ' ')}</p>
                      <span className="text-[10px] font-mono text-slate-600">{format(new Date(event.timestamp), 'HH:mm:ss')}</span>
                    </div>
                    <div className="flex items-center justify-between mt-1.5">
                       <p className="text-xs text-slate-500 font-medium">{event.message}</p>
                       <span className="text-[10px] font-bold text-slate-700 uppercase tracking-tighter">Actor: {event.user || 'System'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* System Snapshot */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-8">
            <h3 className="text-[10px] font-bold text-emerald-500/60 uppercase tracking-[0.2em] mb-8">System Spec Handshake</h3>
            <div className="space-y-6">
              <SpecItem label="Postgres Replica" value="v15.3 [LOCKED]" />
              <SpecItem label="Pipeline" value="WAL Mirroring" />
              <SpecItem label="Audit Strategy" value="Zero-Delete ACL" />
              <SpecItem label="Encryption" value="AES-256-XTS" />
            </div>
            <div className="mt-10 pt-8 border-t border-emerald-500/5">
              <div className="flex items-center justify-between mb-3 text-[10px] font-bold tracking-widest uppercase">
                 <span className="text-slate-600">Integrity Confidence</span>
                 <span className="text-emerald-500">99.9%</span>
              </div>
              <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                <motion.div 
                   initial={{ width: 0 }}
                   animate={{ width: "99.9%" }}
                   transition={{ duration: 1 }}
                   className="bg-emerald-500 h-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
                />
              </div>
            </div>
          </section>

          <Link to="/trail" className="block group">
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 transition-all group-hover:border-emerald-500/30">
              <div className="flex items-center gap-3 mb-4">
                 <Shield size={18} className="text-slate-500" />
                 <h3 className="text-xs font-bold text-white uppercase tracking-widest">Audit Trail</h3>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                Review the immutable log of every administrative action, sync event, and infrastructure trigger.
              </p>
              <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-emerald-500 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                Explore Trace {"->"}
              </div>
            </section>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ label, value, trend, trendUp, icon }: { label: string, value: string, trend: string, trendUp: boolean, icon: React.ReactNode }) {
  return (
    <div className="bg-slate-900/20 border border-slate-800 p-6 rounded-2xl shadow-sm hover:border-slate-600 transition-all cursor-pointer group">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2.5 bg-slate-900/50 rounded-xl border border-slate-800 text-slate-400 group-hover:text-white group-hover:border-slate-700 transition-all">{icon}</div>
        <span className={cn(
          "text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-widest font-mono",
          trendUp ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-rose-500/10 text-rose-500 border-rose-500/20"
        )}>
          {trend}
        </span>
      </div>
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-slate-400 transition-colors">{label}</p>
      <p className={cn(
        "text-2xl font-bold mt-1 group-hover:scale-[1.02] transition-transform origin-left",
        label === "Managed Fund" && !trendUp ? "text-rose-500" : "text-white"
      )}>
        {value}
      </p>
    </div>
  );
}

function SpecItem({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex justify-between items-end border-b border-white/5 pb-3">
      <span className="text-[10px] text-slate-600 font-bold uppercase tracking-tighter">{label}</span>
      <span className="text-[11px] font-bold text-slate-300">{value}</span>
    </div>
  );
}
