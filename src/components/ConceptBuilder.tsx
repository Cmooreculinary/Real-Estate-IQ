import React, { useState } from "react";
import { RestaurantConcept, HospitalityGroup } from "../types";
import { HOSPITALITY_GROUPS, DEFAULT_CONCEPT } from "../data";
import { useAccessGate } from "../access/AccessGate";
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
  Building2, 
  TrendingUp, 
  Percent, 
  MapPin, 
  Coins, 
  HelpCircle, 
  Info,
  Layers, 
  Sparkles, 
  ArrowUpRight,
  Calculator,
  RefreshCw,
  Zap,
  Globe,
  Flame,
  LayoutGrid
} from "lucide-react";

const CONCEPT_PRESETS: {
  label: string;
  icon: string;
  data: RestaurantConcept;
  roi: {
    revenue: number;
    rent: number;
    labor: number;
    capex: number;
    cogsPct: number;
    otherPct: number;
  };
}[] = [
  {
    label: "Quick-Serve",
    icon: "bolt",
    data: {
      name: "BCA Express QSR",
      type: "Fast Casual",
      cuisine: "Artisanal Fast Pizza & Salads",
      targetMarket: "Tech Professionals & Busy Commuters",
      location: "Metropolitan Transit Hubs / CBD Arcades",
      size: "24 Seats / Walk-up & Digital Pick-up",
      budget: "$350,000 USD",
      timeline: "4 Months"
    },
    roi: {
      revenue: 65000,
      rent: 5200,
      labor: 19500,
      capex: 350000,
      cogsPct: 28,
      otherPct: 12
    }
  },
  {
    label: "Fine-Dining",
    icon: "restaurant",
    data: {
      name: "The Obsidian Room",
      type: "Fine Dining",
      cuisine: "Contemporary Sensory Gastronomy",
      targetMarket: "Corporate Hosts & High-Net-Worth Connoisseurs",
      location: "Downtown Penthouse / Historic Arts District",
      size: "48 Seats / Exclusive Tasting Lounge",
      budget: "$1,450,000 USD",
      timeline: "12 Months"
    },
    roi: {
      revenue: 280000,
      rent: 19600,
      labor: 100800,
      capex: 1450000,
      cogsPct: 32,
      otherPct: 15
    }
  },
  {
    label: "Ghost Kitchen",
    icon: "delivery_dining",
    data: {
      name: "Apex Culinary Engine v3",
      type: "Ghost Kitchen",
      cuisine: "Multi-brand Street Food & Fast Bowls",
      targetMarket: "On-demand App Delivery Users",
      location: "Industrial Edge Zone / Central Transit Arteries",
      size: "0 Seats / Off-Premise & Delivery Only",
      budget: "$180,000 USD",
      timeline: "3 Months"
    },
    roi: {
      revenue: 48000,
      rent: 3360,
      labor: 12000,
      capex: 180000,
      cogsPct: 30,
      otherPct: 10
    }
  },
  {
    label: "Casual Dining",
    icon: "local_bar",
    data: {
      name: "The Cooper's Hearth",
      type: "Casual Dining",
      cuisine: "Rustic Wood-Fired Mediterranean",
      targetMarket: "Local Neighborhood Families & Social Groups",
      location: "High-density Suburban Lifestyle Centers",
      size: "115 Seats / Tavern & Full Bar Patio",
      budget: "$750,000 USD",
      timeline: "8 Months"
    },
    roi: {
      revenue: 140000,
      rent: 11200,
      labor: 46200,
      capex: 750000,
      cogsPct: 31,
      otherPct: 11
    }
  }
];

