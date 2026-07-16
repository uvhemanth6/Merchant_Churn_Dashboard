import React from 'react';
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

function FilterBar({
  searchTerm,
  setSearchTerm,
  riskFilter,
  setRiskFilter,
  planFilter,
  setPlanFilter,
  sortBy,
  setSortBy
}) {
  return (
    <section className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-5 shadow-lg backdrop-blur-md space-y-4 md:space-y-0 md:flex md:items-center md:justify-between md:gap-4">
      
      {/* Search Input */}
      <div className="relative flex-1">
        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
          <Search className="w-5 h-5" />
        </span>
        <input
          type="text"
          className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
          placeholder="Search by store name or domain..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Filters & Sorting */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Risk Filter */}
        <div className="flex items-center gap-2 bg-slate-950/40 border border-slate-800/80 px-3 py-1.5 rounded-xl">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Risk:</span>
          <select
            className="bg-transparent text-xs text-slate-300 font-semibold focus:outline-none cursor-pointer pr-2"
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
          >
            <option value="ALL" className="bg-slate-900 text-slate-300">All Risks</option>
            <option value="HIGH" className="bg-slate-900 text-red-400">High Risk</option>
            <option value="MEDIUM" className="bg-slate-900 text-yellow-400">Medium Risk</option>
            <option value="LOW" className="bg-slate-900 text-emerald-400">Low Risk</option>
          </select>
        </div>

        {/* Plan Filter */}
        <div className="flex items-center gap-2 bg-slate-950/40 border border-slate-800/80 px-3 py-1.5 rounded-xl">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Plan:</span>
          <select
            className="bg-transparent text-xs text-slate-300 font-semibold focus:outline-none cursor-pointer pr-2"
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
          >
            <option value="ALL" className="bg-slate-900 text-slate-300">All Plans</option>
            <option value="Enterprise" className="bg-slate-900 text-slate-300">Enterprise</option>
            <option value="Pro" className="bg-slate-900 text-slate-300">Pro</option>
            <option value="Starter" className="bg-slate-900 text-slate-300">Starter</option>
            <option value="Free" className="bg-slate-900 text-slate-300">Free</option>
          </select>
        </div>

        {/* Sorting */}
        <div className="flex items-center gap-2 bg-slate-950/40 border border-slate-800/80 px-3 py-1.5 rounded-xl">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Sort:</span>
          <select
            className="bg-transparent text-xs text-slate-300 font-semibold focus:outline-none cursor-pointer pr-2"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="mrr_desc" className="bg-slate-900 text-slate-300">MRR (High to Low)</option>
            <option value="mrr_asc" className="bg-slate-900 text-slate-300">MRR (Low to High)</option>
            <option value="risk_desc" className="bg-slate-900 text-slate-300">Risk Level (High first)</option>
            <option value="tickets_desc" className="bg-slate-900 text-slate-300">Tickets Count</option>
            <option value="tenure_desc" className="bg-slate-900 text-slate-300">New Installs first</option>
          </select>
        </div>
      </div>
    </section>
  );
}

export default FilterBar;
