import React from 'react';
import { AlertCircle, ArrowUpRight, ArrowDownRight, MessageSquare, Play, HelpCircle } from 'lucide-react';

function MerchantList({ merchants, onSelectMerchant }) {
  
  const getRiskBadgeStyles = (risk) => {
    switch (risk) {
      case 'HIGH':
        return 'bg-red-500/10 text-red-400 border-red-500/30';
      case 'MEDIUM':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30';
      case 'LOW':
      default:
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    }
  };

  const getActionBtnStyles = (type) => {
    switch (type) {
      case 'BILLING_OUTREACH':
        return 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/30';
      case 'TECH_OUTREACH':
        return 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'ONBOARDING_HELP':
        return 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'SUPPORT_WARP':
        return 'bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'VALUE_REMINDER':
        return 'bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border-indigo-500/30';
      case 'UPSELL':
        return 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border-purple-500/30';
      default:
        return 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700';
    }
  };

  return (
    <section className="bg-slate-900/30 border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl backdrop-blur-md">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800/80 text-slate-400 text-[10px] font-bold uppercase tracking-wider bg-slate-950/60">
              <th className="py-4 px-6">Merchant & Domain</th>
              <th className="py-4 px-6 text-center">Risk Level</th>
              <th className="py-4 px-6">Triggered Signals</th>
              <th className="py-4 px-6">Plan & MRR</th>
              <th className="py-4 px-6">Shopper Interactions</th>
              <th className="py-4 px-6">Support Tickets</th>
              <th className="py-4 px-6 text-right">Next Best Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40">
            {merchants.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-12 text-center text-slate-500 text-sm">
                  No merchants match the selected filters. Try adjusting search or risk conditions.
                </td>
              </tr>
            ) : (
              merchants.map((merchant) => {
                const { riskLevel, signals, nextAction } = merchant.evaluated;
                const delta = merchant.widget_clicks_7d_delta;

                return (
                  <tr 
                    key={merchant.merchant_id} 
                    className="hover:bg-slate-900/20 transition-all cursor-pointer group"
                    onClick={() => onSelectMerchant(merchant)}
                  >
                    {/* Merchant & Domain */}
                    <td className="py-4 px-6">
                      <div className="font-semibold text-white text-sm group-hover:text-indigo-400 transition-colors">
                        {merchant.store_name}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">{merchant.domain}</div>
                    </td>

                    {/* Risk Badge */}
                    <td className="py-4 px-6 text-center">
                      <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border tracking-wide inline-block ${getRiskBadgeStyles(riskLevel)}`}>
                        {riskLevel}
                      </span>
                    </td>

                    {/* Triggered Signals */}
                    <td className="py-4 px-6">
                      <div className="flex flex-wrap gap-1.5 max-w-xs">
                        {signals.length === 0 ? (
                          <span className="text-slate-500 text-xs italic">Healthy</span>
                        ) : (
                          signals.map((sig, idx) => (
                            <span 
                              key={idx} 
                              className="bg-slate-800/80 text-[10px] text-slate-300 font-semibold px-2 py-0.5 rounded border border-slate-700/50"
                            >
                              {sig}
                            </span>
                          ))
                        )}
                      </div>
                    </td>

                    {/* Plan & MRR */}
                    <td className="py-4 px-6">
                      <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700/60 text-slate-300">
                        {merchant.plan_name}
                      </span>
                      <div className="text-sm font-semibold text-slate-200 mt-1">${merchant.mrr.toFixed(2)}</div>
                    </td>

                    {/* Shopper Interactions */}
                    <td className="py-4 px-6">
                      <div className="text-xs font-semibold text-white">
                        {merchant.widget_clicks_30d.toLocaleString()} clicks
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] text-slate-500">
                          {merchant.widget_loads_30d.toLocaleString()} loads
                        </span>
                        {delta !== 0 && delta !== undefined && delta !== null && !isNaN(delta) && (
                          <span className={`flex items-center text-[10px] font-bold ${
                            delta > 0 ? 'text-emerald-500' : 'text-red-500'
                          }`}>
                            {delta > 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            {Math.abs(Math.round(delta * 100))}%
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Support Tickets */}
                    <td className="py-4 px-6">
                      {merchant.open_tickets_count > 0 ? (
                        <div className="flex items-center gap-1 text-xs text-yellow-500 font-semibold">
                          <MessageSquare className="w-4 h-4 text-yellow-500/70" />
                          <span>{merchant.open_tickets_count} ({merchant.longest_open_ticket_age_days}d)</span>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-xs">—</span>
                      )}
                    </td>

                    {/* Next Best Action Button */}
                    <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg border flex items-center gap-1.5 ml-auto transition-all ${getActionBtnStyles(nextAction.type)}`}
                        onClick={() => onSelectMerchant(merchant)}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{nextAction.label}</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default MerchantList;
