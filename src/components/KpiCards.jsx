import React from 'react';
import { AlertOctagon, AlertTriangle, DollarSign, Users, Activity } from 'lucide-react';

function KpiCards({ merchants }) {
  // Calculations
  const totalCount = merchants.length;
  
  const highRiskCount = merchants.filter(m => m.evaluated.riskLevel === 'HIGH').length;
  const mediumRiskCount = merchants.filter(m => m.evaluated.riskLevel === 'MEDIUM').length;
  
  const totalAtRiskMrr = merchants
    .filter(m => m.evaluated.riskLevel === 'HIGH' || m.evaluated.riskLevel === 'MEDIUM')
    .reduce((sum, m) => sum + m.mrr, 0);

  const activeLatencyStores = merchants.filter(m => m.avg_widget_latency_ms > 0);
  const avgLatency = activeLatencyStores.length > 0
    ? Math.round(activeLatencyStores.reduce((sum, m) => sum + m.avg_widget_latency_ms, 0) / activeLatencyStores.length)
    : 0;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {/* Total Merchants */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex items-center justify-between shadow-xl backdrop-blur-md transition-all hover:border-slate-700">
        <div>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Merchants</p>
          <p className="text-3xl font-extrabold text-white mt-1">{totalCount}</p>
        </div>
        <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/50 text-indigo-400">
          <Users className="w-6 h-6" />
        </div>
      </div>

      {/* High Risk */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex items-center justify-between shadow-xl backdrop-blur-md transition-all hover:border-red-500/30">
        <div>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">High Risk</p>
          <p className="text-3xl font-extrabold text-red-500 mt-1">{highRiskCount}</p>
        </div>
        <div className="bg-red-500/10 p-3 rounded-xl border border-red-500/20 text-red-400 animate-pulse">
          <AlertOctagon className="w-6 h-6" />
        </div>
      </div>

      {/* Medium Risk */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex items-center justify-between shadow-xl backdrop-blur-md transition-all hover:border-yellow-500/30">
        <div>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Medium Risk</p>
          <p className="text-3xl font-extrabold text-yellow-500 mt-1">{mediumRiskCount}</p>
        </div>
        <div className="bg-yellow-500/10 p-3 rounded-xl border border-yellow-500/20 text-yellow-400">
          <AlertTriangle className="w-6 h-6" />
        </div>
      </div>

      {/* Total At-Risk MRR */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex items-center justify-between shadow-xl backdrop-blur-md transition-all hover:border-rose-500/30">
        <div>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">At-Risk MRR</p>
          <p className="text-3xl font-extrabold text-rose-400 mt-1">
            ${totalAtRiskMrr.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className="bg-rose-500/10 p-3 rounded-xl border border-rose-500/20 text-rose-400">
          <DollarSign className="w-6 h-6" />
        </div>
      </div>

      {/* Average Latency */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex items-center justify-between shadow-xl backdrop-blur-md transition-all hover:border-emerald-500/30">
        <div>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Avg Widget Load</p>
          <p className="text-3xl font-extrabold text-emerald-400 mt-1">{avgLatency} <span className="text-xs text-slate-500 font-normal">ms</span></p>
        </div>
        <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20 text-emerald-400">
          <Activity className="w-6 h-6" />
        </div>
      </div>
    </section>
  );
}

export default KpiCards;
