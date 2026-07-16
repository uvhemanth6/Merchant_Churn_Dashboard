import React, { useState } from 'react';
import merchantsData from './data/merchants.json';

function App() {
  const [merchants] = useState(merchantsData);

  // Simple counters for verification
  const totalCount = merchants.length;
  const enterpriseCount = merchants.filter(m => m.plan_name === 'Enterprise').length;
  const proCount = merchants.filter(m => m.plan_name === 'Pro').length;
  const starterCount = merchants.filter(m => m.plan_name === 'Starter').length;
  const freeCount = merchants.filter(m => m.plan_name === 'Free').length;

  const pastDueCount = merchants.filter(m => m.billing_status === 'past_due' || m.billing_status === 'frozen').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex justify-between items-center border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Swym Merchant Dashboard</h1>
            <p className="text-slate-400 mt-1">Milestone 1: Project Setup & Mock Database Validation</p>
          </div>
          <span className="bg-indigo-500/10 text-indigo-400 text-xs font-semibold px-3 py-1 rounded-full border border-indigo-500/20">
            Database Loaded
          </span>
        </header>

        {/* Stats Grid */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="bg-slate-900/50 border border-slate-800/80 p-5 rounded-2xl backdrop-blur-xl">
            <p className="text-slate-400 text-sm font-medium">Total Merchants</p>
            <p className="text-3xl font-bold mt-2 text-white">{totalCount}</p>
          </div>
          <div className="bg-slate-900/50 border border-slate-800/80 p-5 rounded-2xl backdrop-blur-xl">
            <p className="text-indigo-400 text-sm font-medium">Enterprise Tier</p>
            <p className="text-3xl font-bold mt-2 text-white">{enterpriseCount}</p>
          </div>
          <div className="bg-slate-900/50 border border-slate-800/80 p-5 rounded-2xl backdrop-blur-xl">
            <p className="text-blue-400 text-sm font-medium">Pro & Starter</p>
            <p className="text-3xl font-bold mt-2 text-white">{proCount + starterCount}</p>
          </div>
          <div className="bg-slate-900/50 border border-slate-800/80 p-5 rounded-2xl backdrop-blur-xl">
            <p className="text-emerald-400 text-sm font-medium">Free Tier</p>
            <p className="text-3xl font-bold mt-2 text-white">{freeCount}</p>
          </div>
          <div className="bg-slate-900/50 border border-slate-800/80 p-5 rounded-2xl backdrop-blur-xl border-red-500/20">
            <p className="text-red-400 text-sm font-medium">Billing Delinquent</p>
            <p className="text-3xl font-bold mt-2 text-red-500">{pastDueCount}</p>
          </div>
        </section>

        {/* Data Verification Table */}
        <main className="bg-slate-900/40 border border-slate-800/60 rounded-2xl overflow-hidden backdrop-blur-xl">
          <div className="p-6 border-b border-slate-800/80 flex justify-between items-center bg-slate-900/20">
            <h2 className="text-lg font-semibold text-white">Merchant List ({totalCount} Records)</h2>
            <p className="text-xs text-slate-400 italic">No churn signals calculated in Milestone 1</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider bg-slate-950/40">
                  <th className="py-4 px-6">Store Name & Domain</th>
                  <th className="py-4 px-6">Plan & MRR</th>
                  <th className="py-4 px-6">Tenure (Install Date)</th>
                  <th className="py-4 px-6">shopper Engagement (30d Clicks)</th>
                  <th className="py-4 px-6">Support Status</th>
                  <th className="py-4 px-6">Billing Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {merchants.map((merchant) => {
                  const installDate = new Date(merchant.install_date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  });

                  return (
                    <tr key={merchant.merchant_id} className="hover:bg-slate-800/20 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-semibold text-white text-sm">{merchant.store_name}</div>
                        <div className="text-xs text-slate-400">{merchant.domain}</div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {merchant.plan_name}
                        </span>
                        <div className="text-sm font-medium text-slate-200 mt-1">${merchant.mrr.toFixed(2)}/mo</div>
                      </td>
                      <td className="py-4 px-6 text-sm text-slate-300">
                        {installDate}
                      </td>
                      <td className="py-4 px-6">
                        <div className="text-sm font-semibold text-white">{merchant.widget_clicks_30d.toLocaleString()} clicks</div>
                        <div className="text-xs text-slate-400 mt-0.5">{merchant.widget_loads_30d.toLocaleString()} loads</div>
                      </td>
                      <td className="py-4 px-6">
                        {merchant.open_tickets_count > 0 ? (
                          <span className="bg-yellow-500/10 text-yellow-500 text-xs px-2 py-1 rounded border border-yellow-500/20 font-medium">
                            {merchant.open_tickets_count} Open Tickets ({merchant.longest_open_ticket_age_days}d old)
                          </span>
                        ) : (
                          <span className="text-slate-500 text-xs font-medium">Clear</span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
                          merchant.billing_status === 'active' 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : merchant.billing_status === 'trial'
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                          {merchant.billing_status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