export default function ConceptBuilder({ theme = "dark" }: { theme?: "dark" | "light" }) {
  const { requirePaidAccess } = useAccessGate();
  const [concept, setConcept] = useState<RestaurantConcept>(() => {
    const saved = localStorage.getItem("bca_real_estate_iq_active_concept") || localStorage.getItem("captain_culinary_active_concept");
    return saved ? JSON.parse(saved) : DEFAULT_CONCEPT;
  });

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [formData, setFormData] = useState<RestaurantConcept>({ ...concept });
  const [groups, setGroups] = useState<HospitalityGroup[]>(HOSPITALITY_GROUPS);
  const [showToast, setShowToast] = useState<boolean>(false);

  const [newGroupName, setNewGroupName] = useState<string>("");
  const [newGroupDiscipline, setNewGroupDiscipline] = useState<string>("");

  // ROI Profitability Calculator States (Initial values correspond to Casual Dining preset)
  const [roiRevenue, setRoiRevenue] = useState<number>(() => {
    const saved = localStorage.getItem("bca_expansion_iq_roi_revenue");
    return saved ? Number(saved) : 140000;
  });
  const [roiRent, setRoiRent] = useState<number>(() => {
    const saved = localStorage.getItem("bca_expansion_iq_roi_rent");
    return saved ? Number(saved) : 11200;
  });
  const [roiLabor, setRoiLabor] = useState<number>(() => {
    const saved = localStorage.getItem("bca_expansion_iq_roi_labor");
    return saved ? Number(saved) : 46200;
  });
  const [roiCapex, setRoiCapex] = useState<number>(() => {
    const saved = localStorage.getItem("bca_expansion_iq_roi_capex");
    return saved ? Number(saved) : 750000;
  });
  const [roiCogsPct, setRoiCogsPct] = useState<number>(() => {
    const saved = localStorage.getItem("bca_expansion_iq_roi_cogs");
    return saved ? Number(saved) : 31;
  });
  const [roiOtherPct, setRoiOtherPct] = useState<number>(() => {
    const saved = localStorage.getItem("bca_expansion_iq_roi_other");
    return saved ? Number(saved) : 11;
  });

  // Sync ROI states to local storage
  React.useEffect(() => {
    localStorage.setItem("bca_expansion_iq_roi_revenue", roiRevenue.toString());
  }, [roiRevenue]);

  React.useEffect(() => {
    localStorage.setItem("bca_expansion_iq_roi_rent", roiRent.toString());
  }, [roiRent]);

  React.useEffect(() => {
    localStorage.setItem("bca_expansion_iq_roi_labor", roiLabor.toString());
  }, [roiLabor]);

  React.useEffect(() => {
    localStorage.setItem("bca_expansion_iq_roi_capex", roiCapex.toString());
  }, [roiCapex]);

  React.useEffect(() => {
    localStorage.setItem("bca_expansion_iq_roi_cogs", roiCogsPct.toString());
  }, [roiCogsPct]);

  React.useEffect(() => {
    localStorage.setItem("bca_expansion_iq_roi_other", roiOtherPct.toString());
  }, [roiOtherPct]);

  // Real Estate Acquisition Cost & Heatmap states
  const [acquisitionCost, setAcquisitionCost] = useState<number>(() => {
    const saved = localStorage.getItem("bca_expansion_iq_acquisition_cost");
    return saved ? Number(saved) : 450000;
  });

  const [selectedConcepts, setSelectedConcepts] = useState<string[]>([
    "Quick-Serve",
    "Fine-Dining",
    "Ghost Kitchen",
    "Casual Dining",
    "Active Concept"
  ]);

  // Sync acquisition cost to local storage
  React.useEffect(() => {
    localStorage.setItem("bca_expansion_iq_acquisition_cost", acquisitionCost.toString());
  }, [acquisitionCost]);

  const handleInputChange = (field: keyof RestaurantConcept, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleLoadPreset = (preset: typeof CONCEPT_PRESETS[0]) => {
    setConcept(preset.data);
    setFormData(preset.data);
    localStorage.setItem("bca_real_estate_iq_active_concept", JSON.stringify(preset.data));
    
    // Auto-load preset's ROI metrics
    setRoiRevenue(preset.roi.revenue);
    setRoiRent(preset.roi.rent);
    setRoiLabor(preset.roi.labor);
    setRoiCapex(preset.roi.capex);
    setRoiCogsPct(preset.roi.cogsPct);
    setRoiOtherPct(preset.roi.otherPct);

    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleSaveConcept = (e: React.FormEvent) => {
    e.preventDefault();
    setConcept(formData);
    localStorage.setItem("bca_real_estate_iq_active_concept", JSON.stringify(formData));
    
    // Try to update capex based on budget field if parsed as number
    const numericBudget = parseInt(formData.budget.replace(/[^0-9]/g, ""), 10);
    if (!isNaN(numericBudget) && numericBudget > 0) {
      setRoiCapex(numericBudget);
    }

    setIsEditing(false);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleAddNewBenchmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    const newGroup: HospitalityGroup = {
      id: `custom-${Date.now()}`,
      name: newGroupName,
      discipline: newGroupDiscipline || "General custom portfolio.",
      menuRestraint: "Standard seasonal alignment.",
      expansionSequencing: "Dynamic site profiling.",
      costControls: "Centralized vendor auditing.",
      avoided: "Excessive pre-leasing durations.",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBK7irL3jGHDgap6WoLu1YpIBbKrIc9h6WiBxysR_kcU9uQLAI30h5l8OrqypIAvO8OfxyoFFNcL9HVLcFgp0pryVGDpZT72Vp8-D8kxsyJQ3H6uc3tCWBrUB9tn71FXap9wQObyUwFlCSaZG606NqRkwvEfawQ60bzBHzlchY5yLulqDbHR_K01lA6Qwn5kNnyqqWzqINhFV2CKz8Cq_BBvkrOFxD47cAoRHkMnMj--KLn3zncq9suqy2173Q_X3L4GlDGygKuh5Y"
    };

    setGroups((prev) => [newGroup, ...prev]);
    setNewGroupName("");
    setNewGroupDiscipline("");
  };

  const monthlyCogs = roiRevenue * (roiCogsPct / 100);
  const monthlyOther = roiRevenue * (roiOtherPct / 100);
  const totalMonthlyExpenses = roiRent + roiLabor + monthlyCogs + monthlyOther;
  const monthlyNetProfit = roiRevenue - totalMonthlyExpenses;
  const annualNetProfit = monthlyNetProfit * 12;
  const profitMargin = roiRevenue > 0 ? (monthlyNetProfit / roiRevenue) * 100 : 0;
  const simpleRoi = roiCapex > 0 ? (annualNetProfit / roiCapex) * 100 : 0;
  const paybackPeriodMonths = monthlyNetProfit > 0 ? (roiCapex / monthlyNetProfit) : Infinity;

  const rentToRevRatio = roiRevenue > 0 ? (roiRent / roiRevenue) * 100 : 0;
  const laborToRevRatio = roiRevenue > 0 ? (roiLabor / roiRevenue) * 100 : 0;
  const primeCostRatio = roiRevenue > 0 ? ((monthlyCogs + roiLabor) / roiRevenue) * 100 : 0;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const gateConceptInteraction = (event: React.SyntheticEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    const interactive = target.closest("button, input, select, textarea");
    if (!interactive) return;

    event.preventDefault();
    event.stopPropagation();
    if (event.type === "focus") {
      (interactive as HTMLElement).blur();
    }
    requirePaidAccess("Use the Concept Builder and ROI tools");
  };

  return (
    <div
      className="grid grid-cols-12 gap-8"
      id="concept-modelling-workspace"
      onClickCapture={gateConceptInteraction}
      onFocusCapture={gateConceptInteraction}
    >
      {/* Dynamic Saving Toast Notification */}
      {showToast && (
        <div className="fixed top-20 right-4 z-50 bg-[#00c284] text-black text-xs font-bold py-3.5 px-6 rounded-lg shadow-2xl flex items-center gap-2 border border-white/10 animate-fade-in-down">
          <span className="material-symbols-outlined !text-[18px]">gpp_good</span>
          <span>SUCCESS: Model saved successfully to local register!</span>
        </div>
      )}

      {/* Main Reference Panel Column (Col 8) */}
      <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
        <div>
          <span className="text-xs font-black uppercase tracking-widest bg-orange-500/15 text-orange-600 dark:text-orange-400 px-2.5 py-1 rounded border border-orange-500/20 inline-block font-mono">
            OPERATING INSIGHT & BENCHMARKS
          </span>
          <h1 className="text-2xl font-black tracking-tight text-white mt-1">
            Concept Builder Reference Panel
          </h1>
          <p className="text-xs text-[#9da9b8] mt-1">
            Analyze historical discipline patterns from legendary restaurant hospitality associations.
          </p>
        </div>

        {/* List of hospitality references */}
        <div className="flex flex-col gap-6">
          {groups.map((grp) => (
            <div
              key={grp.id}
              className="bg-[#1c2026] rounded-lg overflow-hidden border border-[#292f38] hover:border-[#3c4553] transition-all duration-200"
            >
              {/* Hotlinked image header */}
              <div className="h-44 w-full bg-black relative">
                <img
                  src={grp.imageUrl}
                  alt={grp.name}
                  className="w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1c2026] via-transparent to-transparent"></div>
                <div className="absolute bottom-4 left-6 right-6">
                  <h3 className="text-white text-xl font-bold tracking-tight">
                    {grp.name}
                  </h3>
                </div>
              </div>

              {/* Specific guidelines */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-[#9da9b8] font-bold uppercase text-[9px] tracking-wider mb-0.5">
                    Concept Discipline
                  </p>
                  <p className="text-white leading-relaxed">{grp.discipline}</p>
                </div>
                <div>
                  <p className="text-[#9da9b8] font-bold uppercase text-[9px] tracking-wider mb-0.5">
                    Menu Restraint & Sourcing
                  </p>
                  <p className="text-white leading-relaxed">{grp.menuRestraint}</p>
                </div>
                <div>
                  <p className="text-[#9da9b8] font-bold uppercase text-[9px] tracking-wider mb-0.5">
                    Expansion Sequencing
                  </p>
                  <p className="text-white leading-relaxed">
                    {grp.expansionSequencing}
                  </p>
                </div>
                <div>
                  <p className="text-[#9da9b8] font-bold uppercase text-[9px] tracking-wider mb-0.5">
                    Avoided Pitfalls
                  </p>
                  <p className="text-red-400 font-medium leading-relaxed">
                    {grp.avoided}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Benchmark Creator */}
        <form onSubmit={handleAddNewBenchmark} className="bg-[#1e2329]/50 border border-dashed border-[#292f38] p-5 rounded-lg flex flex-col gap-3 mt-4">
          <p className="text-white text-xs font-bold uppercase tracking-wider">
            Log Custom Competitor Benchmark
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Competitor Name (e.g. Major Brands Ltd)"
              className="bg-[#292f38] text-xs text-white rounded p-2.5 border border-transparent focus:border-[#307de8] focus:outline-none"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
            />
            <input
              type="text"
              placeholder="Core disciplines (e.g. Micro-roasting focus)"
              className="bg-[#292f38] text-xs text-white rounded p-2.5 border border-transparent focus:border-[#307de8] focus:outline-none"
              value={newGroupDiscipline}
              onChange={(e) => setNewGroupDiscipline(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="bg-[#292f38] hover:bg-neutral-800 text-white text-xs font-bold py-2 px-4 rounded w-fit self-end transition-colors"
          >
            Add Custom Reference
          </button>
        </form>

        {/* ROI and Site Profitability Modeler */}
        <div className={`mt-6 rounded-lg border p-6 shadow-xl ${
          theme === "dark" ? "bg-[#1c2026] border-[#292f38]" : "bg-white border-gray-200 shadow-sm"
        }`} id="roi-profitability-modeler">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 mb-6 gap-3 border-inherit">
            <div>
              <span className={`text-[10px] font-black uppercase tracking-widest ${theme === "dark" ? "text-[#307de8]" : "text-[#1e3a8a] font-black"}`}>
                Interactive Capital & Operating Forecast
              </span>
              <h2 className={`text-xl font-black tracking-tight uppercase flex items-center gap-2 mt-0.5 ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}>
                <span className="material-symbols-outlined text-[#307de8]">payments</span>
                ROI & Site Profitability Modeler
              </h2>
              <p className={`text-xs mt-0.5 ${theme === "dark" ? "text-[#9da9b8]" : "text-gray-500"}`}>
                Forecast unit economics, rental limits, staffing costs, and annualized ROI based on <span className="font-bold text-[#307de8]">{concept.name}</span>.
              </p>
            </div>
            
            <button
              type="button"
              onClick={() => {
                // Find matching preset or default back to Casual Dining baseline
                const matchedPreset = CONCEPT_PRESETS.find(p => p.data.name === concept.name) || CONCEPT_PRESETS[3];
                setRoiRevenue(matchedPreset.roi.revenue);
                setRoiRent(matchedPreset.roi.rent);
                setRoiLabor(matchedPreset.roi.labor);
                setRoiCapex(matchedPreset.roi.capex);
                setRoiCogsPct(matchedPreset.roi.cogsPct);
                setRoiOtherPct(matchedPreset.roi.otherPct);
              }}
              className={`text-[10px] font-black uppercase tracking-wider py-1.5 px-3 rounded border flex items-center gap-1.5 cursor-pointer transition-colors ${
                theme === "dark"
                  ? "bg-[#292f38]/60 hover:bg-[#292f38] border-[#3c4553]/40 text-[#abc7ff] hover:text-white"
                  : "bg-gray-100 hover:bg-gray-200 border-gray-200 text-gray-700 font-bold"
              }`}
              title="Reset metrics to initial baselines of active concept type"
            >
              <span className="material-symbols-outlined text-[13px]">restart_alt</span>
              Reset Baseline
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            {/* Input Controls (Left Column of Modeler) */}
            <div className="xl:col-span-7 flex flex-col gap-5 text-xs">
              <h3 className={`font-black uppercase text-[10px] tracking-wider ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
                Operational Cost & Revenue Inputs
              </h3>

              {/* Monthly Revenue */}
              <div className={`flex flex-col gap-1.5 p-3.5 rounded-lg border ${
                theme === "dark" ? "bg-black/15 border-white/[0.03]" : "bg-gray-50/50 border-gray-100"
              }`}>
                <div className="flex justify-between items-center mb-1">
                  <label className={`font-bold ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                    Projected Monthly Gross Revenue
                  </label>
                  <div className="flex items-center gap-1">
                    <span className="text-gray-500 font-mono font-bold">$</span>
                    <input
                      type="number"
                      className={`w-28 p-1.5 rounded text-right font-mono border text-xs focus:border-[#307de8] focus:outline-none ${
                        theme === "dark" ? "bg-[#111418] text-white border-[#292f38]" : "bg-white text-gray-900 border-gray-300 shadow-sm"
                      }`}
                      value={roiRevenue}
                      onChange={(e) => setRoiRevenue(Math.max(0, Number(e.target.value)))}
                    />
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="500000"
                  step="5000"
                  className="w-full accent-[#307de8] h-1.5 rounded-lg bg-gray-700 cursor-pointer"
                  value={roiRevenue}
                  onChange={(e) => setRoiRevenue(Number(e.target.value))}
                />
                <div className="flex justify-between text-[9px] text-gray-500 font-mono mt-1">
                  <span>$0</span>
                  <span>$250K</span>
                  <span>$500K</span>
                </div>
              </div>

              {/* Monthly Rent */}
              <div className={`flex flex-col gap-1.5 p-3.5 rounded-lg border ${
                theme === "dark" ? "bg-black/15 border-white/[0.03]" : "bg-gray-50/50 border-gray-100"
              }`}>
                <div className="flex justify-between items-center mb-1">
                  <label className={`font-bold ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                    Monthly Location Rent
                  </label>
                  <div className="flex items-center gap-1">
                    <span className="text-gray-500 font-mono font-bold">$</span>
                    <input
                      type="number"
                      className={`w-28 p-1.5 rounded text-right font-mono border text-xs focus:border-[#307de8] focus:outline-none ${
                        theme === "dark" ? "bg-[#111418] text-white border-[#292f38]" : "bg-white text-gray-900 border-gray-300 shadow-sm"
                      }`}
                      value={roiRent}
                      onChange={(e) => setRoiRent(Math.max(0, Number(e.target.value)))}
                    />
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50000"
                  step="500"
                  className="w-full accent-[#307de8] h-1.5 rounded-lg bg-gray-700 cursor-pointer"
                  value={roiRent}
                  onChange={(e) => setRoiRent(Number(e.target.value))}
                />
                <div className="flex justify-between text-[9px] text-gray-500 font-mono mt-1">
                  <span>$0</span>
                  <span>$25K</span>
                  <span>$50K</span>
                </div>
              </div>

              {/* Monthly Labor */}
              <div className={`flex flex-col gap-1.5 p-3.5 rounded-lg border ${
                theme === "dark" ? "bg-black/15 border-white/[0.03]" : "bg-gray-50/50 border-gray-100"
              }`}>
                <div className="flex justify-between items-center mb-1">
                  <label className={`font-bold ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                    Monthly Staffing & Labor Costs
                  </label>
                  <div className="flex items-center gap-1">
                    <span className="text-gray-500 font-mono font-bold">$</span>
                    <input
                      type="number"
                      className={`w-28 p-1.5 rounded text-right font-mono border text-xs focus:border-[#307de8] focus:outline-none ${
                        theme === "dark" ? "bg-[#111418] text-white border-[#292f38]" : "bg-white text-gray-900 border-gray-300 shadow-sm"
                      }`}
                      value={roiLabor}
                      onChange={(e) => setRoiLabor(Math.max(0, Number(e.target.value)))}
                    />
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="150000"
                  step="1000"
                  className="w-full accent-[#307de8] h-1.5 rounded-lg bg-gray-700 cursor-pointer"
                  value={roiLabor}
                  onChange={(e) => setRoiLabor(Number(e.target.value))}
                />
                <div className="flex justify-between text-[9px] text-gray-500 font-mono mt-1">
                  <span>$0</span>
                  <span>$75K</span>
                  <span>$150K</span>
                </div>
              </div>

              {/* Buildout Capital Expense */}
              <div className={`flex flex-col gap-1.5 p-3.5 rounded-lg border ${
                theme === "dark" ? "bg-black/15 border-white/[0.03]" : "bg-gray-50/50 border-gray-100"
              }`}>
                <div className="flex justify-between items-center mb-1">
                  <label className={`font-bold ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                    Capital Buildout & Equip (CapEx)
                  </label>
                  <div className="flex items-center gap-1">
                    <span className="text-gray-500 font-mono font-bold">$</span>
                    <input
                      type="number"
                      className={`w-28 p-1.5 rounded text-right font-mono border text-xs focus:border-[#307de8] focus:outline-none ${
                        theme === "dark" ? "bg-[#111418] text-white border-[#292f38]" : "bg-white text-gray-900 border-gray-300 shadow-sm"
                      }`}
                      value={roiCapex}
                      onChange={(e) => setRoiCapex(Math.max(0, Number(e.target.value)))}
                    />
                  </div>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="2000000"
                  step="25000"
                  className="w-full accent-[#307de8] h-1.5 rounded-lg bg-gray-700 cursor-pointer"
                  value={roiCapex}
                  onChange={(e) => setRoiCapex(Number(e.target.value))}
                />
                <div className="flex justify-between text-[9px] text-gray-500 font-mono mt-1">
                  <span>$10K</span>
                  <span>$1M</span>
                  <span>$2M</span>
                </div>
              </div>

              {/* Multi-sliders Grid: COGS % & Other % */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-1">
                {/* COGS % */}
                <div className={`p-3.5 rounded-lg border ${
                  theme === "dark" ? "bg-black/15 border-white/[0.03]" : "bg-gray-50/50 border-gray-100"
                }`}>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className={`font-bold ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                      Food & Beverage COGS
                    </label>
                    <span className="font-mono font-bold text-[#307de8] bg-[#307de8]/10 px-1.5 py-0.5 rounded text-[10px]">{roiCogsPct}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="50"
                    step="1"
                    className="w-full accent-[#307de8] h-1 rounded bg-gray-700 cursor-pointer"
                    value={roiCogsPct}
                    onChange={(e) => setRoiCogsPct(Number(e.target.value))}
                  />
                  <div className="flex justify-between text-[8px] text-gray-500 mt-1 font-mono">
                    <span>10% (Low)</span>
                    <span>50% (High)</span>
                  </div>
                </div>

                {/* Other Expenses % */}
                <div className={`p-3.5 rounded-lg border ${
                  theme === "dark" ? "bg-black/15 border-white/[0.03]" : "bg-gray-50/50 border-gray-100"
                }`}>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className={`font-bold ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                      Other Operational OpEx
                    </label>
                    <span className="font-mono font-bold text-[#307de8] bg-[#307de8]/10 px-1.5 py-0.5 rounded text-[10px]">{roiOtherPct}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    step="1"
                    className="w-full accent-[#307de8] h-1 rounded bg-gray-700 cursor-pointer"
                    value={roiOtherPct}
                    onChange={(e) => setRoiOtherPct(Number(e.target.value))}
                  />
                  <div className="flex justify-between text-[8px] text-gray-500 mt-1 font-mono">
                    <span>5% (Lean)</span>
                    <span>30% (Heavy)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Yield Output Dashboard (Right Column of Modeler) */}
            <div className="xl:col-span-5 flex flex-col gap-4">
              <h3 className={`font-black uppercase text-[10px] tracking-wider ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
                Profitability & ROI Metrics
              </h3>

              {/* Monthly Breakdown Panel */}
              <div className={`p-4 rounded-lg border text-xs flex flex-col gap-2.5 ${
                theme === "dark" ? "bg-[#111418] border-white/5" : "bg-gray-50 border-gray-100 shadow-sm"
              }`}>
                <div className="flex justify-between border-b pb-2 border-dashed border-inherit font-bold">
                  <span className="text-[#9da9b8]">Projected Revenue</span>
                  <span className={`font-mono text-xs ${theme === "dark" ? "text-white" : "text-gray-900"}`}>{formatCurrency(roiRevenue)}</span>
                </div>
                <div className="flex justify-between text-[11px] pl-1">
                  <span className="text-gray-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#e76f51]"></span>
                    Cost of Goods (COGS)
                  </span>
                  <span className="font-mono text-gray-400">-{formatCurrency(monthlyCogs)}</span>
                </div>
                <div className="flex justify-between text-[11px] pl-1">
                  <span className="text-gray-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#f4a261]"></span>
                    Location Rent
                  </span>
                  <span className="font-mono text-gray-400">-{formatCurrency(roiRent)}</span>
                </div>
                <div className="flex justify-between text-[11px] pl-1">
                  <span className="text-gray-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2a9d8f]"></span>
                    Labor & Staffing
                  </span>
                  <span className="font-mono text-gray-400">-{formatCurrency(roiLabor)}</span>
                </div>
                <div className="flex justify-between text-[11px] pl-1">
                  <span className="text-gray-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#abc7ff]"></span>
                    Utilities, SaaS & Marketing ({roiOtherPct}%)
                  </span>
                  <span className="font-mono text-gray-400">-{formatCurrency(monthlyOther)}</span>
                </div>
                <div className="flex justify-between border-t pt-2 mt-1 border-dashed border-inherit">
                  <span className="text-[#9da9b8] font-black uppercase tracking-wider text-[9px]">Total Expenses</span>
                  <span className="font-mono font-bold text-red-400">{formatCurrency(totalMonthlyExpenses)}</span>
                </div>
              </div>

              {/* Key Indicators Grid */}
              <div className="grid grid-cols-2 gap-3">
                {/* Monthly Net profit Cash Flow */}
                <div className={`p-3.5 rounded-lg border flex flex-col gap-0.5 ${
                  theme === "dark" ? "bg-[#111418] border-white/5" : "bg-gray-50 border-gray-100"
                }`}>
                  <span className="text-gray-400 text-[8px] font-black uppercase tracking-widest">
                    Monthly Cashflow
                  </span>
                  <p className={`font-mono text-base font-black leading-tight ${
                    monthlyNetProfit > 0 ? "text-[#00c284]" : "text-red-400"
                  }`}>
                    {formatCurrency(monthlyNetProfit)}
                  </p>
                </div>

                {/* Operating Margin % */}
                <div className={`p-3.5 rounded-lg border flex flex-col gap-0.5 ${
                  theme === "dark" ? "bg-[#111418] border-white/5" : "bg-gray-50 border-gray-100"
                }`}>
                  <span className="text-gray-400 text-[8px] font-black uppercase tracking-widest">
                    Margin Estimate
                  </span>
                  <p className={`font-mono text-base font-black leading-tight ${
                    profitMargin > 15
                      ? "text-[#00c284]"
                      : profitMargin > 5
                        ? "text-yellow-400"
                        : "text-red-400"
                  }`}>
                    {profitMargin.toFixed(1)}%
                  </p>
                </div>

                {/* Annualized ROI % */}
                <div className={`p-3.5 rounded-lg border flex flex-col gap-0.5 ${
                  theme === "dark" ? "bg-[#111418] border-white/5" : "bg-gray-50 border-gray-100"
                }`}>
                  <span className="text-gray-400 text-[8px] font-black uppercase tracking-widest">
                    Annualized ROI
                  </span>
                  <p className={`font-mono text-base font-black leading-tight ${
                    simpleRoi > 20
                      ? "text-[#00c284]"
                      : simpleRoi > 5
                        ? "text-yellow-400"
                        : "text-red-400"
                  }`}>
                    {simpleRoi > 0 ? `${simpleRoi.toFixed(1)}%` : "0.0%"}
                  </p>
                </div>

                {/* Simple Payback Period */}
                <div className={`p-3.5 rounded-lg border flex flex-col gap-0.5 ${
                  theme === "dark" ? "bg-[#111418] border-white/5" : "bg-gray-50 border-gray-100"
                }`}>
                  <span className="text-gray-400 text-[8px] font-black uppercase tracking-widest">
                    Buildout Payback
                  </span>
                  <p className={`font-mono text-base font-black leading-tight ${
                    paybackPeriodMonths !== Infinity && paybackPeriodMonths > 0
                      ? paybackPeriodMonths > 36
                        ? "text-yellow-400"
                        : "text-[#00c284]"
                      : "text-red-400"
                  }`}>
                    {paybackPeriodMonths === Infinity
                      ? "Never"
                      : paybackPeriodMonths >= 12
                        ? `${(paybackPeriodMonths / 12).toFixed(1)} Yrs`
                        : `${Math.round(paybackPeriodMonths)} Mos`}
                  </p>
                </div>
              </div>

              {/* Health Audit / Warning Deck */}
              <div className={`p-3.5 rounded-lg border text-[11px] flex flex-col gap-2 ${
                theme === "dark" ? "bg-[#111418]/60 border-white/5" : "bg-gray-50/50 border-gray-100 shadow-inner"
              }`}>
                <span className={`text-[8px] font-black uppercase tracking-wider ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>
                  Culinary Health Assessment
                </span>
                <div className="flex flex-col gap-2">
                  {/* Rent Burden Assessment */}
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Rent-to-Revenue (Limit 10%)</span>
                    <span className={`font-mono font-bold text-[10px] px-2 py-0.5 rounded ${
                      rentToRevRatio > 10 ? "bg-red-400/10 text-red-400" : "bg-[#00c284]/10 text-[#00c284]"
                    }`}>
                      {rentToRevRatio.toFixed(1)}% {rentToRevRatio > 10 ? "⚠️ Heavy" : "✓ Optimal"}
                    </span>
                  </div>

                  {/* Labor Ratio Assessment */}
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Labor-to-Revenue (Limit 35%)</span>
                    <span className={`font-mono font-bold text-[10px] px-2 py-0.5 rounded ${
                      laborToRevRatio > 35 ? "bg-red-400/10 text-red-400" : "bg-[#00c284]/10 text-[#00c284]"
                    }`}>
                      {laborToRevRatio.toFixed(1)}% {laborToRevRatio > 35 ? "⚠️ Squeezed" : "✓ Healthy"}
                    </span>
                  </div>

                  {/* Prime Cost Assessment */}
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Prime Costs (COGS + Labor, Limit 65%)</span>
                    <span className={`font-mono font-bold text-[10px] px-2 py-0.5 rounded ${
                      primeCostRatio > 65 ? "bg-red-400/10 text-red-400" : "bg-[#00c284]/10 text-[#00c284]"
                    }`}>
                      {primeCostRatio.toFixed(1)}% {primeCostRatio > 65 ? "⚠️ Excessive" : "✓ Safe"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Culinary Acquisition & Market ROI Heatmap Console */}
        {(() => {
          // Dynamic list of concepts to compare
          const activeConceptData = {
            label: "Active Concept",
            icon: "star",
            data: concept,
            roi: {
              revenue: roiRevenue,
              rent: roiRent,
              labor: roiLabor,
              capex: roiCapex,
              cogsPct: roiCogsPct,
              otherPct: roiOtherPct
            }
          };

          const allConcepts = [
            ...CONCEPT_PRESETS,
            activeConceptData
          ];

          const conceptComparisonData = allConcepts.map(c => {
            const revenue = c.roi.revenue;
            const rent = c.roi.rent;
            const labor = c.roi.labor;
            const cogs = revenue * (c.roi.cogsPct / 100);
            const other = revenue * (c.roi.otherPct / 100);
            const monthlyExpenses = rent + labor + cogs + other;
            const monthlyProfit = revenue - monthlyExpenses;
            const annualProfit = monthlyProfit * 12;
            
            // Total Initial Investment = Acquisition Cost (real estate buy/lease premium) + Capex buildout
            const totalInvestment = acquisitionCost + c.roi.capex;
            
            // ROI %
            const roiPct = totalInvestment > 0 ? (annualProfit / totalInvestment) * 100 : 0;
            
            // Payback period (Years)
            const paybackYears = annualProfit > 0 ? totalInvestment / annualProfit : Infinity;

            return {
              label: c.label,
              cuisine: c.data.cuisine,
              type: c.data.type,
              capex: c.roi.capex,
              totalInvestment,
              annualRevenue: revenue * 12,
              annualProfit,
              roiPct,
              paybackYears,
              icon: c.icon
            };
          });

          const filteredComparisonData = conceptComparisonData.filter(item => 
            selectedConcepts.includes(item.label)
          );

          const HEATMAP_MARKETS = [
            { city: "Austin, TX", multiplier: 1.0, baseRentFactor: 1.0, density: 42.8, desc: "High-growth tech hub", key: "Austin" },
            { city: "New York, NY", multiplier: 2.2, baseRentFactor: 2.0, density: 88.5, desc: "Ultra-dense premium grid", key: "NYC" },
            { city: "London, UK", multiplier: 2.0, baseRentFactor: 1.8, density: 74.8, desc: "High barrier luxury zone", key: "London" },
            { city: "Tokyo, JP", multiplier: 2.5, baseRentFactor: 2.1, density: 94.6, desc: "Hyper-vertical volume", key: "Tokyo" },
            { city: "Paris, FR", multiplier: 1.8, baseRentFactor: 1.6, density: 81.2, desc: "Tourist dining corridors", key: "Paris" },
            { city: "Singapore", multiplier: 2.1, baseRentFactor: 1.9, density: 89.1, desc: "Corporate lunch capital", key: "Singapore" },
            { city: "Hoboken, NJ", multiplier: 1.2, baseRentFactor: 1.1, density: 64.2, desc: "High-yield transit gateway", key: "Hoboken" }
          ];

          const marketHeatmapData = HEATMAP_MARKETS.map(m => {
            // City-scaled real estate cost
            const cityAcquisitionCost = Math.round(acquisitionCost * m.multiplier);
            
            // Scale rent based on the city's rent factor
            const scaledRent = Math.round(roiRent * m.baseRentFactor);
            
            // Calculate Monthly Net Profit using the scaled rent
            const monthlyExpenses = scaledRent + roiLabor + (roiRevenue * (roiCogsPct / 100)) + (roiRevenue * (roiOtherPct / 100));
            const monthlyProfit = roiRevenue - monthlyExpenses;
            const annualProfit = monthlyProfit * 12;
            
            const totalInvestment = cityAcquisitionCost + roiCapex;
            const roiPct = totalInvestment > 0 ? (annualProfit / totalInvestment) * 100 : 0;
            const paybackPeriodYears = annualProfit > 0 ? totalInvestment / annualProfit : Infinity;

            // Heat color classification
            let colorClass = "bg-red-500/10 border-red-500/30 text-red-400";
            let textClass = "text-red-400";
            let glowClass = "bg-red-500";
            let scoreLabel = "Unviable";
            
            if (roiPct > 22) {
              colorClass = "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";
              textClass = "text-emerald-400";
              glowClass = "bg-emerald-400";
              scoreLabel = "Optimal Yield";
            } else if (roiPct > 14) {
              colorClass = "bg-teal-500/10 border-teal-500/30 text-teal-400";
              textClass = "text-teal-400";
              glowClass = "bg-teal-400";
              scoreLabel = "Favorable Yield";
            } else if (roiPct > 7) {
              colorClass = "bg-amber-500/10 border-amber-500/30 text-amber-400";
              textClass = "text-amber-400";
              glowClass = "bg-amber-400";
              scoreLabel = "Moderate Yield";
            } else if (roiPct > 0) {
              colorClass = "bg-orange-500/10 border-orange-500/30 text-orange-400";
              textClass = "text-orange-400";
              glowClass = "bg-orange-400";
              scoreLabel = "Marginal Yield";
            }

            return {
              ...m,
              cityAcquisitionCost,
              scaledRent,
              annualProfit,
              roiPct,
              paybackPeriodYears,
              colorClass,
              textClass,
              glowClass,
              scoreLabel
            };
          });

          return (
            <div className={`mt-6 rounded-lg border p-6 shadow-xl ${
              theme === "dark" ? "bg-[#1c2026] border-[#292f38]" : "bg-white border-gray-200 shadow-sm"
            }`} id="acquisition-roi-heatmap-console">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 mb-6 gap-3 border-inherit">
                <div>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${theme === "dark" ? "text-[#00f5d4]" : "text-teal-700 font-black"}`}>
                    Dynamic Site Capitalization & Geography
                  </span>
                  <h2 className={`text-xl font-black tracking-tight uppercase flex items-center gap-2 mt-0.5 ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}>
                    <Flame size={20} className="text-[#00f5d4] animate-pulse" />
                    Culinary Acquisition & Market Heatmap Console
                  </h2>
                  <p className={`text-xs mt-0.5 ${theme === "dark" ? "text-[#9da9b8]" : "text-gray-500"}`}>
                    Model dynamic capital yield and explore property indices across key strategic expansion zones.
                  </p>
                </div>
                
                <button
                  type="button"
                  onClick={() => {
                    setAcquisitionCost(450000);
                    setSelectedConcepts([
                      "Quick-Serve",
                      "Fine-Dining",
                      "Ghost Kitchen",
                      "Casual Dining",
                      "Active Concept"
                    ]);
                  }}
                  className={`text-[10px] font-black uppercase tracking-wider py-1.5 px-3 rounded border flex items-center gap-1.5 cursor-pointer transition-colors ${
                    theme === "dark"
                      ? "bg-[#292f38]/60 hover:bg-[#292f38] border-[#3c4553]/40 text-[#abc7ff] hover:text-white"
                      : "bg-gray-100 hover:bg-gray-200 border-gray-200 text-gray-700 font-bold"
                  }`}
                  title="Reset acquisition parameters to baseline"
                >
                  <RefreshCw size={12} />
                  Reset Console
                </button>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                {/* Left Sub-Column: Acquisition Inputs & Comparison (Col 6) */}
                <div className="xl:col-span-6 flex flex-col gap-5 text-xs">
                  <h3 className={`font-black uppercase text-[10px] tracking-wider flex items-center gap-1.5 ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
                    <Calculator size={13} className="text-[#307de8]" />
                    Acquisition Cost Modeler
                  </h3>

                  {/* Acquisition Cost Slider */}
                  <div className={`flex flex-col gap-1.5 p-4 rounded-lg border ${
                    theme === "dark" ? "bg-black/15 border-white/[0.03]" : "bg-gray-50/50 border-gray-100"
                  }`}>
                    <div className="flex justify-between items-center mb-1">
                      <label className={`font-bold ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                        Real Estate Acquisition / Leasehold Cost
                      </label>
                      <div className="flex items-center gap-1">
                        <span className="text-[#00f5d4] font-mono font-black">$</span>
                        <input
                          type="number"
                          className={`w-32 p-1.5 rounded text-right font-mono border text-xs focus:border-[#307de8] focus:outline-none ${
                            theme === "dark" ? "bg-[#111418] text-[#00f5d4] border-[#292f38] font-bold" : "bg-white text-gray-900 border-gray-300 shadow-sm"
                          }`}
                          value={acquisitionCost}
                          onChange={(e) => setAcquisitionCost(Math.max(0, Number(e.target.value)))}
                        />
                      </div>
                    </div>
                    <input
                      type="range"
                      min="50000"
                      max="5000000"
                      step="50000"
                      className="w-full accent-[#00f5d4] h-1.5 rounded-lg bg-gray-700 cursor-pointer"
                      value={acquisitionCost}
                      onChange={(e) => setAcquisitionCost(Number(e.target.value))}
                    />
                    <div className="flex justify-between text-[9px] text-gray-500 font-mono mt-1">
                      <span>$50K</span>
                      <span>$2.5M</span>
                      <span>$5M (Saturated Premium)</span>
                    </div>
                  </div>

                  {/* Concept Presets Checklist */}
                  <div className={`p-3.5 rounded-lg border flex flex-col gap-2 ${
                    theme === "dark" ? "bg-black/15 border-white/[0.03]" : "bg-gray-50/50 border-gray-100"
                  }`}>
                    <span className={`font-bold text-[10px] uppercase tracking-wide ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
                      Compare Concepts Side-by-Side
                    </span>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {allConcepts.map(c => {
                        const isChecked = selectedConcepts.includes(c.label);
                        return (
                          <button
                            key={c.label}
                            type="button"
                            onClick={() => {
                              if (isChecked) {
                                if (selectedConcepts.length > 1) {
                                  setSelectedConcepts(selectedConcepts.filter(x => x !== c.label));
                                }
                              } else {
                                setSelectedConcepts([...selectedConcepts, c.label]);
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-md text-[10px] font-bold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                              isChecked
                                ? "bg-[#307de8]/15 border-[#307de8] text-white"
                                : theme === "dark"
                                  ? "bg-[#111418] hover:bg-[#1a1f26] border-[#292f38] text-gray-400"
                                  : "bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-600"
                            }`}
                          >
                            <span className={`w-2 h-2 rounded-full ${
                              c.label === "Active Concept" ? "bg-yellow-400" : "bg-[#307de8]"
                            }`}></span>
                            <span>{c.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Recharts Bar Chart */}
                  <div className={`p-4 rounded-lg border ${
                    theme === "dark" ? "bg-[#111418] border-white/5" : "bg-gray-50 border-gray-100 shadow-sm"
                  }`}>
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-gray-500 mb-3 flex items-center gap-1.5">
                      <TrendingUp size={12} className="text-[#10b981]" />
                      Investment vs Annual Net Profit
                    </h4>
                    <div className="w-full h-[240px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={filteredComparisonData}
                          margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={theme === "dark" ? "#292f38" : "#f1f5f9"} />
                          <XAxis 
                            dataKey="label" 
                            stroke={theme === "dark" ? "#9da9b8" : "#64748b"} 
                            fontSize={10}
                            tickLine={false}
                          />
                          <YAxis 
                            stroke={theme === "dark" ? "#9da9b8" : "#64748b"} 
                            fontSize={10}
                            tickLine={false}
                            tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: theme === "dark" ? "#1c2026" : "#ffffff",
                              borderColor: theme === "dark" ? "#292f38" : "#e2e8f0",
                              color: theme === "dark" ? "#ffffff" : "#0f172a",
                              fontSize: "11px",
                              borderRadius: "6px"
                            }}
                            formatter={(value: any, name: any) => {
                              if (name === "Total Investment") return [formatCurrency(value), "Capital Required"];
                              if (name === "Annual Net Profit") return [formatCurrency(value), "Est. Annual Net Profit"];
                              return [value, name];
                            }}
                          />
                          <Legend 
                            wrapperStyle={{ fontSize: "10px", marginTop: "10px" }}
                            iconSize={8}
                          />
                          <Bar dataKey="totalInvestment" name="Total Investment" fill="#307de8" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="annualProfit" name="Annual Net Profit" fill="#10b981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Right Sub-Column: Dynamic Interactive Market Heatmap (Col 6) */}
                <div className="xl:col-span-6 flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <h3 className={`font-black uppercase text-[10px] tracking-wider flex items-center gap-1.5 ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
                      <Globe size={13} className="text-[#00f5d4] animate-spin-slow" />
                      Market ROI Heatmap Grid
                    </h3>
                    <span className="text-[9px] font-mono text-gray-500 bg-black/20 px-2 py-0.5 rounded border border-white/5 uppercase select-none">
                      Click Hub to Import Cost
                    </span>
                  </div>

                  {/* Heatmap Grid Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[440px] overflow-y-auto pr-1">
                    {marketHeatmapData.map((m) => {
                      return (
                        <div
                          key={m.city}
                          onClick={() => {
                            setAcquisitionCost(m.cityAcquisitionCost);
                            // Visual click feedback
                            const el = document.getElementById(`heatmap-card-${m.key}`);
                            if (el) {
                              el.classList.add("scale-95", "border-[#00f5d4]");
                              setTimeout(() => {
                                el.classList.remove("scale-95", "border-[#00f5d4]");
                              }, 250);
                            }
                          }}
                          id={`heatmap-card-${m.key}`}
                          className={`p-3.5 rounded-lg border cursor-pointer transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between gap-3 relative overflow-hidden group ${
                            theme === "dark" 
                              ? "bg-[#111418] hover:bg-[#151921] border-[#292f38] hover:border-[#307de8]/50" 
                              : "bg-white border-gray-100 shadow-sm hover:border-gray-300"
                          }`}
                        >
                          {/* Top section: City & thermal rating */}
                          <div>
                            <div className="flex justify-between items-start mb-1">
                              <span className={`font-black text-xs group-hover:text-[#307de8] transition-colors leading-normal ${theme === "dark" ? "text-white" : "text-gray-800"}`}>
                                {m.city}
                              </span>
                              <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${m.colorClass}`}>
                                {m.scoreLabel}
                              </span>
                            </div>
                            <p className="text-[10px] text-gray-500 font-medium leading-relaxed">
                              {m.desc}
                            </p>
                          </div>

                          {/* Middle section: Index factor, computed cost, and simulated ROI */}
                          <div className="flex flex-col gap-1.5 mt-1 bg-black/15 p-2 rounded-md border border-white/[0.02]">
                            <div className="flex justify-between text-[10px]">
                              <span className="text-gray-400">Acquisition Premium:</span>
                              <span className="font-mono font-bold text-[#abc7ff]">{m.multiplier.toFixed(1)}x Index</span>
                            </div>
                            <div className="flex justify-between text-[10px]">
                              <span className="text-gray-400">Acquisition Cost:</span>
                              <span className="font-mono font-bold text-white">{formatCurrency(m.cityAcquisitionCost)}</span>
                            </div>
                            <div className="flex justify-between text-[10px]">
                              <span className="text-gray-400">Simulated Rent:</span>
                              <span className="font-mono font-bold text-gray-400">{formatCurrency(m.scaledRent)}/mo</span>
                            </div>
                            <div className="flex justify-between text-[10px] border-t pt-1 border-dashed border-white/5 mt-0.5 font-bold">
                              <span className="text-gray-400">Projected Net ROI:</span>
                              <span className={`font-mono font-black text-[11px] ${m.textClass}`}>
                                {m.roiPct > 0 ? `${m.roiPct.toFixed(1)}%` : "0.0%"}
                              </span>
                            </div>
                          </div>

                          {/* Footer hover hint */}
                          <div className="flex items-center justify-between text-[9px] mt-1 text-gray-500 border-t border-white/[0.03] pt-2">
                            <span className="flex items-center gap-1 font-semibold">
                              <span className={`size-1.5 rounded-full ${m.glowClass} animate-pulse shrink-0`}></span>
                              {m.paybackPeriodYears === Infinity ? "Never Pays" : `${m.paybackPeriodYears.toFixed(1)} Yr Payback`}
                            </span>
                            <span className="text-[#307de8] group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5 font-bold uppercase tracking-wider text-[8px]">
                              Load Cost
                              <ArrowUpRight size={10} />
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Micro diagnostic report on the heatmap */}
                  <div className={`p-3.5 rounded-lg border text-[11px] flex flex-col gap-2 ${
                    theme === "dark" ? "bg-[#111418]/60 border-white/5" : "bg-gray-50/50 border-gray-100"
                  }`}>
                    <span className="text-[8px] font-black uppercase tracking-wider text-gray-500">
                      Heatmap Viability Insights
                    </span>
                    <p className="text-gray-400 leading-relaxed text-[11px]">
                      ROI scores are calculated dynamically based on local rent indices and property acquisition multipliers. 
                      Markets with lower overhead (e.g., <span className="font-bold text-[#00f5d4]">Austin, TX</span> or <span className="font-bold text-[#00f5d4]">Hoboken, NJ</span>) display maximum thermal green margins, whereas hyper-dense saturated grids (e.g., <span className="font-bold text-red-400">Tokyo, JP</span>) require exceptional gross sales volumes to balance real estate premiums.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
       <div className="col-span-12 lg:col-span-4 flex flex-col gap-4">
         <div className={`rounded-lg border p-6 shadow-xl sticky top-24 ${
           theme === "dark" ? "bg-[#1c2026] border-[#292f38]" : "bg-white border-gray-200"
         }`}>
           <header className={`border-b pb-4 mb-4 flex justify-between items-center ${
             theme === "dark" ? "border-[#292f38]" : "border-gray-100"
           }`}>
             <div>
               <h2 className={`text-lg font-black tracking-tight uppercase ${
                 theme === "dark" ? "text-white" : "text-gray-900"
               }`}>
                 Active Concept Model
               </h2>
               <p className={`text-xs ${theme === "dark" ? "text-[#9da9b8]" : "text-gray-500"}`}>Configure structural metrics below.</p>
             </div>
             <span className="material-symbols-outlined text-[#307de8] !text-[24px]">model_training</span>
           </header>
 
           {/* Preset Selector Section */}
           <div className={`mb-6 pb-5 border-b ${theme === "dark" ? "border-[#292f38]" : "border-gray-100"}`}>
             <span className={`text-[10px] font-black uppercase tracking-widest mb-2.5 flex items-center gap-1.5 ${
               theme === "dark" ? "text-gray-400" : "text-gray-500"
             }`}>
               <span className="material-symbols-outlined text-[15px] text-[#307de8]">auto_awesome</span>
               Load Concept Template Preset
             </span>
             <div className="grid grid-cols-2 gap-2">
               {CONCEPT_PRESETS.map((preset) => {
                 const isActive = concept.name === preset.data.name;
                 return (
                   <button
                     key={preset.label}
                     type="button"
                     onClick={() => handleLoadPreset(preset)}
                     className={`p-2.5 rounded-lg text-left transition-all border flex flex-col gap-0.5 cursor-pointer ${
                       isActive
                         ? theme === "dark"
                           ? "bg-[#307de8]/15 border-[#307de8] text-white"
                           : "bg-[#307de8]/10 border-[#307de8] text-[#307de8]"
                         : theme === "dark"
                           ? "bg-[#111418] hover:bg-[#1a1f26] border-[#292f38] text-gray-300"
                           : "bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700"
                     }`}
                   >
                     <div className="flex items-center gap-1.5 w-full min-w-0">
                       <span className={`material-symbols-outlined text-[15px] shrink-0 ${
                         isActive ? "text-[#307de8]" : "text-gray-400"
                       }`}>
                         {preset.icon}
                       </span>
                       <span className="font-black text-[11px] truncate leading-none">
                         {preset.label}
                       </span>
                     </div>
                     <span className="text-[9px] text-gray-500 truncate block mt-0.5 pl-5">
                       {preset.data.cuisine}
                     </span>
                   </button>
                 );
               })}
             </div>
           </div>
 
           {isEditing ? (
            /* Editing form state */
            <form onSubmit={handleSaveConcept} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1">
                <label className="text-[#9da9b8] uppercase font-bold text-[9px] tracking-wider">
                  Concept Name
                </label>
                <input
                  type="text"
                  required
                  className="bg-[#292f38] text-white p-2.5 rounded border border-[#3c4553] focus:border-[#307de8] focus:outline-none font-medium"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[#9da9b8] uppercase font-bold text-[9px] tracking-wider">
                  Concept Type
                </label>
                <select
                  className="bg-[#292f38] text-white p-2.5 rounded border border-[#3c4553] focus:border-[#307de8] focus:outline-none"
                  value={formData.type}
                  onChange={(e) => handleInputChange("type", e.target.value)}
                >
                  <option value="Casual Dining">Casual Dining</option>
                  <option value="Upscale Bistro">Upscale Bistro</option>
                  <option value="Fast Casual">Fast Casual</option>
                  <option value="Fine Dining">Fine Dining</option>
                  <option value="Speakeasy Program">Speakeasy Program</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[#9da9b8] uppercase font-bold text-[9px] tracking-wider">
                  Cuisine Style
                </label>
                <input
                  type="text"
                  required
                  className="bg-[#292f38] text-white p-2.5 rounded border border-[#3c4553] focus:outline-none focus:border-[#307de8]"
                  value={formData.cuisine}
                  onChange={(e) => handleInputChange("cuisine", e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[#9da9b8] uppercase font-bold text-[9px] tracking-wider">
                  Target Market Demographics
                </label>
                <input
                  type="text"
                  required
                  className="bg-[#292f38] text-white p-2.5 rounded border border-[#3c4553] focus:outline-none focus:border-[#307de8]"
                  value={formData.targetMarket}
                  onChange={(e) => handleInputChange("targetMarket", e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[#9da9b8] uppercase font-bold text-[9px] tracking-wider">
                  Select Location Sector
                </label>
                <input
                  type="text"
                  required
                  className="bg-[#292f38] text-white p-2.5 rounded border border-[#3c4553] focus:outline-none focus:border-[#307de8]"
                  value={formData.location}
                  onChange={(e) => handleInputChange("location", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[#9da9b8] uppercase font-bold text-[9px] tracking-wider">
                    Total Seats
                  </label>
                  <input
                    type="text"
                    required
                    className="bg-[#292f38] text-white p-2.5 rounded border border-[#3c4553] focus:outline-none"
                    value={formData.size}
                    onChange={(e) => handleInputChange("size", e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[#9da9b8] uppercase font-bold text-[9px] tracking-wider">
                    Allocated Budget
                  </label>
                  <input
                    type="text"
                    required
                    className="bg-[#292f38] text-white p-2.5 rounded border border-[#3c4553] focus:outline-none"
                    value={formData.budget}
                    onChange={(e) => handleInputChange("budget", e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[#9da9b8] uppercase font-bold text-[9px] tracking-wider">
                  Timeline Duration
                </label>
                <input
                  type="text"
                  className="bg-[#292f38] text-white p-2.5 rounded border border-[#3c4553]"
                  value={formData.timeline}
                  onChange={(e) => handleInputChange("timeline", e.target.value)}
                />
              </div>

              <div className="flex gap-2 mt-2 pt-2 border-t border-[#292f38]">
                <button
                  type="button"
                  onClick={() => {
                    setFormData({ ...concept });
                    setIsEditing(false);
                  }}
                  className="flex-1 bg-transparent hover:bg-[#292f38] text-white font-bold py-2.5 rounded border border-[#3c4553] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#00c284] hover:bg-[#00d994] text-black font-black py-2.5 rounded transition-colors"
                >
                  Save Profile
                </button>
              </div>
            </form>
          ) : (
            /* Static parameters display layout */
            <div className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-0.5 bg-[#111418] p-3 rounded">
                <span className="text-[#9da9b8] uppercase font-bold text-[8px] tracking-widest">
                  Concept Name
                </span>
                <p className="text-white text-sm font-bold">{concept.name}</p>
              </div>

              <div className="flex flex-col gap-0.5 bg-[#111418] p-3 rounded">
                <span className="text-[#9da9b8] uppercase font-bold text-[8px] tracking-widest">
                  Concept Type
                </span>
                <p className="text-white text-sm font-bold">{concept.type}</p>
              </div>

              <div className="flex flex-col gap-0.5 bg-[#111418] p-3 rounded">
                <span className="text-[#9da9b8] uppercase font-bold text-[8px] tracking-widest">
                  Cuisine
                </span>
                <p className="text-white text-sm font-bold">{concept.cuisine}</p>
              </div>

              <div className="flex flex-col gap-0.5 bg-[#111418] p-3 rounded">
                <span className="text-[#9da9b8] uppercase font-bold text-[8px] tracking-widest">
                  Target Market
                </span>
                <p className="text-white text-sm font-bold">{concept.targetMarket}</p>
              </div>

              <div className="flex flex-col gap-0.5 bg-[#111418] p-3 rounded">
                <span className="text-[#9da9b8] uppercase font-bold text-[8px] tracking-widest">
                  Location Sector
                </span>
                <p className="text-white text-sm font-bold">{concept.location}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-0.5 bg-[#111418] p-3 rounded">
                  <span className="text-[#9da9b8] uppercase font-bold text-[8px] tracking-widest">
                    Size
                  </span>
                  <p className="text-white text-sm font-bold">{concept.size}</p>
                </div>
                <div className="flex flex-col gap-0.5 bg-[#111418] p-3 rounded">
                  <span className="text-[#9da9b8] uppercase font-bold text-[8px] tracking-widest">
                    Budget
                  </span>
                  <p className="text-white text-sm font-bold text-[#00c284]">
                    {concept.budget}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-0.5 bg-[#111418] p-3 rounded">
                <span className="text-[#9da9b8] uppercase font-bold text-[8px] tracking-widest">
                  Timeline
                </span>
                <p className="text-white text-sm font-bold">{concept.timeline}</p>
              </div>

              <button
                onClick={() => {
                  setFormData({ ...concept });
                  setIsEditing(true);
                }}
                className="w-full bg-[#292f38] hover:bg-[#307de8] text-white font-bold py-3.5 rounded transition-all duration-200 mt-4 uppercase tracking-widest flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined !text-[16px]">edit</span>
                <span>Edit Active Concept</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
