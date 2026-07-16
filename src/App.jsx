import React, { useState, useMemo } from 'react';
import merchantsData from './data/merchants.json';
import { evaluateMerchant } from './utils/rules';
import KpiCards from './components/KpiCards';
import FilterBar from './components/FilterBar';
import MerchantList from './components/MerchantList';
import { RefreshCw, CheckCircle2 } from 'lucide-react';

function App() {
  // Parse and evaluate all merchants with our risk rules engine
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
  const [selectedMerchant, setSelectedMerchant] = useState(null);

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

  // Click handler to register selection
  const handleSelectMerchant = (merchant) => {
    setSelectedMerchant(merchant);
    // Automatically clear notification after 4 seconds
    setTimeout(() => {
      setSelectedMerchant(null);
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 selection:bg-indigo-500 selection:text-white">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-900 pb-6 gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-indigo-500 animate-ping"></span>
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
              className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800/80 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all"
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

        {/* Selection toast / feedback validation check */}
        {selectedMerchant && (
          <div className="bg-slate-900 border border-indigo-500/30 text-indigo-200 px-4 py-3 rounded-xl flex items-center justify-between text-xs shadow-lg animate-slide-up backdrop-blur-md">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-indigo-400" />
              <span>
                Selected <strong>{selectedMerchant.store_name}</strong>. Detail panel/action mutation workflows will run in Milestone 4.
              </span>
            </div>
            <button 
              onClick={() => setSelectedMerchant(null)}
              className="text-slate-400 hover:text-white font-bold ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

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

      </div>
    </div>
  );
}

export default App;
