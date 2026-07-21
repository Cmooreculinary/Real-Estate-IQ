import React, { useState, useMemo } from "react";
import { DEFAULT_LOCATIONS } from "../data";
import { LocationIntel } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  GitCompare, 
  TrendingUp, 
  Users, 
  ShieldAlert, 
  Calendar, 
  Percent, 
  Award, 
  MapPin, 
  ArrowRight, 
  Info,
  CheckCircle2,
  Sparkles,
  Building2,
  BarChart3,
  HelpCircle
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from "recharts";

// Helper to map text barriers into numerical severity scale
const getBarrierScore = (barrierStr: string): number => {
  const s = barrierStr.toLowerCase();
  if (s.includes("severe") || s.includes("extreme") || s.includes("hyper")) {
    return 95;
  }
  if (s.includes("high") || s.includes("strict") || s.includes("highly")) {
    return 80;
  }
  if (s.includes("moderate") || s.includes("medium") || s.includes("provincial") || s.includes("compliance") || s.includes("standards")) {
    return 55;
  }
  if (s.includes("limited") || s.includes("dynamic") || s.includes("complex")) {
    return 40;
  }
  return 30; // standard / lower barrier
};

// Custom tooltip for Recharts side-by-side comparison chart
const CustomTooltip = ({ active, payload, theme }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isDark = theme === "dark";
    return (
      <div className={`p-3.5 rounded-lg border shadow-2xl flex flex-col gap-1.5 text-xs max-w-xs ${
        isDark ? "bg-[#161b22] border-gray-700 text-gray-300" : "bg-white border-gray-200 text-gray-700"
      }`}>
        <p className={`font-black text-xs uppercase tracking-wider mb-1 ${isDark ? "text-white" : "text-gray-900"}`}>{data.name}</p>
        <div className="flex items-center gap-2">
          <span className="size-2 bg-[#10b981] rounded-full shrink-0"></span>
          <span>Yield Projection: <strong className={isDark ? "text-emerald-400 font-mono" : "text-emerald-600 font-mono"}>{data.originalYield}</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <span className="size-2 bg-[#f59e0b] rounded-full shrink-0"></span>
          <span>Barrier Severity Score: <strong className={isDark ? "text-amber-400 font-mono" : "text-amber-600 font-mono"}>{data["Barrier Severity (%)"]}%</strong></span>
        </div>
        <div className="mt-1.5 pt-1.5 border-t border-white/5 text-[10px] text-gray-400 leading-normal italic">
          <span className="block font-semibold uppercase tracking-wider text-[8px] text-gray-500 not-italic mb-0.5">Primary Entry Obstacle:</span>
          "{data.originalBarrier}"
        </div>
      </div>
    );
  }
  return null;
};

