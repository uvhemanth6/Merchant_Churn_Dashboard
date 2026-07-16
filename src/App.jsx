import React, { useState, useMemo } from 'react';
import merchantsData from './data/merchants.json';
import { evaluateMerchant } from './utils/rules';
import KpiCards from './components/KpiCards';
import FilterBar from './components/FilterBar';
import MerchantList from './components/MerchantList';
import MerchantModal from './components/MerchantModal';
import { RefreshCw, CheckCircle2 } from 'lucide-react';

function App() {
  // Parse and evaluate all merchants with our risk rules engine on load
  const initialMerchants = useMemo(() => {
    return merchantsData.map(merchant => ({
      ...merchant,
      evaluated: evaluateMerchant(merchant)
    }));
  }, []);

  const [merchants, setMerchants] = useState(initialMerchants);
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [planFilter, setPlanFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('risk_desc');
  
  // Modal toggle state containing the merchant ID to inspect
  const [selectedMerchantId, setSelectedMerchantId] = useState(null);

  // Derived merchant object from index to avoid stale references
  const selectedMerchant = useMemo(() => {
    return merchants.find(m => m.merchant_id === selectedMerchantId) || null;
  }, [merchants, selectedMerchantId]);

  // Filter and sort evaluated merchants list
  const filteredMerchants = useMemo(() => {
    let result = [...merchants];

    // Search filter (store name, domain)
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        m => m.store_name.toLowerCase().includes(term) || m.domain.toLowerCase().includes(term)
      );
    }

    // Risk filter
    if (riskFilter !== 'ALL') {
      result = result.filter(m => m.evaluated.riskLevel === riskFilter);
    }

    // Plan filter
    if (planFilter !== 'ALL') {
      result = result.filter(m => m.plan_name === planFilter);
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'mrr_desc') {
        return b.mrr - a.mrr;
      }
      if (sortBy === 'mrr_asc') {
        return a.mrr - b.mrr;
      }
      if (sortBy === 'tickets_desc') {
        return b.open_tickets_count - a.open_tickets_count;
      }
      if (sortBy === 'tenure_desc') {
        return new Date(b.install_date) - new Date(a.install_date);
      }
      if (sortBy === 'risk_desc') {
        // High = 3, Medium = 2, Low = 1
        const riskWeight = { HIGH: 3, MEDIUM: 2, LOW: 1 };
        const weightA = riskWeight[a.evaluated.riskLevel] || 0;
        const weightB = riskWeight[b.evaluated.riskLevel] || 0;
        if (weightB !== weightA) {
          return weightB - weightA;
        }
        // If risks are equal, sort by MRR descending
        return b.mrr - a.mrr;
      }
      return 0;
    });

    return result;
  }, [merchants, searchTerm, riskFilter, planFilter, sortBy]);

  // Click handler to open inspection drawer
  const handleSelectMerchant = (merchant) => {
    setSelectedMerchantId(merchant.merchant_id);
  };

  // State resolver simulator: mutates values in memory and re-evaluates risk heuristics
  const handleResolveMerchant = (merchantId, actionType) => {
    setMerchants((prevMerchants) => {
      return prevMerchants.map((merchant) => {
        if (merchant.merchant_id === merchantId) {
          const updatedMerchant = { ...merchant };
          
          // Apply state mutations representing resolution workflows
          if (actionType === 'BILLING_OUTREACH') {
            updatedMerchant.billing_status = 'active';
          } else if (actionType === 'TECH_OUTREACH') {
            updatedMerchant.widget_clicks_7d_delta = 0.05;
            updatedMerchant.avg_widget_latency_ms = 120;
          } else if (actionType === 'ONBOARDING_HELP') {
            updatedMerchant.widget_loads_30d = 12000;
            updatedMerchant.widget_clicks_30d = 500;
          } else if (actionType === 'SUPPORT_WARP') {
            updatedMerchant.open_tickets_count = 0;
            updatedMerchant.longest_open_ticket_age_days = 0;
          } else if (actionType === 'VALUE_REMINDER') {
            updatedMerchant.last_login_date = '2026-07-16T12:00:00Z';
          } else if (actionType === 'REACTIVATION_OUTREACH') {
            updatedMerchant.widget_loads_30d = 15000;
            updatedMerchant.widget_clicks_30d = 450;
          } else if (actionType === 'UPSELL') {
            updatedMerchant.plan_name = 'Pro';
            updatedMerchant.mrr = 99.00;
          }

          // Trigger re-evaluation via pure rules utility
          updatedMerchant.evaluated = evaluateMerchant(updatedMerchant);
          return updatedMerchant;
        }
        return merchant;
      });
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 selection:bg-indigo-500 selection:text-white">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-900 pb-6 gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse"></span>
              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Merchant Churn Dashboard
              </h1>
            </div>
            <p className="text-slate-400 text-sm mt-1">
              Identify stores at risk of churn, analyze technical indicators, and resolve critical bottlenecks.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setMerchants(initialMerchants)}
              className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800/80 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all active:scale-95"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset State
            </button>
          </div>
        </header>

        {/* Global KPI Cards */}
        <KpiCards merchants={filteredMerchants} />

        {/* Filters Panel */}
        <FilterBar 
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          riskFilter={riskFilter}
          setRiskFilter={setRiskFilter}
          planFilter={planFilter}
          setPlanFilter={setPlanFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
        />

        {/* Main Merchant Table Grid */}
        <main className="space-y-2">
          <div className="flex justify-between items-center px-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Showing {filteredMerchants.length} of {merchants.length} stores
            </span>
          </div>
          <MerchantList 
            merchants={filteredMerchants} 
            onSelectMerchant={handleSelectMerchant}
          />
        </main>

        {/* Details slide-over drawer modal */}
        {selectedMerchant && (
          <MerchantModal 
            merchant={selectedMerchant}
            onClose={() => setSelectedMerchantId(null)}
            onResolveMerchant={handleResolveMerchant}
          />
        )}

      </div>
    </div>
  );
}

export default App;
