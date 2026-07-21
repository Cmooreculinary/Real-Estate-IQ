import React, { useState, useMemo } from "react";
import { DEFAULT_LOCATIONS } from "../data";
import { LocationIntel } from "../types";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  TrendingUp,
  Coins,
  MapPin,
  Activity,
  Zap,
  Calendar,
  DollarSign,
  Percent,
  GitCompare,
  Info,
  Layers,
  ArrowUpRight,
  Gauge
} from "lucide-react";

interface GrowthCalculatorSnapshotProps {
  theme?: "dark" | "light";
}

export default function GrowthCalculatorSnapshot({ theme = "dark" }: GrowthCalculatorSnapshotProps) {
  // Quick Snapshot state
  const [selectedCityIdx, setSelectedCityIdx] = useState<number>(0);
  const location: LocationIntel = DEFAULT_LOCATIONS[selectedCityIdx] || DEFAULT_LOCATIONS[0];

  // Active Modeler Mode: Compounding Yield or Revenue & Unit Economics Projection
  const [activeMode, setActiveMode] = useState<"compounding" | "revenue">("compounding");

  // 1. Growth Calculator interactive states (Compounding Mode)
  const [initialCapital, setInitialCapital] = useState<number>(1500000); // Default $1.5M
  const [growthRate, setGrowthRate] = useState<number>(8.5); // Default 8.5%
  const [investmentYears, setInvestmentYears] = useState<number>(5); // Default 5 years
  const [annualContribution, setAnnualContribution] = useState<number>(200000); // Default $200k contribution

  // 2. Revenue Projection interactive states (Revenue Mode)
  const [dailyCovers, setDailyCovers] = useState<number>(350); // Covers/day
  const [averageCheck, setAverageCheck] = useState<number>(65); // Average guest spend
  const [annualRevGrowth, setAnnualRevGrowth] = useState<number>(5.5); // Organic growth %
  const [operatingMargin, setOperatingMargin] = useState<number>(18.0); // Margin %

  // Parse numeric yield from text like "12.4%" or "15%"
  const parsedYield = useMemo(() => {
    const text = location.yieldProjection || "10%";
    const matched = text.match(/[\d.]+/);
    return matched ? parseFloat(matched[0]) : 10.0;
  }, [location]);

  // Compute compounded projection or revenue forecast data for Recharts
  const projectionData = useMemo(() => {
    if (activeMode === "compounding") {
      let currentVal = initialCapital;
      const data = [
        {
          year: "Start",
          valuation: Math.round(currentVal),
          earnings: 0,
        }
      ];

      for (let i = 1; i <= investmentYears; i++) {
        // Annual contribution added at beginning of year
        currentVal += annualContribution;

        // Compound growth based on rate plus the yield multiplier of the specific location
        const efficiencyMultiplier = 1 + (parsedYield / 100);
        const combinedGrowth = (growthRate / 100) * efficiencyMultiplier;
        const earningsVal = currentVal * combinedGrowth;
        
        currentVal += earningsVal;

        data.push({
          year: `Yr ${i}`,
          valuation: Math.round(currentVal),
          earnings: Math.round(earningsVal),
        });
      }
      return data;
    } else {
      // Revenue Projection Mode
      const data = [];
      // Year 1 Revenue calculated from daily covers, average ticket, and 365 days
      const year1Rev = dailyCovers * 365 * averageCheck;
      let currentRev = year1Rev;

      for (let i = 1; i <= investmentYears; i++) {
        // Boost growth rate with location's specific yield projection factor
        const locationYieldBoost = parsedYield * 0.05; // e.g. 12% yield adds +0.6% organic booster
        const compositeGrowth = (annualRevGrowth + locationYieldBoost) / 100;

        if (i > 1) {
          currentRev = currentRev * (1 + compositeGrowth);
        }

        const profitVal = currentRev * (operatingMargin / 100);

        data.push({
          year: `Yr ${i}`,
          valuation: Math.round(currentRev), // map to valuation to share the same Area chart key
          earnings: Math.round(profitVal),
        });
      }
      return data;
    }
  }, [activeMode, initialCapital, growthRate, investmentYears, annualContribution, parsedYield, dailyCovers, averageCheck, annualRevGrowth, operatingMargin]);

  // Derived metrics depending on active mode
  const finalValuation = projectionData[projectionData.length - 1]?.valuation || 0;
  
  const totalInvested = useMemo(() => {
    if (activeMode === "compounding") {
      return initialCapital + (annualContribution * investmentYears);
    } else {
      // Total projected operational revenue across all years
      return projectionData.reduce((acc, curr) => acc + curr.valuation, 0);
    }
  }, [activeMode, initialCapital, annualContribution, investmentYears, projectionData]);

  const netProfit = useMemo(() => {
    if (activeMode === "compounding") {
      return finalValuation - totalInvested;
    } else {
      // Cumulative operating profit across all years
      return projectionData.reduce((acc, curr) => acc + curr.earnings, 0);
    }
  }, [activeMode, finalValuation, totalInvested, projectionData]);

  const efficiencyRatio = useMemo(() => {
    if (activeMode === "compounding") {
      return ((finalValuation - totalInvested) / totalInvested) * 100;
    } else {
      // Overall blended average operating profit margin
      return operatingMargin;
    }
  }, [activeMode, finalValuation, totalInvested, operatingMargin]);

  // Format currency helper
  const formatCurrency = (val: number) => {
    if (val >= 1000000) {
      return `$${(val / 1000000).toFixed(2)}M`;
    }
    if (val >= 1000) {
      return `$${(val / 1000).toFixed(0)}k`;
    }
    return `$${val}`;
  };

  return (
    <div className={`p-6 rounded-2xl border transition-all duration-300 shadow-xl ${
      theme === "dark" 
        ? "bg-[#1c2026] border-[#292f38] text-white shadow-black/40" 
        : "bg-white border-[#e2e8f0] text-gray-900 shadow-gray-100"
    }`} id="growth-snapshot-calculator-panel">
      
      {/* Head section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-orange-500/10 pb-5 mb-6">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest bg-orange-500/15 text-orange-600 dark:text-orange-400 px-2.5 py-1 rounded border border-orange-500/20 inline-flex font-mono items-center gap-1.5 mb-1.5">
            <TrendingUp size={12} className="text-orange-500 animate-pulse" />
            SMART EXPANSION HUB
          </span>
          <h2 className="text-xl font-black tracking-tight">
            Revenue Projections & Smart Growth Modeler
          </h2>
          <p className="text-[11px] text-gray-400 leading-relaxed mt-0.5">
            Evaluate location opportunities, simulate compounded yield curves, and model guest volume unit economics side-by-side.
          </p>
        </div>

        {/* Quick Dropdown selector */}
        <div className="flex flex-col gap-1 w-full md:w-auto">
          <label className="text-[9px] font-black uppercase tracking-wider text-gray-500">Active Focal Node</label>
          <select
            value={selectedCityIdx}
            onChange={(e) => setSelectedCityIdx(parseInt(e.target.value))}
            className={`text-xs font-bold p-2.5 rounded-lg border cursor-pointer focus:outline-none focus:border-orange-500 transition-colors uppercase tracking-wider w-full md:w-60 ${
              theme === "dark" ? "bg-[#21262d] text-white border-[#30363d]" : "bg-white text-gray-800 border-gray-300"
            }`}
          >
            {DEFAULT_LOCATIONS.map((loc, idx) => (
              <option key={idx} value={idx}>
                {loc.city.split(" (")[0]} ({loc.continent})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* LEFT COLUMN: QUICK SNAPSHOT (BENTO BOX) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-orange-500 font-bold">analytics</span>
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Node Quick Snapshot</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Bento Card 1: Main City Profile */}
            <div className={`col-span-1 sm:col-span-2 p-4 rounded-xl border flex flex-col justify-between gap-3 relative overflow-hidden group ${
              theme === "dark" ? "bg-black/35 border-white/5" : "bg-gray-50 border-gray-100"
            }`}>
              <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                <MapPin size={48} className="text-orange-500" />
              </div>
              <div>
                <span className="text-[9px] font-mono font-bold text-gray-500">ACTIVE REGIONAL HUB</span>
                <h4 className="text-lg font-black text-orange-500 tracking-tight">{location.city}</h4>
                <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                  {location.snapshotText || "Key development corridor featuring robust demographic support systems."}
                </p>
              </div>
              <div className="flex items-center gap-4 text-[10px] font-mono text-gray-400 border-t border-white/5 pt-2 mt-1">
                <div>
                  <span className="block text-gray-500 uppercase text-[8px]">Coordinates</span>
                  <span className="font-bold text-white/90">{location.coordinates}</span>
                </div>
                <div>
                  <span className="block text-gray-500 uppercase text-[8px]">Density Score</span>
                  <span className="font-bold text-white/90">{location.density}/100</span>
                </div>
              </div>
            </div>

            {/* Bento Card 2: Projected Yield */}
            <div className={`p-4 rounded-xl border flex flex-col justify-between gap-2 relative overflow-hidden ${
              theme === "dark" ? "bg-black/25 border-white/5" : "bg-gray-50 border-gray-100"
            }`}>
              <div>
                <span className="text-[8px] font-black uppercase tracking-wider text-gray-500 block mb-1">Projected Yield</span>
                <span className="text-2xl font-black text-emerald-400 font-mono tracking-tight">{location.yieldProjection}</span>
              </div>
              <p className="text-[10px] text-gray-400 leading-snug">
                Based on historic saturation audits and competitor footprint index.
              </p>
            </div>

            {/* Bento Card 3: Barriers & Difficulty */}
            <div className={`p-4 rounded-xl border flex flex-col justify-between gap-2 relative overflow-hidden ${
              theme === "dark" ? "bg-black/25 border-white/5" : "bg-gray-50 border-gray-100"
            }`}>
              <div>
                <span className="text-[8px] font-black uppercase tracking-wider text-gray-500 block mb-1">Barrier to Entry</span>
                <span className="text-xs font-black uppercase tracking-wider inline-block px-2 py-0.5 rounded bg-amber-400/15 border border-amber-400/20 text-amber-400 font-mono">
                  {location.barrierToEntry}
                </span>
              </div>
              <p className="text-[10px] text-gray-400 leading-snug">
                Influenced by local regulatory controls, zoning complexity and acquisition costs.
              </p>
            </div>

            {/* Bento Card 4: Demographics Highlights */}
            <div className={`col-span-1 sm:col-span-2 p-4 rounded-xl border flex flex-col gap-2 ${
              theme === "dark" ? "bg-black/25 border-white/5" : "bg-gray-50 border-gray-100"
            }`}>
              <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider text-gray-500">
                <Layers size={12} className="text-orange-500" />
                <span>Demographic Footprint Summary</span>
              </div>
              <p className="text-[11px] leading-relaxed text-gray-300">
                {location.demographics}
              </p>
              <div className="bg-orange-500/5 border border-orange-500/10 p-2.5 rounded text-[10px] text-orange-400 font-bold leading-normal mt-1.5">
                💡 <span className="uppercase text-[9px] font-black">Advisory:</span> {location.recommendation || "Prioritize high-traffic commercial nodes to secure premium saturation runway."}
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: INTERACTIVE CALCULATOR ENGINE */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          
          {/* Mode Switcher Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-orange-500 font-bold">query_stats</span>
              <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Modeler Configuration</h3>
            </div>
            
            <div className="flex p-0.5 rounded-lg bg-black/40 border border-white/10 self-start sm:self-auto">
              <button
                onClick={() => setActiveMode("compounding")}
                className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-md transition-all ${
                  activeMode === "compounding"
                    ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Capital Compounding
              </button>
              <button
                onClick={() => setActiveMode("revenue")}
                className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-md transition-all ${
                  activeMode === "revenue"
                    ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Revenue Projections
              </button>
            </div>
          </div>

          {/* Conditional Input Sliders */}
          {activeMode === "compounding" ? (
            /* Capital Compounding Sliders */
            <div className={`p-5 rounded-xl border grid grid-cols-1 md:grid-cols-2 gap-5 ${
              theme === "dark" ? "bg-black/20 border-white/5" : "bg-gray-50 border-gray-100"
            }`}>
              {/* Slider 1: Initial Investment */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className="text-gray-400 uppercase">Capital Funding</span>
                  <span className="text-orange-400 font-mono text-xs">{formatCurrency(initialCapital)}</span>
                </div>
                <input
                  type="range"
                  min="100000"
                  max="10000000"
                  step="100000"
                  value={initialCapital}
                  onChange={(e) => setInitialCapital(parseInt(e.target.value))}
                  className="accent-orange-500 h-1.5 bg-black/40 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[8px] text-gray-500 font-mono">
                  <span>$100k</span>
                  <span>$10.0M</span>
                </div>
              </div>

              {/* Slider 2: Annual Capital Addition */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className="text-gray-400 uppercase">Annual Contribution</span>
                  <span className="text-orange-400 font-mono text-xs">{formatCurrency(annualContribution)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2000000"
                  step="50000"
                  value={annualContribution}
                  onChange={(e) => setAnnualContribution(parseInt(e.target.value))}
                  className="accent-orange-500 h-1.5 bg-black/40 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[8px] text-gray-500 font-mono">
                  <span>$0</span>
                  <span>$2.0M</span>
                </div>
              </div>

              {/* Slider 3: Base Annual Growth Rate */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className="text-gray-400 uppercase">Base Growth Rate</span>
                  <span className="text-orange-400 font-mono text-xs">{growthRate.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min="2.0"
                  max="25.0"
                  step="0.5"
                  value={growthRate}
                  onChange={(e) => setGrowthRate(parseFloat(e.target.value))}
                  className="accent-orange-500 h-1.5 bg-black/40 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[8px] text-gray-500 font-mono">
                  <span>2%</span>
                  <span>25%</span>
                </div>
              </div>

              {/* Slider 4: Horizon Duration */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className="text-gray-400 uppercase">Horizon Duration</span>
                  <span className="text-orange-400 font-mono text-xs">{investmentYears} Years</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={investmentYears}
                  onChange={(e) => setInvestmentYears(parseInt(e.target.value))}
                  className="accent-orange-500 h-1.5 bg-black/40 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[8px] text-gray-500 font-mono">
                  <span>1 Year</span>
                  <span>10 Years</span>
                </div>
              </div>
            </div>
          ) : (
            /* Revenue Projections Sliders */
            <div className={`p-5 rounded-xl border grid grid-cols-1 md:grid-cols-2 gap-5 ${
              theme === "dark" ? "bg-black/20 border-white/5" : "bg-gray-50 border-gray-100"
            }`}>
              {/* Slider 1: Daily Covers */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className="text-gray-400 uppercase">Daily Guest Volume (Covers)</span>
                  <span className="text-orange-400 font-mono text-xs">{dailyCovers} pax/day</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="1500"
                  step="25"
                  value={dailyCovers}
                  onChange={(e) => setDailyCovers(parseInt(e.target.value))}
                  className="accent-orange-500 h-1.5 bg-black/40 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[8px] text-gray-500 font-mono">
                  <span>50 guests</span>
                  <span>1,500 guests</span>
                </div>
              </div>

              {/* Slider 2: Average Check size */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className="text-gray-400 uppercase">Average Check (Ticket size)</span>
                  <span className="text-orange-400 font-mono text-xs">${averageCheck} USD</span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="350"
                  step="5"
                  value={averageCheck}
                  onChange={(e) => setAverageCheck(parseInt(e.target.value))}
                  className="accent-orange-500 h-1.5 bg-black/40 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[8px] text-gray-500 font-mono">
                  <span>$15 ticket</span>
                  <span>$350 ticket</span>
                </div>
              </div>

              {/* Slider 3: Organic Growth Rate */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className="text-gray-400 uppercase">Base Annual Revenue Growth</span>
                  <span className="text-orange-400 font-mono text-xs">+{annualRevGrowth.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="20.0"
                  step="0.5"
                  value={annualRevGrowth}
                  onChange={(e) => setAnnualRevGrowth(parseFloat(e.target.value))}
                  className="accent-orange-500 h-1.5 bg-black/40 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[8px] text-gray-500 font-mono">
                  <span>1.0%</span>
                  <span>20.0%</span>
                </div>
              </div>

              {/* Slider 4: Operating Margin */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className="text-gray-400 uppercase">Operating Margin %</span>
                  <span className="text-orange-400 font-mono text-xs">{operatingMargin.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min="5.0"
                  max="40.0"
                  step="0.5"
                  value={operatingMargin}
                  onChange={(e) => setOperatingMargin(parseFloat(e.target.value))}
                  className="accent-orange-500 h-1.5 bg-black/40 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[8px] text-gray-500 font-mono">
                  <span>5.0% (Low)</span>
                  <span>40.0% (Peak)</span>
                </div>
              </div>
            </div>
          )}

          {/* Results Summary Bento row */}
          <div className="grid grid-cols-3 gap-3">
            <div className={`p-3.5 rounded-lg border flex flex-col justify-between ${
              theme === "dark" ? "bg-black/30 border-white/5" : "bg-gray-50 border-gray-100"
            }`}>
              <span className="text-[8px] text-gray-500 font-mono uppercase block mb-1">
                {activeMode === "compounding" ? "Total Invested" : "Cumulative Revenue"}
              </span>
              <span className="text-base font-black text-white font-mono">{formatCurrency(totalInvested)}</span>
            </div>
            
            <div className={`p-3.5 rounded-lg border flex flex-col justify-between ${
              theme === "dark" ? "bg-black/30 border-white/5" : "bg-gray-50 border-gray-100"
            }`}>
              <span className="text-[8px] text-gray-500 font-mono uppercase block mb-1">
                {activeMode === "compounding" ? "Projected ROI" : "Operating Margin"}
              </span>
              <span className={`text-base font-black font-mono ${activeMode === "compounding" ? "text-emerald-400" : "text-amber-400"}`}>
                {activeMode === "compounding" ? `+${efficiencyRatio.toFixed(1)}%` : `${efficiencyRatio.toFixed(1)}%`}
              </span>
            </div>

            <div className={`p-3.5 rounded-lg border flex flex-col justify-between ${
              theme === "dark" ? "bg-orange-500/[0.03] border-orange-500/20" : "bg-orange-50 border-orange-200"
            }`}>
              <span className="text-[8px] text-orange-500 font-mono uppercase block mb-1">
                {activeMode === "compounding" ? "Final Valuation" : "Cumulative Profit"}
              </span>
              <span className="text-base font-black text-orange-400 font-mono">
                {activeMode === "compounding" ? formatCurrency(finalValuation) : formatCurrency(netProfit)}
              </span>
            </div>
          </div>

          {/* Live Compounding Area Chart */}
          <div className="h-60 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={projectionData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="growthGlowGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={theme === "dark" ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.05)"} />
                <XAxis 
                  dataKey="year" 
                  stroke={theme === "dark" ? "#52525b" : "#71717a"} 
                  fontSize={10} 
                  fontFamily="monospace"
                />
                <YAxis 
                  stroke={theme === "dark" ? "#52525b" : "#71717a"} 
                  fontSize={10} 
                  fontFamily="monospace"
                  tickFormatter={(val) => formatCurrency(val)}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: theme === "dark" ? "#18181b" : "#ffffff", 
                    borderColor: theme === "dark" ? "#27272a" : "#e4e4e7",
                    borderRadius: "8px",
                    fontSize: "11px",
                    color: theme === "dark" ? "#ffffff" : "#000000",
                    fontFamily: "monospace"
                  }}
                  formatter={(value: any, name: any, props: any) => {
                    const labelName = activeMode === "compounding" ? "Capital Pool" : "Annual Revenue";
                    return [formatCurrency(Number(value)), labelName];
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="valuation" 
                  stroke="#f97316" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#growthGlowGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-gray-500 leading-normal bg-black/10 p-2.5 rounded border border-white/5">
            <Info size={12} className="text-orange-500 shrink-0" />
            <span>
              {activeMode === "compounding" 
                ? "Compounding formulas integrate custom location opportunity metrics and local regulatory barrier difficulty ratios."
                : `Smart Growth Boosters applied: location yield of ${location.yieldProjection} supplements organic growth by +${(parsedYield * 0.05).toFixed(2)}% annually.`}
            </span>
          </div>

        </div>

      </div>
    </div>
  );
}