export default function MarketComparison({ theme = "dark" }: { theme?: "dark" | "light" }) {
  // Select city A and city B
  const [cityAIndex, setCityAIndex] = useState<number>(1); // New York (default)
  const [cityBIndex, setCityBIndex] = useState<number>(0); // Austin (default)

  // Interactive comparison modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalCityA, setModalCityA] = useState<number>(1);
  const [modalCityB, setModalCityB] = useState<number>(0);
  const [modalGrowthRate, setModalGrowthRate] = useState<number>(6.5); // Default growth forecast percentage

  const cityA = DEFAULT_LOCATIONS[cityAIndex] || DEFAULT_LOCATIONS[0];
  const cityB = DEFAULT_LOCATIONS[cityBIndex] || DEFAULT_LOCATIONS[1];

  // Helper to parse numeric yield projection for comparison (e.g. "+19.8% Estimated" -> 19.8)
  const getNumericYield = (yieldStr: string): number => {
    const match = yieldStr.match(/[\d.]+/);
    return match ? parseFloat(match[0]) : 0;
  };

  const yieldA = useMemo(() => getNumericYield(cityA.yieldProjection), [cityA]);
  const yieldB = useMemo(() => getNumericYield(cityB.yieldProjection), [cityB]);

  // Compute average opportunity rating from subregions
  const getAvgOpportunity = (loc: LocationIntel): number => {
    if (!loc.subRegions || loc.subRegions.length === 0) return 0;
    const total = loc.subRegions.reduce((sum, sub) => sum + sub.opportunityRating, 0);
    return Math.round(total / loc.subRegions.length);
  };

  const oppA = useMemo(() => getAvgOpportunity(cityA), [cityA]);
  const oppB = useMemo(() => getAvgOpportunity(cityB), [cityB]);

  // Compute total subregion competitor counts
  const getTotalCompetitors = (loc: LocationIntel): number => {
    if (!loc.subRegions || loc.subRegions.length === 0) return 0;
    return loc.subRegions.reduce((sum, sub) => sum + sub.competitorCount, 0);
  };

  const compsA = useMemo(() => getTotalCompetitors(cityA), [cityA]);
  const compsB = useMemo(() => getTotalCompetitors(cityB), [cityB]);

  // Dynamic analysis text comparing key fields
  const dynamicInsight = useMemo(() => {
    if (cityA.city === cityB.city) {
      return "Select two different markets to generate a comparative expansion audit.";
    }

    const yieldDiff = Math.abs(yieldA - yieldB).toFixed(1);
    const densityDiff = Math.abs(cityA.density - cityB.density).toFixed(1);
    const oppDiff = Math.abs(oppA - oppB);

    const higherYieldCity = yieldA > yieldB ? cityA : cityB;
    const lowerBarrierCity = cityA.barrierToEntry.toLowerCase().includes("high") ? cityB : cityA;
    const higherOppCity = oppA > oppB ? cityA : cityB;

    return (
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4.5 text-amber-400 shrink-0 animate-pulse" />
          <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">EXECUTIVE COMPARATIVE INSIGHT</span>
        </div>
        <p className="text-xs leading-relaxed text-gray-300">
          Comparing <span className="text-white font-bold">{cityA.city.split(" (")[0]}</span> and <span className="text-white font-bold">{cityB.city.split(" (")[0]}</span> reveals clear trade-offs. 
          {" "}<span className="text-blue-400 font-semibold">{higherYieldCity.city.split(" (")[0]}</span> offers the superior projected yield delta by <span className="text-emerald-400 font-mono font-bold">+{yieldDiff}%</span>.
          {higherOppCity === higherYieldCity ? " " : ` However, ${higherOppCity.city.split(" (")[0]} presents higher regional sub-market potential on average.`}
          {" "}Regarding market entry barriers, <span className="text-purple-400 font-semibold">{lowerBarrierCity.city.split(" (")[0]}</span> is categorized with a highly manageable, less restrictive entry landscape compared to its peer.
        </p>
      </div>
    );
  }, [cityA, cityB, yieldA, yieldB, oppA, oppB]);

  const barrierA = useMemo(() => getBarrierScore(cityA.barrierToEntry), [cityA]);
  const barrierB = useMemo(() => getBarrierScore(cityB.barrierToEntry), [cityB]);

  const chartData = useMemo(() => {
    return [
      {
        name: cityA.city.split(" (")[0],
        "Yield Projection (%)": yieldA,
        "Barrier Severity (%)": barrierA,
        originalBarrier: cityA.barrierToEntry,
        originalYield: cityA.yieldProjection,
      },
      {
        name: cityB.city.split(" (")[0],
        "Yield Projection (%)": yieldB,
        "Barrier Severity (%)": barrierB,
        originalBarrier: cityB.barrierToEntry,
        originalYield: cityB.yieldProjection,
      },
    ];
  }, [cityA, cityB, yieldA, yieldB, barrierA, barrierB]);

  return (
    <div 
      className={`border rounded-lg p-6 shadow-2xl transition-all duration-300 flex flex-col gap-6 ${
        theme === "dark" ? "bg-[#1c2026] border-[#3c4553]" : "bg-white border-gray-200"
      }`}
      id="market-comparison-console"
    >
      {/* Title Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest bg-orange-500/15 text-orange-600 dark:text-orange-400 px-2.5 py-1 rounded border border-orange-500/20 inline-flex font-mono items-center gap-1.5 mb-1.5">
              <GitCompare size={12} className="text-orange-500 animate-pulse" />
              SIDE-BY-SIDE ANALYTICS
            </span>
            <h2 className={`text-xl font-black tracking-tight ${theme === "dark" ? "text-white" : "text-gray-900"}`}>
              Market Comparison Matrix
            </h2>
            <p className="text-[11px] text-gray-400 leading-relaxed mt-1">
              Directly cross-reference core demographics, barrier structures, density dynamics, and sub-region profiles of any two prospective hubs.
            </p>
          </div>
          
          <button
            onClick={() => {
              setModalCityA(cityAIndex);
              setModalCityB(cityBIndex);
              setIsModalOpen(true);
            }}
            className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-black uppercase tracking-wider rounded-lg border border-orange-500/30 flex items-center gap-2 shadow-lg shadow-orange-500/10 cursor-pointer transition-all duration-200"
          >
            <GitCompare size={14} />
            <span>Launch Grid Comparison Modal</span>
          </button>
        </div>
      </div>

      {/* Selection Control Panel */}
      <div className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 ${
        theme === "dark" ? "bg-[#14181f]/40 border-white/5" : "bg-gray-50 border-gray-100"
      }`}>
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-orange-500 text-[20px]">tune</span>
          <span className="text-xs font-black uppercase tracking-wider text-gray-400">Quick-Toggle Active Hubs</span>
        </div>
        <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
          {/* Selector A */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-gray-500">Alpha:</span>
            <select
              value={cityAIndex}
              onChange={(e) => setCityAIndex(parseInt(e.target.value))}
              className={`text-xs font-bold p-2 rounded-md border cursor-pointer focus:outline-none focus:border-orange-500 transition-colors uppercase tracking-wider w-40 ${
                theme === "dark" ? "bg-[#21262d] text-white border-[#30363d]" : "bg-white text-gray-800 border-gray-300"
              }`}
            >
              {DEFAULT_LOCATIONS.map((loc, idx) => (
                <option key={idx} value={idx} disabled={idx === cityBIndex}>
                  {loc.city.split(" (")[0]}
                </option>
              ))}
            </select>
          </div>

          <span className="text-xs font-black text-orange-500">VS</span>

          {/* Selector B */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-gray-500">Beta:</span>
            <select
              value={cityBIndex}
              onChange={(e) => setCityBIndex(parseInt(e.target.value))}
              className={`text-xs font-bold p-2 rounded-md border cursor-pointer focus:outline-none focus:border-orange-500 transition-colors uppercase tracking-wider w-40 ${
                theme === "dark" ? "bg-[#21262d] text-white border-[#30363d]" : "bg-white text-gray-800 border-gray-300"
              }`}
            >
              {DEFAULT_LOCATIONS.map((loc, idx) => (
                <option key={idx} value={idx} disabled={idx === cityAIndex}>
                  {loc.city.split(" (")[0]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Side-by-Side Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Market A Card */}
        <motion.div 
          key={`card-a-${cityAIndex}`}
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-black/15 border border-white/5 rounded-lg p-5 flex flex-col gap-4 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/3 rounded-full blur-3xl pointer-events-none"></div>
          
          {/* Header */}
          <div className="flex justify-between items-start gap-3 border-b border-white/5 pb-3">
            <div>
              <span className="text-blue-400 text-[9px] font-black tracking-widest uppercase font-mono bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                MARKET ALPHA
              </span>
              <h3 className="text-base font-black text-white mt-1.5 flex items-center gap-1.5">
                <MapPin className="size-4 text-blue-500" />
                {cityA.city}
              </h3>
              <p className="text-[10px] font-mono text-gray-400 mt-0.5">{cityA.coordinates}</p>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-gray-500 block uppercase font-bold">Continent Node</span>
              <span className="text-xs text-white font-bold">{cityA.continent}</span>
            </div>
          </div>

          {/* Metric Comparison Stack */}
          <div className="flex flex-col gap-3.5">
            {/* Yield projection */}
            <div className="bg-white/3 p-3 rounded-lg border border-white/5">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-[10px] font-black uppercase text-gray-400 flex items-center gap-1">
                  <TrendingUp className="size-3.5 text-emerald-400" />
                  Yield Projection
                </span>
                <span className="text-xs font-mono font-black text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded border border-emerald-400/20">
                  {cityA.yieldProjection}
                </span>
              </div>
              {/* Progress visual */}
              <div className="w-full bg-black/40 h-1.5 rounded overflow-hidden">
                <div 
                  className="bg-emerald-400 h-full rounded transition-all duration-500"
                  style={{ width: `${Math.min(yieldA * 4.5, 100)}%` }}
                />
              </div>
            </div>

            {/* Opportunity scale */}
            <div className="bg-white/3 p-3 rounded-lg border border-white/5">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-[10px] font-black uppercase text-gray-400 flex items-center gap-1">
                  <BarChart3 className="size-3.5 text-blue-400" />
                  Avg Subregion Opportunity
                </span>
                <span className="text-xs font-mono font-black text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded border border-blue-400/20">
                  {oppA}/100
                </span>
              </div>
              <div className="w-full bg-black/40 h-1.5 rounded overflow-hidden">
                <div 
                  className="bg-blue-400 h-full rounded transition-all duration-500"
                  style={{ width: `${oppA}%` }}
                />
              </div>
            </div>

            {/* Density scale */}
            <div className="bg-white/3 p-3 rounded-lg border border-white/5">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-[10px] font-black uppercase text-gray-400 flex items-center gap-1">
                  <Percent className="size-3.5 text-purple-400" />
                  Population Density Index
                </span>
                <span className="text-xs font-mono font-black text-purple-400 bg-purple-400/10 px-2 py-0.5 rounded border border-purple-400/20">
                  {cityA.density}%
                </span>
              </div>
              <div className="w-full bg-black/40 h-1.5 rounded overflow-hidden">
                <div 
                  className="bg-purple-400 h-full rounded transition-all duration-500"
                  style={{ width: `${cityA.density}%` }}
                />
              </div>
            </div>

            {/* Reachable demographics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/3 p-3 rounded-lg border border-white/5 flex flex-col">
                <span className="text-[9px] font-black uppercase text-gray-500 flex items-center gap-1 mb-1">
                  <Users className="size-3 text-gray-400" />
                  Reachable Reach
                </span>
                <span className="text-xs font-black text-white">{cityA.demographics}</span>
              </div>
              
              <div className="bg-white/3 p-3 rounded-lg border border-white/5 flex flex-col">
                <span className="text-[9px] font-black uppercase text-gray-500 flex items-center gap-1 mb-1">
                  <Building2 className="size-3 text-gray-400" />
                  Total Competitors
                </span>
                <span className="text-xs font-black text-white">{compsA} active brands</span>
              </div>
            </div>

            {/* Entry barrier & expansion windows */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/3 p-3 rounded-lg border border-white/5 flex flex-col">
                <span className="text-[9px] font-black uppercase text-gray-500 flex items-center gap-1 mb-1">
                  <ShieldAlert className="size-3 text-amber-500" />
                  Barrier Severity
                </span>
                <span className="text-xs font-bold text-amber-400 truncate" title={cityA.barrierToEntry}>
                  {cityA.barrierToEntry}
                </span>
              </div>

              <div className="bg-white/3 p-3 rounded-lg border border-white/5 flex flex-col">
                <span className="text-[9px] font-black uppercase text-gray-500 flex items-center gap-1 mb-1">
                  <Calendar className="size-3 text-blue-400" />
                  Expansion Horizon
                </span>
                <span className="text-xs font-bold text-blue-400">
                  {cityA.marketWindow}
                </span>
              </div>
            </div>

            {/* Recommendation block */}
            <div className="bg-[#21262d]/40 p-3 rounded-lg border border-white/5 flex items-start gap-2.5">
              <Award className="size-4.5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[9px] font-black text-[#3b82f6] uppercase tracking-wider block">
                  Strategic Recommendation
                </span>
                <span className="text-xs font-bold text-white block mt-0.5">
                  {cityA.recommendation}
                </span>
                <p className="text-[11px] text-gray-400 mt-1 leading-normal">
                  {cityA.summaryText}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Market B Card */}
        <motion.div 
          key={`card-b-${cityBIndex}`}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-black/15 border border-white/5 rounded-lg p-5 flex flex-col gap-4 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/3 rounded-full blur-3xl pointer-events-none"></div>

          {/* Header */}
          <div className="flex justify-between items-start gap-3 border-b border-white/5 pb-3">
            <div>
              <span className="text-purple-400 text-[9px] font-black tracking-widest uppercase font-mono bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                MARKET BETA
              </span>
              <h3 className="text-base font-black text-white mt-1.5 flex items-center gap-1.5">
                <MapPin className="size-4 text-purple-500" />
                {cityB.city}
              </h3>
              <p className="text-[10px] font-mono text-gray-400 mt-0.5">{cityB.coordinates}</p>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-gray-500 block uppercase font-bold">Continent Node</span>
              <span className="text-xs text-white font-bold">{cityB.continent}</span>
            </div>
          </div>

          {/* Metric Comparison Stack */}
          <div className="flex flex-col gap-3.5">
            {/* Yield projection */}
            <div className="bg-white/3 p-3 rounded-lg border border-white/5">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-[10px] font-black uppercase text-gray-400 flex items-center gap-1">
                  <TrendingUp className="size-3.5 text-emerald-400" />
                  Yield Projection
                </span>
                <span className="text-xs font-mono font-black text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded border border-emerald-400/20">
                  {cityB.yieldProjection}
                </span>
              </div>
              <div className="w-full bg-black/40 h-1.5 rounded overflow-hidden">
                <div 
                  className="bg-emerald-400 h-full rounded transition-all duration-500"
                  style={{ width: `${Math.min(yieldB * 4.5, 100)}%` }}
                />
              </div>
            </div>

            {/* Opportunity scale */}
            <div className="bg-white/3 p-3 rounded-lg border border-white/5">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-[10px] font-black uppercase text-gray-400 flex items-center gap-1">
                  <BarChart3 className="size-3.5 text-purple-400" />
                  Avg Subregion Opportunity
                </span>
                <span className="text-xs font-mono font-black text-purple-400 bg-purple-400/10 px-2 py-0.5 rounded border border-purple-400/20">
                  {oppB}/100
                </span>
              </div>
              <div className="w-full bg-black/40 h-1.5 rounded overflow-hidden">
                <div 
                  className="bg-purple-400 h-full rounded transition-all duration-500"
                  style={{ width: `${oppB}%` }}
                />
              </div>
            </div>

            {/* Density scale */}
            <div className="bg-white/3 p-3 rounded-lg border border-white/5">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-[10px] font-black uppercase text-gray-400 flex items-center gap-1">
                  <Percent className="size-3.5 text-blue-400" />
                  Population Density Index
                </span>
                <span className="text-xs font-mono font-black text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded border border-blue-400/20">
                  {cityB.density}%
                </span>
              </div>
              <div className="w-full bg-black/40 h-1.5 rounded overflow-hidden">
                <div 
                  className="bg-blue-400 h-full rounded transition-all duration-500"
                  style={{ width: `${cityB.density}%` }}
                />
              </div>
            </div>

            {/* Reachable demographics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/3 p-3 rounded-lg border border-white/5 flex flex-col">
                <span className="text-[9px] font-black uppercase text-gray-500 flex items-center gap-1 mb-1">
                  <Users className="size-3 text-gray-400" />
                  Reachable Reach
                </span>
                <span className="text-xs font-black text-white">{cityB.demographics}</span>
              </div>

              <div className="bg-white/3 p-3 rounded-lg border border-white/5 flex flex-col">
                <span className="text-[9px] font-black uppercase text-gray-500 flex items-center gap-1 mb-1">
                  <Building2 className="size-3 text-gray-400" />
                  Total Competitors
                </span>
                <span className="text-xs font-black text-white">{compsB} active brands</span>
              </div>
            </div>

            {/* Entry barrier & expansion windows */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/3 p-3 rounded-lg border border-white/5 flex flex-col">
                <span className="text-[9px] font-black uppercase text-gray-500 flex items-center gap-1 mb-1">
                  <ShieldAlert className="size-3 text-amber-500" />
                  Barrier Severity
                </span>
                <span className="text-xs font-bold text-amber-400 truncate" title={cityB.barrierToEntry}>
                  {cityB.barrierToEntry}
                </span>
              </div>

              <div className="bg-white/3 p-3 rounded-lg border border-white/5 flex flex-col">
                <span className="text-[9px] font-black uppercase text-gray-500 flex items-center gap-1 mb-1">
                  <Calendar className="size-3 text-blue-400" />
                  Expansion Horizon
                </span>
                <span className="text-xs font-bold text-blue-400">
                  {cityB.marketWindow}
                </span>
              </div>
            </div>

            {/* Recommendation block */}
            <div className="bg-[#21262d]/40 p-3 rounded-lg border border-white/5 flex items-start gap-2.5">
              <Award className="size-4.5 text-purple-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[9px] font-black text-purple-400 uppercase tracking-wider block">
                  Strategic Recommendation
                </span>
                <span className="text-xs font-bold text-white block mt-0.5">
                  {cityB.recommendation}
                </span>
                <p className="text-[11px] text-gray-400 mt-1 leading-normal">
                  {cityB.summaryText}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Analytical Comparative Conclusion Box */}
      <div className="bg-black/35 border border-white/5 rounded-lg p-5">
        {dynamicInsight}
      </div>

      {/* Side-by-Side Recharts Metrics Visualization Bar Chart */}
      <div className={`border rounded-lg p-5 flex flex-col gap-4 bg-black/10 border-white/5`}>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <BarChart3 className="size-4 text-[#3b82f6] shrink-0" />
            <span className="text-[10px] font-black uppercase tracking-wider text-[#3b82f6]">METRICS VISUALIZATION CONSOLE</span>
          </div>
          <h3 className={`text-sm font-black tracking-tight ${theme === "dark" ? "text-white" : "text-gray-900"}`}>
            Yield Projection vs Barrier Severity
          </h3>
          <p className="text-[11px] text-gray-400 leading-normal">
            Direct comparison of financial returns against operational barriers. Barrier severity is calculated dynamically (0-100%) based on specific city regulatory complexity, zoning ordinances, and lease premiums.
          </p>
        </div>

        <div className="h-64 w-full mt-2" id="recharts-side-by-side-bars">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
            >
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke={theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)"} 
                vertical={false}
              />
              <XAxis 
                dataKey="name" 
                stroke={theme === "dark" ? "#8b949e" : "#4b5563"}
                fontSize={10}
                fontWeight="bold"
                tickLine={false}
              />
              <YAxis 
                stroke={theme === "dark" ? "#8b949e" : "#4b5563"}
                fontSize={10}
                fontWeight="bold"
                tickLine={false}
                axisLine={false}
                domain={[0, 100]}
                tickFormatter={(val) => `${val}%`}
              />
              <Tooltip content={<CustomTooltip theme={theme} />} cursor={{ fill: "rgba(255,255,255,0.02)" }} />
              <Legend 
                verticalAlign="top"
                height={36}
                iconSize={10}
                formatter={(value) => (
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                    {value}
                  </span>
                )}
              />
              <Bar 
                dataKey="Yield Projection (%)" 
                fill="#10b981" 
                radius={[4, 4, 0, 0]}
                maxBarSize={50}
              />
              <Bar 
                dataKey="Barrier Severity (%)" 
                fill="#f59e0b" 
                radius={[4, 4, 0, 0]}
                maxBarSize={50}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Subregion Comparer */}
      <div className="border border-white/5 rounded-lg p-5 bg-black/10">
        <h4 className="text-xs font-black uppercase tracking-wider text-[#3b82f6] flex items-center gap-1.5 mb-4">
          <Info size={14} />
          Comparative Sub-Region Matrix
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Subregions for City A */}
          <div className="flex flex-col gap-2.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-blue-400 font-mono">
              {cityA.city.split(" (")[0]} Node Breakdowns
            </span>
            <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
              {cityA.subRegions.map((sub) => (
                <div key={sub.id} className="bg-white/3 hover:bg-white/5 p-2.5 rounded border border-white/5 flex flex-col gap-1 transition-colors">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-xs font-bold text-white truncate max-w-[170px]">{sub.name}</span>
                    <span className="text-[10px] font-mono font-bold text-emerald-400">{sub.opportunityRating}/100</span>
                  </div>
                  <div className="flex justify-between text-[9px] text-gray-400 font-mono">
                    <span>Horizon: {sub.saturationMonths} Months</span>
                    <span>Competitors: {sub.competitorCount} Units</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Subregions for City B */}
          <div className="flex flex-col gap-2.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-purple-400 font-mono">
              {cityB.city.split(" (")[0]} Node Breakdowns
            </span>
            <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
              {cityB.subRegions.map((sub) => (
                <div key={sub.id} className="bg-white/3 hover:bg-white/5 p-2.5 rounded border border-white/5 flex flex-col gap-1 transition-colors">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-xs font-bold text-white truncate max-w-[170px]">{sub.name}</span>
                    <span className="text-[10px] font-mono font-bold text-[#b891ff]">{sub.opportunityRating}/100</span>
                  </div>
                  <div className="flex justify-between text-[9px] text-gray-400 font-mono">
                    <span>Horizon: {sub.saturationMonths} Months</span>
                    <span>Competitors: {sub.competitorCount} Units</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Grid Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl border p-6 md:p-8 shadow-2xl z-10 flex flex-col gap-6 ${
                theme === "dark" ? "bg-[#1c2026] border-[#3c4553] text-white" : "bg-white border-gray-200 text-gray-900"
              }`}
            >
              {/* Header */}
              <div className="flex justify-between items-start border-b border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest bg-orange-500/15 text-orange-600 dark:text-orange-400 px-2 py-0.5 rounded border border-orange-500/20 inline-block font-mono mb-1">
                    SYSTEM DIALOG • EXPANSION MATRIX
                  </span>
                  <h3 className="text-2xl font-black tracking-tight">Interactive Side-by-Side Comparison Grid</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Dynamically model two prime expansion nodes, evaluate yield multipliers, and project growth horizons side-by-side.
                  </p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 hover:bg-red-500/10 hover:text-red-400 rounded-lg transition-colors border border-transparent hover:border-red-500/20 text-gray-400"
                >
                  <span className="material-symbols-outlined leading-none">close</span>
                </button>
              </div>

              {/* Modal Selectors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-black/20 p-4 rounded-lg border border-white/5">
                {/* Modal Location A Selector */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Compare Node Alpha</label>
                  <select
                    value={modalCityA}
                    onChange={(e) => setModalCityA(parseInt(e.target.value))}
                    className="w-full bg-[#21262d] text-white text-xs font-bold p-2.5 rounded-md border border-[#30363d] focus:outline-none focus:border-orange-500 transition-colors uppercase tracking-wider cursor-pointer"
                  >
                    {DEFAULT_LOCATIONS.map((loc, idx) => (
                      <option key={idx} value={idx} disabled={idx === modalCityB}>
                        {loc.city.split(" (")[0]} ({loc.continent})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Modal Location B Selector */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">Compare Node Beta</label>
                  <select
                    value={modalCityB}
                    onChange={(e) => setModalCityB(parseInt(e.target.value))}
                    className="w-full bg-[#21262d] text-white text-xs font-bold p-2.5 rounded-md border border-[#30363d] focus:outline-none focus:border-orange-500 transition-colors uppercase tracking-wider cursor-pointer"
                  >
                    {DEFAULT_LOCATIONS.map((loc, idx) => (
                      <option key={idx} value={idx} disabled={idx === modalCityA}>
                        {loc.city.split(" (")[0]} ({loc.continent})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Grid Layout Comparison */}
              {(() => {
                const locA = DEFAULT_LOCATIONS[modalCityA] || DEFAULT_LOCATIONS[0];
                const locB = DEFAULT_LOCATIONS[modalCityB] || DEFAULT_LOCATIONS[1];
                const yValA = getNumericYield(locA.yieldProjection);
                const yValB = getNumericYield(locB.yieldProjection);
                const subCountA = locA.subRegions?.length || 0;
                const subCountB = locB.subRegions?.length || 0;

                // Yield growth forecasting calculation
                const getForecastYield = (base: number, rate: number, years: number) => {
                  return (base * Math.pow(1 + rate / 100, years)).toFixed(2);
                };

                // Subregion developmental nodes growth forecasting
                const getForecastNodes = (base: number, rate: number, years: number) => {
                  return Math.round(base * Math.pow(1 + rate / 100, years));
                };

                return (
                  <div className="flex flex-col gap-6">
                    {/* Metrics Grid */}
                    <div className="grid grid-cols-3 border border-white/10 rounded-lg overflow-hidden text-xs">
                      {/* Grid Header Row */}
                      <div className="col-span-1 bg-black/30 p-3 font-bold border-b border-r border-white/10 text-[10px] uppercase text-gray-400">
                        METRIC PARAMETER
                      </div>
                      <div className="col-span-1 bg-blue-500/10 p-3 font-black border-b border-r border-white/10 text-center text-blue-400 text-[11px] uppercase tracking-wider">
                        {locA.city.split(" (")[0]}
                      </div>
                      <div className="col-span-1 bg-purple-500/10 p-3 font-black border-b border-white/10 text-center text-purple-400 text-[11px] uppercase tracking-wider">
                        {locB.city.split(" (")[0]}
                      </div>

                      {/* Row 1: Yield Projection */}
                      <div className="col-span-1 p-3 border-b border-r border-white/10 font-bold bg-black/10 flex items-center gap-1.5 text-gray-300">
                        <TrendingUp size={14} className="text-emerald-400" />
                        Yield Projection
                      </div>
                      <div className="col-span-1 p-3 border-b border-r border-white/10 text-center font-mono font-bold text-emerald-400 text-sm">
                        {locA.yieldProjection}
                      </div>
                      <div className="col-span-1 p-3 border-b border-white/10 text-center font-mono font-bold text-emerald-400 text-sm">
                        {locB.yieldProjection}
                      </div>

                      {/* Row 2: Barrier to Entry */}
                      <div className="col-span-1 p-3 border-b border-r border-white/10 font-bold bg-black/10 flex items-center gap-1.5 text-gray-300">
                        <ShieldAlert size={14} className="text-amber-400" />
                        Barrier to Entry
                      </div>
                      <div className="col-span-1 p-3 border-b border-r border-white/10 text-center font-semibold">
                        <span className="bg-amber-400/15 text-amber-400 px-2 py-0.5 rounded border border-amber-400/25 text-[10px] font-black uppercase inline-block">
                          {locA.barrierToEntry}
                        </span>
                      </div>
                      <div className="col-span-1 p-3 border-b border-white/10 text-center font-semibold">
                        <span className="bg-amber-400/15 text-amber-400 px-2 py-0.5 rounded border border-amber-400/25 text-[10px] font-black uppercase inline-block">
                          {locB.barrierToEntry}
                        </span>
                      </div>

                      {/* Row 3: Subregion Node Count */}
                      <div className="col-span-1 p-3 border-r border-white/10 font-bold bg-black/10 flex items-center gap-1.5 text-gray-300">
                        <Users size={14} className="text-purple-400" />
                        Subregion Count
                      </div>
                      <div className="col-span-1 p-3 border-r border-white/10 text-center font-mono font-bold text-white text-sm">
                        {subCountA} Active Nodes
                      </div>
                      <div className="col-span-1 p-3 text-center font-mono font-bold text-white text-sm">
                        {subCountB} Active Nodes
                      </div>
                    </div>

                    {/* Growth Forecasting Engine */}
                    <div className="border border-orange-500/20 bg-orange-500/[0.03] p-5 rounded-lg flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-orange-500 text-[18px]">query_stats</span>
                            <span className="text-xs font-black uppercase text-orange-500 tracking-wider">Compound Growth Forecast Platform</span>
                          </div>
                          <p className="text-[10px] text-gray-400 mt-0.5">
                            Adjust growth trajectory parameters to model simulated expansion over a 5-year outlook.
                          </p>
                        </div>

                        {/* Slider indicator */}
                        <div className="flex items-center gap-2 bg-orange-500/10 px-3 py-1.5 rounded-md border border-orange-500/20">
                          <span className="text-[10px] text-gray-400 uppercase font-bold">Annual Rate:</span>
                          <span className="text-xs font-black text-orange-400 font-mono">{modalGrowthRate}%</span>
                        </div>
                      </div>

                      {/* Range Input Slider */}
                      <div className="flex items-center gap-4 py-2">
                        <span className="text-[10px] text-gray-500 font-mono font-black">1.0%</span>
                        <input
                          type="range"
                          min="1.0"
                          max="15.0"
                          step="0.5"
                          value={modalGrowthRate}
                          onChange={(e) => setModalGrowthRate(parseFloat(e.target.value))}
                          className="flex-1 accent-orange-500 h-1.5 bg-black/50 rounded-lg cursor-pointer"
                        />
                        <span className="text-[10px] text-gray-500 font-mono font-black">15.0%</span>
                      </div>

                      {/* Forecasting Projection Matrix Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-1">
                        {/* City Alpha Projections */}
                        <div className="bg-black/30 p-3.5 rounded border border-white/5 flex flex-col gap-2.5">
                          <span className="text-[10px] font-black text-blue-400 uppercase tracking-wider border-b border-white/5 pb-1.5">
                            {locA.city.split(" (")[0]} Projections
                          </span>
                          <div className="flex flex-col gap-2 font-mono text-xs">
                            <div className="flex justify-between items-center bg-white/2 p-2 rounded">
                              <span className="text-gray-400 text-[10px]">Year 1 Forecast</span>
                              <div className="text-right">
                                <span className="text-emerald-400 font-bold block">{getForecastYield(yValA, modalGrowthRate, 1)}% Yield</span>
                                <span className="text-[10px] text-gray-500">{getForecastNodes(subCountA, modalGrowthRate, 1)} active nodes</span>
                              </div>
                            </div>
                            <div className="flex justify-between items-center bg-white/2 p-2 rounded">
                              <span className="text-gray-400 text-[10px]">Year 3 Forecast</span>
                              <div className="text-right">
                                <span className="text-emerald-400 font-bold block">{getForecastYield(yValA, modalGrowthRate, 3)}% Yield</span>
                                <span className="text-[10px] text-gray-500">{getForecastNodes(subCountA, modalGrowthRate, 3)} active nodes</span>
                              </div>
                            </div>
                            <div className="flex justify-between items-center bg-orange-500/5 p-2 rounded border border-orange-500/10">
                              <span className="text-orange-400 text-[10px] font-black">Year 5 Forecast</span>
                              <div className="text-right">
                                <span className="text-emerald-400 font-black text-sm block">{getForecastYield(yValA, modalGrowthRate, 5)}% Yield</span>
                                <span className="text-[10px] text-orange-400 font-black">{getForecastNodes(subCountA, modalGrowthRate, 5)} active nodes</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* City Beta Projections */}
                        <div className="bg-black/30 p-3.5 rounded border border-white/5 flex flex-col gap-2.5">
                          <span className="text-[10px] font-black text-purple-400 uppercase tracking-wider border-b border-white/5 pb-1.5">
                            {locB.city.split(" (")[0]} Projections
                          </span>
                          <div className="flex flex-col gap-2 font-mono text-xs">
                            <div className="flex justify-between items-center bg-white/2 p-2 rounded">
                              <span className="text-gray-400 text-[10px]">Year 1 Forecast</span>
                              <div className="text-right">
                                <span className="text-emerald-400 font-bold block">{getForecastYield(yValB, modalGrowthRate, 1)}% Yield</span>
                                <span className="text-[10px] text-gray-500">{getForecastNodes(subCountB, modalGrowthRate, 1)} active nodes</span>
                              </div>
                            </div>
                            <div className="flex justify-between items-center bg-white/2 p-2 rounded">
                              <span className="text-gray-400 text-[10px]">Year 3 Forecast</span>
                              <div className="text-right">
                                <span className="text-emerald-400 font-bold block">{getForecastYield(yValB, modalGrowthRate, 3)}% Yield</span>
                                <span className="text-[10px] text-gray-500">{getForecastNodes(subCountB, modalGrowthRate, 3)} active nodes</span>
                              </div>
                            </div>
                            <div className="flex justify-between items-center bg-orange-500/5 p-2 rounded border border-orange-500/10">
                              <span className="text-orange-400 text-[10px] font-black">Year 5 Forecast</span>
                              <div className="text-right">
                                <span className="text-emerald-400 font-black text-sm block">{getForecastYield(yValB, modalGrowthRate, 5)}% Yield</span>
                                <span className="text-[10px] text-orange-400 font-black">{getForecastNodes(subCountB, modalGrowthRate, 5)} active nodes</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Modal Footer Controls */}
              <div className="flex justify-end border-t border-white/10 pt-4">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-gray-700 hover:bg-gray-600 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                >
                  Close Matrix
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
