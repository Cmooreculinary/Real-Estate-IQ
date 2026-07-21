import React, { useState, useEffect } from "react";
import { RestaurantConcept } from "../types";
import { DEFAULT_CONCEPT } from "../data";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell
} from "recharts";
import {
  TrendingUp,
  Sliders,
  DollarSign,
  Percent,
  Calendar,
  Sparkles,
  Award,
  ArrowUpRight,
  ShieldAlert,
  Activity
} from "lucide-react";

interface ProjectedRoiChartProps {
  theme?: "dark" | "light";
}

export default function ProjectedRoiChart({ theme = "dark" }: ProjectedRoiChartProps) {
  const [concept, setConcept] = useState<RestaurantConcept>(() => {
    try {
      const saved = localStorage.getItem("bca_real_estate_iq_active_concept") || localStorage.getItem("captain_culinary_active_concept");
      return saved ? JSON.parse(saved) : DEFAULT_CONCEPT;
    } catch (e) {
      return DEFAULT_CONCEPT;
    }
  });

  const [roiRevenue, setRoiRevenue] = useState<number>(140000);
  const [roiRent, setRoiRent] = useState<number>(11200);
  const [roiLabor, setRoiLabor] = useState<number>(46200);
  const [roiCapex, setRoiCapex] = useState<number>(750000);
  const [roiCogsPct, setRoiCogsPct] = useState<number>(31);
  const [roiOtherPct, setRoiOtherPct] = useState<number>(11);

  // Growth assumptions
  const [revenueGrowth, setRevenueGrowth] = useState<number>(5); // Annual percentage growth
  const [expenseInflation, setExpenseInflation] = useState<number>(3); // Annual percentage inflation

  // Reload localStorage parameters on mount / tab switch
  useEffect(() => {
    try {
      const savedConcept = localStorage.getItem("bca_real_estate_iq_active_concept") || localStorage.getItem("captain_culinary_active_concept");
      if (savedConcept) {
        setConcept(JSON.parse(savedConcept));
      }

      const rev = localStorage.getItem("bca_expansion_iq_roi_revenue");
      if (rev) setRoiRevenue(Number(rev));

      const rent = localStorage.getItem("bca_expansion_iq_roi_rent");
      if (rent) setRoiRent(Number(rent));

      const labor = localStorage.getItem("bca_expansion_iq_roi_labor");
      if (labor) setRoiLabor(Number(labor));

      const capex = localStorage.getItem("bca_expansion_iq_roi_capex");
      if (capex) setRoiCapex(Number(capex));

      const cogs = localStorage.getItem("bca_expansion_iq_roi_cogs");
      if (cogs) setRoiCogsPct(Number(cogs));

      const other = localStorage.getItem("bca_expansion_iq_roi_other");
      if (other) setRoiOtherPct(Number(other));
    } catch (e) {
      console.error("Failed to load ROI config for chart", e);
    }
  }, []);

  // Generate 5-Year Projection Data
  const generateProjectionData = () => {
    const data = [];
    let cumulativeProfit = 0;

    for (let year = 1; year <= 5; year++) {
      // Annualized values with compounded growth/inflation
      const growthMultiplier = Math.pow(1 + revenueGrowth / 100, year - 1);
      const inflationMultiplier = Math.pow(1 + expenseInflation / 100, year - 1);

      const annualRevenue = roiRevenue * 12 * growthMultiplier;
      
      const cogsValue = (roiRevenue * (roiCogsPct / 100)) * 12 * inflationMultiplier;
      const laborValue = roiLabor * 12 * inflationMultiplier;
      const rentValue = roiRent * 12; // Rent is typically fixed or indexed separately, we will keep it flat for realism
      const otherValue = (roiRevenue * (roiOtherPct / 100)) * 12 * inflationMultiplier;

      const totalAnnualExpenses = cogsValue + laborValue + rentValue + otherValue;
      const annualNetProfit = annualRevenue - totalAnnualExpenses;
      
      cumulativeProfit += annualNetProfit;
      const cumulativeRoi = roiCapex > 0 ? (cumulativeProfit / roiCapex) * 100 : 0;

      data.push({
        yearLabel: `Year ${year}`,
        "Annual Profit": Math.round(annualNetProfit),
        "Cumulative Profit": Math.round(cumulativeProfit),
        "Cumulative ROI %": Number(cumulativeRoi.toFixed(1)),
        revenue: Math.round(annualRevenue),
        expenses: Math.round(totalAnnualExpenses),
      });
    }
    return data;
  };

  const projectionData = generateProjectionData();
  const totalFiveYearProfit = projectionData[4]["Cumulative Profit"];
  const finalFiveYearRoi = projectionData[4]["Cumulative ROI %"];
  
  // Calculate exact payback period
  let paybackPeriodYears = "N/A";
  let cumulative = 0;
  let paidBack = false;

  for (let year = 1; year <= 5; year++) {
    const annualProfit = projectionData[year - 1]["Annual Profit"];
    if (cumulative + annualProfit >= roiCapex && !paidBack) {
      const remainingCapex = roiCapex - cumulative;
      const fraction = remainingCapex / annualProfit;
      paybackPeriodYears = (year - 1 + fraction).toFixed(1) + " Years";
      paidBack = true;
      break;
    }
    cumulative += annualProfit;
  }
  if (!paidBack && cumulative > 0) {
    // If not paid back in 5 years, estimate if possible
    const lastYearProfit = projectionData[4]["Annual Profit"];
    if (lastYearProfit > 0) {
      const remainingCapex = roiCapex - cumulative;
      const extraYears = remainingCapex / lastYearProfit;
      paybackPeriodYears = (5 + extraYears).toFixed(1) + " Years";
    }
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div
      className={`rounded-xl border shadow-lg transition-all duration-300 flex flex-col ${
        theme === "dark"
          ? "bg-[#1c2026] border-[#292f38] hover:border-[#307de8] hover:shadow-[#307de8]/5"
          : "bg-white border-[#e2e8f0] hover:border-[#307de8] hover:shadow-gray-200"
      }`}
      id="market-intel-roi-projection"
    >
      {/* Header */}
      <div className="p-5 border-b border-inherit flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <span className={`text-[10px] font-black uppercase tracking-widest ${
            theme === "dark" ? "text-[#307de8]" : "text-[#1e3a8a]"
          } flex items-center gap-1.5`}>
            <Activity size={12} className="text-[#307de8]" />
            Feasibility & Unit Economics Model
          </span>
          <h2 className={`text-xl font-black tracking-tight mt-1 ${theme === "dark" ? "text-white" : "text-gray-900"}`}>
            Projected 5-Year ROI Forecast
          </h2>
          <p className={`text-xs mt-0.5 ${theme === "dark" ? "text-[#9da9b8]" : "text-gray-500"}`}>
            Investment yield trajectory modeled for the currently active concept:{" "}
            <span className="font-bold text-[#307de8]">{concept.name}</span>
          </p>
        </div>

        {/* Concept Badge */}
        <div className={`px-3 py-1.5 rounded-lg border text-xs font-black uppercase tracking-wider flex items-center gap-2 ${
          theme === "dark"
            ? "bg-[#292f38] border-white/5 text-white"
            : "bg-gray-50 border-gray-200 text-gray-800"
        }`}>
          <Sparkles size={14} className="text-[#ffd23f]" />
          <span>{concept.type}</span>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Left Side: Interactive Growth Controls */}
        <div className="xl:col-span-4 flex flex-col gap-6 justify-between border-b xl:border-b-0 xl:border-r pb-6 xl:pb-0 xl:pr-8 border-inherit">
          <div className="flex flex-col gap-5">
            <h3 className={`text-xs font-black uppercase tracking-wider flex items-center gap-2 ${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}>
              <Sliders size={14} />
              Growth Assumptions
            </h3>

            {/* Revenue Growth Slider */}
            <div className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between items-center">
                <span className={`font-semibold ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                  Annual Revenue Growth
                </span>
                <span className="font-mono font-bold text-[#307de8]">{revenueGrowth}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="25"
                step="1"
                value={revenueGrowth}
                onChange={(e) => setRevenueGrowth(Number(e.target.value))}
                className="w-full accent-[#307de8] h-1.5 rounded-lg bg-gray-700 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-gray-500 font-mono">
                <span>0% (Flat)</span>
                <span>12%</span>
                <span>25% (Hyper)</span>
              </div>
            </div>

            {/* Expense Inflation Slider */}
            <div className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between items-center">
                <span className={`font-semibold ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                  Annual Expense Inflation
                </span>
                <span className="font-mono font-bold text-red-400">{expenseInflation}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={expenseInflation}
                onChange={(e) => setExpenseInflation(Number(e.target.value))}
                className="w-full accent-red-400 h-1.5 rounded-lg bg-gray-700 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-gray-500 font-mono">
                <span>0% (Flat)</span>
                <span>5%</span>
                <span>10% (Extreme)</span>
              </div>
            </div>
          </div>

          {/* Sourcing Summary Metrics */}
          <div className="flex flex-col gap-3 pt-4 border-t border-inherit">
            <h4 className={`text-[10px] font-black uppercase tracking-wider ${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}>
              Financial Summary
            </h4>

            {/* Capital Outlay */}
            <div className="flex justify-between items-center text-xs">
              <span className="opacity-75">Startup Capital (CAPEX):</span>
              <span className={`font-mono font-bold ${theme === "dark" ? "text-white" : "text-gray-900"}`}>
                {formatCurrency(roiCapex)}
              </span>
            </div>

            {/* Payback Period */}
            <div className="flex justify-between items-center text-xs">
              <span className="opacity-75 flex items-center gap-1">
                Estimated Payback:
              </span>
              <span className="font-mono font-black text-[#00c284]">
                {paybackPeriodYears}
              </span>
            </div>

            {/* Total 5-Yr Cumulative Profit */}
            <div className="flex justify-between items-center text-xs">
              <span className="opacity-75">5-Year Cumulative Profit:</span>
              <span className={`font-mono font-bold ${theme === "dark" ? "text-white" : "text-gray-900"}`}>
                {formatCurrency(totalFiveYearProfit)}
              </span>
            </div>

            {/* Final Cumulative ROI */}
            <div className="flex justify-between items-center text-xs">
              <span className="opacity-75">Total Projected ROI:</span>
              <span className="font-mono font-black text-[#307de8] flex items-center gap-0.5">
                {finalFiveYearRoi}%
                <ArrowUpRight size={14} />
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Recharts Bar Chart Container */}
        <div className="xl:col-span-8 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <span className={`text-xs font-bold uppercase tracking-wider ${
              theme === "dark" ? "text-[#9da9b8]" : "text-gray-500"
            }`}>
              Cumulative Profit ($) vs Cumulative ROI (%)
            </span>
            <div className="flex items-center gap-3 text-[10px]">
              <div className="flex items-center gap-1">
                <div className="w-2.5 h-2.5 rounded-sm bg-[#307de8]"></div>
                <span className="text-gray-500 font-bold">Cumulative Profit</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2.5 h-2.5 rounded-sm bg-[#00c284]"></div>
                <span className="text-gray-500 font-bold">Cumulative ROI %</span>
              </div>
            </div>
          </div>

          <div className="h-72 w-full select-none" id="roi-recharts-bar-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={projectionData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={theme === "dark" ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.05)"}
                />
                <XAxis
                  dataKey="yearLabel"
                  stroke={theme === "dark" ? "#8b949e" : "#475569"}
                  fontSize={10}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  stroke={theme === "dark" ? "#8b949e" : "#475569"}
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke={theme === "dark" ? "#8b949e" : "#475569"}
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className={`p-3.5 rounded-lg border shadow-xl ${
                          theme === "dark"
                            ? "bg-[#111418]/95 border-[#292f38] text-white"
                            : "bg-white/95 border-gray-200 text-gray-900 shadow-md"
                        }`}>
                          <p className="font-bold text-xs border-b pb-1.5 mb-1.5 border-inherit">{data.yearLabel}</p>
                          <div className="flex flex-col gap-1 text-[11px] font-mono">
                            <div className="flex justify-between gap-6">
                              <span className="opacity-70">Annual Profit:</span>
                              <span className="font-bold text-[#abc7ff]">{formatCurrency(data["Annual Profit"])}</span>
                            </div>
                            <div className="flex justify-between gap-6">
                              <span className="opacity-70">Cumulative Profit:</span>
                              <span className="font-bold text-[#307de8]">{formatCurrency(data["Cumulative Profit"])}</span>
                            </div>
                            <div className="flex justify-between gap-6">
                              <span className="opacity-70">Cumulative ROI:</span>
                              <span className="font-bold text-[#00c284]">{data["Cumulative ROI %"]}%</span>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="Cumulative Profit"
                  radius={[4, 4, 0, 0]}
                >
                  {projectionData.map((entry, index) => {
                    // Accent color mapping for light/dark
                    const barColor = theme === "dark" ? "#307de8" : "#4f46e5";
                    return <Cell key={`cell-${index}`} fill={barColor} />;
                  })}
                </Bar>
                <Bar
                  yAxisId="right"
                  dataKey="Cumulative ROI %"
                  radius={[4, 4, 0, 0]}
                >
                  {projectionData.map((entry, index) => {
                    const barColor = "#00c284";
                    return <Cell key={`cell-roi-${index}`} fill={barColor} fillOpacity={0.85} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[10px] text-gray-500 font-medium leading-relaxed italic">
            * Note: Annual revenues compound at {revenueGrowth}% with expenses inflating at {expenseInflation}% annually. 
            Standard lease parameters are modeled flat. ROI percentages represent cumulative return on initial {formatCurrency(roiCapex)} start-up budget.
          </p>
        </div>
      </div>
    </div>
  );
}
