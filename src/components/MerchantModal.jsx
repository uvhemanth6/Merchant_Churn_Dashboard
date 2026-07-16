import React, { useState } from 'react';
import { X, Calendar, Activity, Cpu, Mail, CheckCircle2, Ticket, DollarSign, Smartphone } from 'lucide-react';
import { getDaysBetween } from '../utils/rules';

function MerchantModal({ merchant, onClose, onResolveMerchant }) {
  const [isExecuting, setIsExecuting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  if (!merchant) return null;

  const { riskLevel, signals, nextAction } = merchant.evaluated;
  const tenure = getDaysBetween(merchant.install_date, '2026-07-16T20:00:00Z');
  const daysSinceLogin = getDaysBetween(merchant.last_login_date, '2026-07-16T20:00:00Z');

  // Trigger simulation flow
  const handleExecuteAction = () => {
    setIsExecuting(true);
    setTimeout(() => {
      setIsExecuting(false);
      setIsCompleted(true);
      setTimeout(() => {
        onResolveMerchant(merchant.merchant_id, nextAction.type);
        onClose();
      }, 1500);
    }, 1500);
  };

  // Generate a draft outreach template based on action type
  const getDraftEmail = () => {
    switch (nextAction.type) {
      case 'BILLING_OUTREACH':
        return {
          subject: `Urgent: Action required for your Swym account on ${merchant.store_name}`,
          body: `Hi Team,\n\nWe noticed your payment details on file have failed, and your account status is currently ${merchant.billing_status}. Please update your credit card details using the link below to avoid widget service interruption.\n\nLink: https://dashboard.swym.co/billing\n\nBest,\nSwym Customer Success`
        };
      case 'TECH_OUTREACH':
        return {
          subject: `Swym Integration Health Check for ${merchant.domain}`,
          body: `Hi Tech Team,\n\nOur system detected a latency anomaly (${merchant.avg_widget_latency_ms}ms) or a drop in widget shopper engagement. We ran a diagnostics log and recommend checking your store theme script installation.\n\nLet us know if you want our technical support team to inspect it directly.\n\nBest,\nSwym Engineering Support`
        };
      case 'ONBOARDING_HELP':
        return {
          subject: `Setting up Swym Wishlist on ${merchant.store_name}`,
          body: `Hi Support,\n\nWelcome to Swym! We noticed you installed our app ${tenure} days ago, but the widgets haven't loaded on your storefront. Would you like to hop on a quick 10-minute setup call with one of our developers to get this configured?\n\nSchedule here: calendly.com/swym-onboarding\n\nBest,\nOnboarding Team`
        };
      case 'SUPPORT_WARP':
        return {
          subject: `Support Escalation Ticket updates [ID: ${merchant.merchant_id}]`,
          body: `INTERNAL ROUTING NOTE:\n\nPrioritizing ticket queue for ${merchant.store_name} (MRR: $${merchant.mrr}).\nAssigned to: Senior Integration Engineer\nReason: Merchant has ${merchant.open_tickets_count} open support cases, longest open for ${merchant.longest_open_ticket_age_days} days.`
        };
      case 'VALUE_REMINDER':
        return {
          subject: `Your Monthly Swym Performance Report for ${merchant.store_name}`,
          body: `Hi Team,\n\nWe wanted to share that Swym widgets generated over ${(merchant.widget_clicks_30d * 0.12).toFixed(0)} checkout conversions last month!\n\nYou haven't signed into the Swym dashboard in ${daysSinceLogin} days. Log in to explore advanced dashboard reporting options.\n\nBest,\nAnalytics Team`
        };
      case 'REACTIVATION_OUTREACH':
        return {
          subject: `Reactivating Swym widgets on ${merchant.store_name}`,
          body: `Hi Team,\n\nYour Swym application is active, but we recorded 0 loads over the last 30 days. Did you change your store theme or disable the widget?\n\nWe'd love to help you get widgets up and running again.\n\nBest,\nSuccess Team`
        };
      case 'UPSELL':
        return {
          subject: `Maximize your Swym capabilities on ${merchant.store_name}`,
          body: `Hi Team,\n\nYou have exceeded 100,000 widget loads this month on your Starter plan. To ensure shoppers experience no load interruptions, we suggest upgrading to the Pro plan, which also unlocks email follow-ups.\n\nUpgrade link: https://dashboard.swym.co/plans\n\nBest,\nSales Team`
        };
      default:
        return {
          subject: `Account Review: ${merchant.store_name}`,
          body: `Hi CS,\n\nThis account is healthy. Monitoring usage logs.`
        };
    }
  };

  const draft = getDraftEmail();

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      {/* Backdrop click closer */}
      <div className="absolute inset-0" onClick={onClose}></div>

      {/* Slide-over Pane */}
      <div className="relative w-full max-w-2xl h-full bg-slate-900 border-l border-slate-800 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto shadow-2xl animate-slide-left z-10">
        
        <div>
          {/* Header */}
          <div className="flex justify-between items-start border-b border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-extrabold text-white sm:text-2xl">{merchant.store_name}</h2>
                <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
                  riskLevel === 'HIGH' ? 'bg-red-500/10 text-red-400 border-red-500/30' :
                  riskLevel === 'MEDIUM' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' :
                  'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                }`}>
                  {riskLevel} Risk
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">{merchant.domain}</p>
            </div>
            <button 
              onClick={onClose}
              className="bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-white p-2 rounded-xl transition-all border border-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body stats */}
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Billing Plan</span>
              <div className="text-sm font-semibold text-slate-200 mt-1 flex items-center gap-2">
                <span className="bg-slate-800 px-1.5 py-0.5 rounded text-[11px] border border-slate-700 text-slate-300">
                  {merchant.plan_name}
                </span>
                <span>(${merchant.mrr}/mo)</span>
              </div>
            </div>
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Billing Status</span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full mt-1 border inline-block ${
                merchant.billing_status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                merchant.billing_status === 'trial' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                'bg-red-500/10 text-red-400 border-red-500/20'
              }`}>
                {merchant.billing_status}
              </span>
            </div>
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Tenure (Since Install)</span>
              <div className="text-sm font-semibold text-slate-200 mt-1 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-indigo-400" />
                <span>{tenure} days</span>
              </div>
            </div>
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/80">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Inactivity</span>
              <div className="text-sm font-semibold text-slate-200 mt-1">
                {daysSinceLogin === 0 ? 'Logged in today' : `Last login ${daysSinceLogin} days ago`}
              </div>
            </div>
          </div>

          {/* Shopper metrics / Widget logs */}
          <div className="mt-6 space-y-3">
            <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Shopper Performance Metrics</h3>
            <div className="bg-slate-950/30 p-4 rounded-xl border border-slate-800/60 grid grid-cols-3 gap-4 text-center">
              <div>
                <span className="text-[10px] text-slate-500 font-semibold block">30d Clicks</span>
                <span className="text-lg font-bold text-white mt-1 block">{merchant.widget_clicks_30d.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold block">30d Impressions</span>
                <span className="text-lg font-bold text-white mt-1 block">{merchant.widget_loads_30d.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold block">Avg Latency</span>
                <span className={`text-lg font-bold mt-1 block ${merchant.avg_widget_latency_ms >= 500 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {merchant.avg_widget_latency_ms}ms
                </span>
              </div>
            </div>
          </div>

          {/* Simple historical traffic trend graph (simulated) */}
          <div className="mt-6">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-2">Simulated 3-Month Traffic Activity</span>
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl h-24 flex items-end justify-between gap-2">
              {[30, 45, 60, 50, 40, 20, 10, 5, 25, 48, 65, 80, 55, 30, merchant.widget_clicks_30d > 0 ? 45 : 0].map((val, idx) => (
                <div key={idx} className="flex-1 flex flex-col justify-end h-full">
                  <div 
                    style={{ height: `${val}%` }} 
                    className={`rounded-t w-full ${
                      riskLevel === 'HIGH' ? 'bg-red-500/40 group-hover:bg-red-500/60' :
                      riskLevel === 'MEDIUM' ? 'bg-yellow-500/40 group-hover:bg-yellow-500/60' :
                      'bg-indigo-500/40 group-hover:bg-indigo-500/60'
                    }`}
                  ></div>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-[9px] text-slate-500 mt-1 font-semibold">
              <span>90 Days Ago</span>
              <span>45 Days Ago</span>
              <span>Today</span>
            </div>
          </div>

          {/* Triggered Signals */}
          <div className="mt-6 space-y-2">
            <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Triggered Risk Signals</h3>
            <div className="space-y-2">
              {signals.length === 0 ? (
                <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-3 text-xs text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>No negative signals detected. Store operations are healthy.</span>
                </div>
              ) : (
                signals.map((sig, idx) => (
                  <div key={idx} className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 text-xs text-slate-300 flex items-start gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-red-500/80 mt-1.5 flex-shrink-0 animate-ping"></span>
                    <div>
                      <span className="font-semibold text-slate-200 block">{sig}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Action Panel Console */}
        <div className="border-t border-slate-850 mt-8 pt-6">
          <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-2xl p-5 space-y-4">
            <div>
              <span className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-wider block">Recommended Action (Next Best Action)</span>
              <h4 className="text-base font-bold text-white mt-1">{nextAction.label}</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{nextAction.description}</p>
            </div>

            {/* Email Draft Preview */}
            <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 space-y-2 text-xs font-mono">
              <div className="border-b border-slate-850 pb-2 flex justify-between text-slate-500 font-semibold">
                <span>To: {merchant.domain}</span>
                <Mail className="w-4 h-4 text-indigo-400/50" />
              </div>
              <div className="border-b border-slate-850 pb-2 text-slate-400">
                <span className="text-slate-500 font-semibold">Subject:</span> {draft.subject}
              </div>
              <div className="text-slate-400 whitespace-pre-line leading-relaxed max-h-36 overflow-y-auto pr-1">
                {draft.body}
              </div>
            </div>

            {/* Action Buttons */}
            {isCompleted ? (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-xl flex items-center justify-center gap-2 text-xs font-bold animate-pulse">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Action Sent & State Updated!</span>
              </div>
            ) : (
              <button
                disabled={isExecuting}
                onClick={handleExecuteAction}
                className={`w-full py-3 rounded-xl text-xs font-bold transition-all shadow-lg flex items-center justify-center gap-2 ${
                  isExecuting 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-750' 
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white hover:scale-[1.01]'
                }`}
              >
                {isExecuting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Simulating Outreach Mailer...</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4" />
                    <span>Send Outreach Diagnostic Email</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default MerchantModal;
