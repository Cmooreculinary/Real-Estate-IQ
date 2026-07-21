import React, { useState } from "react";
import { INTEL_MODULES } from "../data";
import { IntelligenceModule } from "../types";
import ExpansionHorizonChart from "./ExpansionHorizonChart";
import MarketComparison from "./MarketComparison";
import GrowthCalculatorSnapshot from "./GrowthCalculatorSnapshot";
import ProjectedRoiChart from "./ProjectedRoiChart";

export default function MarketIntelligence({ theme = "dark" }: { theme?: "dark" | "light" }) {
  const [selectedModule, setSelectedModule] = useState<IntelligenceModule | null>(null);

  return (
    <div className="flex flex-col gap-6" id="market-intel-grid">
      {/* Intro info */}
      <div className={`border-b pb-4 transition-colors duration-300 ${
        theme === "dark" ? "border-[#292f38]" : "border-gray-200"
      }`}>
        <span className="text-xs font-black uppercase tracking-widest bg-orange-500/15 text-orange-600 dark:text-orange-400 px-2.5 py-1 rounded border border-orange-500/20 inline-block font-mono">
          Industry Analysis & Satiety Audits
        </span>
        <h1 className={`text-3xl font-black tracking-tight mt-1 ${theme === "dark" ? "text-white" : "text-gray-900"}`}>
          Market Intelligence Modules
        </h1>
        <p className={`text-sm mt-2 max-w-2xl ${theme === "dark" ? "text-[#9da9b8]" : "text-gray-600"}`}>
          Conduct deep structural queries across target sectors. Tap any module below to slide open detailed census metrics, local competitor matrices, and developmental timeline outlooks.
        </p>
      </div>

      {/* Expansion Horizon D3 Chart Analyzer */}
      <ExpansionHorizonChart theme={theme} />

      {/* Side-by-Side Market Comparison Console */}
      <MarketComparison theme={theme} />

      {/* Interactive Growth Calculator & Quick Snapshot */}
      <GrowthCalculatorSnapshot theme={theme} />

      {/* Feasibility & Unit Economics Model (Projected 5-Year ROI) */}
      <ProjectedRoiChart theme={theme} />

      {/* Grid of 6 Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {INTEL_MODULES.map((mod) => (
          <div
            key={mod.id}
            onClick={() => setSelectedModule(mod)}
            className={`group cursor-pointer rounded-lg overflow-hidden border transition-all duration-300 flex flex-col h-full shadow-lg ${
              theme === "dark"
                ? "bg-[#1c2026] border-[#292f38] hover:border-[#307de8] hover:shadow-[#307de8]/5"
                : "bg-white border-[#e2e8f0] hover:border-[#307de8] hover:shadow-gray-200"
            }`}
          >
            {/* Top Image banner aspect ratio video */}
            <div className="relative aspect-video overflow-hidden bg-black shrink-0">
              <img
                src={mod.imageUrl}
                alt={mod.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111418] via-transparent to-transparent opacity-85"></div>
              
              <div className="absolute top-3 right-3 bg-[#111418]/80 backdrop-blur-sm p-1.5 rounded border border-white/10 text-white flex items-center justify-center">
                <span className="material-symbols-outlined !text-[16px]">visibility</span>
              </div>
            </div>

            {/* Title & brief */}
            <div className="p-5 flex flex-col gap-2 flex-grow justify-between">
              <div className="flex flex-col gap-1.5">
                <h3 className={`text-lg font-bold group-hover:text-[#307de8] transition-colors leading-tight ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}>
                  {mod.title}
                </h3>
                <p className={`text-xs leading-relaxed ${theme === "dark" ? "text-[#9da9b8]" : "text-gray-600"}`}>
                  {mod.description}
                </p>
              </div>

              {/* Action indicator */}
              <div className="flex items-center gap-1.5 text-xs text-[#307de8] font-bold mt-4 uppercase tracking-wider group-hover:translate-x-1 transition-transform">
                <span>Inspect Registry Files</span>
                <span className="material-symbols-outlined !text-[14px]">arrow_right_alt</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Slide-over Side Drawer / Popup Dialog */}
      {selectedModule && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div 
            className={`border rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col ${
              theme === "dark" ? "bg-[#1c2026] border-[#3c4553] text-white" : "bg-white border-gray-300 text-gray-900"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Banner of selected module */}
            <div className="relative aspect-video shrink-0 bg-black">
              <img
                src={selectedModule.imageUrl}
                alt={selectedModule.title}
                className="w-full h-full object-cover opacity-70"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
              
              {/* Close Button absolute */}
              <button
                onClick={() => setSelectedModule(null)}
                className="absolute top-4 right-4 bg-black/60 hover:bg-black/90 p-2 rounded-full text-white transition-colors border border-white/20 cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>

              <div className="absolute bottom-4 left-6">
                <span className="bg-[#307de8] text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded border border-[#abc7ff]/20">
                  Sector Intel Category
                </span>
                <h2 className="text-2xl font-black text-white mt-1 uppercase tracking-tight">
                  {selectedModule.title}
                </h2>
              </div>
            </div>

            {/* Core Body Content */}
            <div className="p-6 flex flex-col gap-6">
              {/* Detailed Title */}
              <div>
                <p className="text-gray-500 text-xs font-mono select-none">SUB-REGISTRY_HEAD</p>
                <h4 className={`font-bold text-base mt-0.5 ${theme === "dark" ? "text-white" : "text-gray-900"}`}>
                  {selectedModule.detailedTitle}
                </h4>
                <p className="text-[#00c284] text-xs font-semibold mt-1 bg-[#00c284]/15 px-3 py-1.5 rounded border border-[#00c284]/20 w-fit">
                  {selectedModule.highlightText}
                </p>
              </div>

              {/* Metric stats Cards */}
              <div className="grid grid-cols-2 gap-4">
                {selectedModule.metrics.map((m, idx) => (
                  <div key={idx} className={`p-3.5 rounded border ${
                    theme === "dark" ? "bg-[#292f38] border-white/5" : "bg-gray-50 border-gray-200"
                  }`}>
                    <p className="text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-0.5">
                      {m.label}
                    </p>
                    <p className={`text-sm font-black ${theme === "dark" ? "text-white" : "text-gray-900"}`}>{m.value}</p>
                  </div>
                ))}
              </div>

              {/* Strategic Insights bullets */}
              <div className="flex flex-col gap-2.5">
                <h5 className="text-xs uppercase font-bold text-[#307de8] tracking-widest">
                  Key Strategic Implications
                </h5>
                <ul className="flex flex-col gap-2">
                  {selectedModule.breakdown.map((item, idx) => (
                    <li key={idx} className={`flex items-start gap-2.5 p-2.5 rounded border ${
                      theme === "dark" ? "bg-black/25 border-white/5 text-white/90" : "bg-gray-50 border-gray-200 text-gray-800"
                    } text-xs`}>
                      <span className="material-symbols-outlined text-[#00c284] !text-[16px] mt-0.5">check_circle</span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Confirm button */}
              <button
                onClick={() => setSelectedModule(null)}
                className={`w-full font-bold text-xs py-3.5 rounded transition-all duration-200 mt-2 uppercase tracking-widest cursor-pointer ${
                  theme === "dark"
                    ? "bg-[#292f38] hover:bg-[#307de8] text-white"
                    : "bg-gray-100 hover:bg-[#307de8] text-gray-800 hover:text-white border border-gray-200 hover:border-[#307de8]"
                }`}
              >
                Close Technical Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
