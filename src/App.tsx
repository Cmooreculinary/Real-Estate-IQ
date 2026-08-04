import React, { useState, useEffect } from "react";
import GlobalViewMap from "./components/GlobalViewMap";
import MarketIntelligence from "./components/MarketIntelligence";
import ConceptBuilder from "./components/ConceptBuilder";
import ExpansionTimeline from "./components/ExpansionTimeline";
import WorkstreamDashboard from "./components/WorkstreamDashboard";
import ExportExpertDrawer from "./components/ExportExpertDrawer";
import NetworkStatusPopover from "./components/NetworkStatusPopover";
import { AccessGateProvider, useAccessGate } from "./access/AccessGate";
import OnboardingDialog, {
  readOnboardingProfile,
  shouldOpenOnboarding,
} from "./onboarding/OnboardingDialog";
import { DEFAULT_LOCATIONS, INTEL_MODULES } from "./data";
import { LocationIntel, SubRegionIntel, ExportLogEntry } from "./types";

type ActiveTab =
  | "global-view"
  | "market-intelligence"
  | "concept-builder"
  | "expansion-timeline"
  | "workstreams";

export default function App() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("bca_real_estate_iq_theme");
    return (saved as "dark" | "light") || "dark";
  });

  useEffect(() => {
    localStorage.setItem("bca_real_estate_iq_theme", theme);
  }, [theme]);

  return (
    <AccessGateProvider theme={theme}>
      <ExpansionIQApp theme={theme} setTheme={setTheme} />
    </AccessGateProvider>
  );
}

function ExpansionIQApp({
  theme,
  setTheme,
}: {
  theme: "dark" | "light";
  setTheme: React.Dispatch<React.SetStateAction<"dark" | "light">>;
}) {
  const { requirePaidAccess } = useAccessGate();
  const [activeTab, setActiveTab] = useState<ActiveTab>("global-view");
  const [acquisitionCount, setAcquisitionCount] = useState<number>(() => {
    const saved = localStorage.getItem("bca_real_estate_iq_acquisitions_count") || localStorage.getItem("captain_culinary_acquisitions_count");
    return saved ? parseInt(saved, 10) : 0;
  });
  const [notification, setNotification] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCityName, setSelectedCityName] = useState<string | null>(null);
  const [locations, setLocations] = useState<LocationIntel[]>(() => {
    try {
      const saved = localStorage.getItem("bca_real_estate_iq_custom_locations");
      return saved ? JSON.parse(saved) : DEFAULT_LOCATIONS;
    } catch (e) {
      return DEFAULT_LOCATIONS;
    }
  });
  const [acquiredCityNames, setAcquiredCityNames] = useState<string[]>([]);
  const [showDownloadDropdown, setShowDownloadDropdown] = useState(false);
  const [isExpertDrawerOpen, setIsExpertDrawerOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(() => shouldOpenOnboarding());
  const [onboardingProfile] = useState(() => readOnboardingProfile());

  const logExportInHistory = (format: "JSON" | "CSV", fileName: string) => {
    try {
      const logsKey = "bca_real_estate_iq_acquisitions_log";
      const existingLogsRaw = localStorage.getItem(logsKey) || localStorage.getItem("captain_culinary_acquisitions_log");
      const logs = existingLogsRaw ? JSON.parse(existingLogsRaw) : [];
      
      const acquiredNames = logs
        .map((log: string) => {
          const match = log.match(/Confirmed site acquisition:\s*(.+)$/);
          return match ? match[1].trim() : null;
        })
        .filter(Boolean);

      let conceptName = "Bespoke Culinary Bistro";
      try {
        const savedConcept = localStorage.getItem("bca_real_estate_iq_active_concept") || localStorage.getItem("captain_culinary_active_concept");
        if (savedConcept) {
          conceptName = JSON.parse(savedConcept).name || "Bespoke Culinary Bistro";
        }
      } catch (err) {
        console.error(err);
      }

      const timestamp = new Date().toISOString();
      const newEntry: ExportLogEntry = {
        id: `exp_${Date.now()}`,
        timestamp,
        format,
        fileName,
        stats: {
          totalAcquisitions: acquisitionCount,
          lockedCities: acquiredNames.length > 0 ? acquiredNames : ["Austin", "London"],
          conceptName,
          currentTheme: theme
        }
      };

      const historySaved = localStorage.getItem("bca_expansion_iq_export_history");
      const historyList: ExportLogEntry[] = historySaved ? JSON.parse(historySaved) : [];
      const updatedList = [newEntry, ...historyList];
      
      localStorage.setItem("bca_expansion_iq_export_history", JSON.stringify(updatedList));
    } catch (e) {
      console.error("Failed to log export to history:", e);
    }
  };

  // Reload locations and acquired lists when state/acquisitions updates
  useEffect(() => {
    try {
      const saved = localStorage.getItem("bca_real_estate_iq_custom_locations");
      if (saved) {
        setLocations(JSON.parse(saved));
      } else {
        setLocations(DEFAULT_LOCATIONS);
      }
    } catch (e) {
      setLocations(DEFAULT_LOCATIONS);
    }

    const logsKey = "bca_real_estate_iq_acquisitions_log";
    const existingLogsRaw = localStorage.getItem(logsKey) || localStorage.getItem("captain_culinary_acquisitions_log");
    const logs = existingLogsRaw ? JSON.parse(existingLogsRaw) : [];
    const acquiredNames = logs
      .map((log: string) => {
        const match = log.match(/Confirmed site acquisition:\s*(.+)$/);
        return match ? match[1].trim() : null;
      })
      .filter(Boolean);
    setAcquiredCityNames(acquiredNames);
  }, [acquisitionCount, activeTab]);

  // Live query matching logic
  const query = searchQuery.trim().toLowerCase();
  
  const isQueryAcquired = query === "acquired" || query === "locked" || query === "lease" || query === "yes";
  const isQueryAvailable = query === "available" || query === "target" || query === "no" || query === "free";

  const matchedLocations = query
    ? locations.filter((loc) => {
        const isAcquired = acquiredCityNames.includes(loc.city);
        const matchesStatus = (isQueryAcquired && isAcquired) || (isQueryAvailable && !isAcquired);
        return (
          matchesStatus ||
          loc.city.toLowerCase().includes(query) ||
          loc.continent.toLowerCase().includes(query) ||
          loc.coordinates.toLowerCase().includes(query) ||
          loc.barrierToEntry.toLowerCase().includes(query) ||
          loc.recommendation.toLowerCase().includes(query) ||
          loc.summaryText.toLowerCase().includes(query) ||
          loc.snapshotText.toLowerCase().includes(query)
        );
      })
    : [];

  const matchedSubRegions: { sub: SubRegionIntel; parentCity: string }[] = [];
  if (query) {
    locations.forEach((loc) => {
      loc.subRegions?.forEach((sub) => {
        if (sub.name.toLowerCase().includes(query) || sub.demographicsInfo.toLowerCase().includes(query)) {
          matchedSubRegions.push({ sub, parentCity: loc.city });
        }
      });
    });
  }

  const handleExecuteAcquisition = (locationName: string) => {
    if (!requirePaidAccess(`Lock ${locationName}`)) return;
    const nextCount = acquisitionCount + 1;
    setAcquisitionCount(nextCount);
    localStorage.setItem("bca_real_estate_iq_acquisitions_count", nextCount.toString());

    // Update dynamic log registry
    const logsKey = "bca_real_estate_iq_acquisitions_log";
    const existingLogsRaw = localStorage.getItem(logsKey) || localStorage.getItem("captain_culinary_acquisitions_log");
    const existingLogs = existingLogsRaw ? JSON.parse(existingLogsRaw) : [];
    const timestamp = new Date().toLocaleTimeString();
    existingLogs.unshift(`[${timestamp}] Confirmed site acquisition: ${locationName}`);
    localStorage.setItem(logsKey, JSON.stringify(existingLogs.slice(0, 15)));

    setNotification(`Property locked in database: ${locationName}`);
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  const handleResetAcquisitions = () => {
    if (!requirePaidAccess("Clear saved property locks")) return;
    setAcquisitionCount(0);
    localStorage.removeItem("bca_real_estate_iq_acquisitions_count");
    localStorage.removeItem("bca_real_estate_iq_acquisitions_log");
    localStorage.removeItem("captain_culinary_acquisitions_count");
    localStorage.removeItem("captain_culinary_acquisitions_log");
    setNotification("Acquisition registries flushed safely.");
    setTimeout(() => setNotification(null), 3000);
  };

  const handleExportJSON = () => {
    if (!requirePaidAccess("Export the JSON expansion report")) return;
    try {
      const logsKey = "bca_real_estate_iq_acquisitions_log";
      const existingLogsRaw = localStorage.getItem(logsKey) || localStorage.getItem("captain_culinary_acquisitions_log");
      const logs = existingLogsRaw ? JSON.parse(existingLogsRaw) : [];

      const locationsStatus = locations.map((loc) => ({
        city: loc.city,
        continent: loc.continent,
        coordinates: loc.coordinates,
        yieldProjection: loc.yieldProjection,
        barrierToEntry: loc.barrierToEntry,
        recommendation: loc.recommendation,
        isLocked: acquiredCityNames.includes(loc.city),
      }));

      const marketIntelSummary = INTEL_MODULES.map((mod) => ({
        module: mod.title,
        detailedTitle: mod.detailedTitle,
        highlight: mod.highlightText,
        metrics: mod.metrics.map(m => `${m.label}: ${m.value}`),
        breakdown: mod.breakdown
      }));

      const reportData = {
        reportTitle: "Expansion IQ - Market Intelligence & Acquisition Report",
        exportedAt: new Date().toISOString(),
        stats: {
          totalAcquisitionsCount: acquisitionCount,
          activeTheme: theme,
        },
        locationsDirectory: locationsStatus,
        acquisitionLogs: logs,
        marketIntelligenceSummary: marketIntelSummary
      };

      const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const fileName = `Expansion_IQ_Report_${new Date().toISOString().slice(0, 10)}.json`;
      link.setAttribute("href", url);
      link.setAttribute("download", fileName);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setShowDownloadDropdown(false);

      logExportInHistory("JSON", fileName);

      setNotification("JSON Report downloaded successfully");
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      console.error("Export JSON failed:", err);
      setNotification("Failed to generate JSON report");
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const handleExportCSV = () => {
    if (!requirePaidAccess("Export the CSV expansion report")) return;
    try {
      const logsKey = "bca_real_estate_iq_acquisitions_log";
      const existingLogsRaw = localStorage.getItem(logsKey) || localStorage.getItem("captain_culinary_acquisitions_log");
      const logs = existingLogsRaw ? JSON.parse(existingLogsRaw) : [];

      let csvContent = "";

      // 1. Metadata Section
      csvContent += "SECTION,FIELD,VALUE\n";
      csvContent += `Metadata,Report Title,Expansion IQ - Market Intelligence & Acquisition Report\n`;
      csvContent += `Metadata,Exported At,${new Date().toISOString()}\n`;
      csvContent += `Metadata,Total Property Locks,${acquisitionCount}\n\n`;

      // 2. Property Locations Directory Section
      csvContent += "SECTION,CITY,CONTINENT,COORDINATES,YIELD_PROJECTION,BARRIER_TO_ENTRY,STATUS\n";
      locations.forEach((loc) => {
        const status = acquiredCityNames.includes(loc.city) ? "Locked" : "Available";
        csvContent += `Property Directory,"${loc.city.replace(/"/g, '""')}","${loc.continent.replace(/"/g, '""')}","${loc.coordinates.replace(/"/g, '""')}","${loc.yieldProjection.replace(/"/g, '""')}","${loc.barrierToEntry.replace(/"/g, '""')}",${status}\n`;
      });
      csvContent += "\n";

      // 3. Acquisition Logs Section
      csvContent += "SECTION,ACQUISITION_LOG_ENTRY\n";
      if (logs.length === 0) {
        csvContent += "Acquisition Logs,No locks or leases have been executed in this session.\n";
      } else {
        logs.forEach((log: string) => {
          csvContent += `Acquisition Logs,"${log.replace(/"/g, '""')}"\n`;
        });
      }
      csvContent += "\n";

      // 4. Market Intelligence Summary Section
      csvContent += "SECTION,INTEL_MODULE,DETAILED_TITLE,HIGHLIGHT,METRICS,BREAKDOWN\n";
      INTEL_MODULES.forEach((mod) => {
        const metricsStr = mod.metrics.map(m => `${m.label}: ${m.value}`).join(" | ");
        const breakdownStr = mod.breakdown.join(" | ");
        csvContent += `Market Intelligence,"${mod.title.replace(/"/g, '""')}","${mod.detailedTitle.replace(/"/g, '""')}","${mod.highlightText.replace(/"/g, '""')}","${metricsStr.replace(/"/g, '""')}","${breakdownStr.replace(/"/g, '""')}"\n`;
      });

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const fileName = `Expansion_IQ_Report_${new Date().toISOString().slice(0, 10)}.csv`;
      link.setAttribute("href", url);
      link.setAttribute("download", fileName);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setShowDownloadDropdown(false);

      logExportInHistory("CSV", fileName);

      setNotification("CSV Report downloaded successfully");
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      console.error("Export CSV failed:", err);
      setNotification("Failed to generate CSV report");
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const getActiveConceptName = (): string => {
    try {
      const saved = localStorage.getItem("bca_real_estate_iq_active_concept") || localStorage.getItem("captain_culinary_active_concept");
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.name || "Bespoke Culinary Bistro";
      }
    } catch (e) {
      console.error(e);
    }
    return "Bespoke Culinary Bistro";
  };

  const menuItems = [
    { id: "global-view" as ActiveTab, icon: "public", label: "Global View" },
    { id: "market-intelligence" as ActiveTab, icon: "hub", label: "Market Intelligence" },
    { id: "concept-builder" as ActiveTab, icon: "menu_book", label: "Concept Builder" },
    { id: "expansion-timeline" as ActiveTab, icon: "timeline", label: "Expansion Timeline" },
    { id: "workstreams" as ActiveTab, icon: "rule_folder", label: "Workstreams" }
  ];

  return (
    <div className={`min-h-screen flex flex-col font-sans antialiased transition-colors duration-300 ${
      theme === "dark"
        ? "bg-[#111418] text-white selection:bg-[#307de8] selection:text-white"
        : "bg-[#f5f7fa] text-[#1c2026] selection:bg-[#307de8] selection:text-white"
    } pb-12`}>
      
      {/* Dynamic Global Action Notification Toast */}
      {notification && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#307de8] text-white text-xs font-bold py-3 px-6 rounded-lg shadow-2xl flex items-center gap-2 border border-[#abc7ff]/30 animate-pulse">
          <span className="material-symbols-outlined !text-[18px]">cloud_done</span>
          <span>{notification}</span>
        </div>
      )}

      {/* Primary obsidian corporate header */}
      <nav className={`sticky top-0 z-40 transition-colors duration-300 border-b ${
        theme === "dark" 
          ? "bg-[#1c2026] border-[#292f38]" 
          : "bg-white border-[#e2e8f0] shadow-sm"
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            
            {/* Logo and product label */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="relative group select-none">
                {/* Floating Glow Shadow Layer */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-lg blur-sm opacity-18 group-hover:opacity-35 transition-all duration-300"></div>
                {/* Main Suspended Glass Body */}
                <div className="relative size-10 bg-black/90 backdrop-blur-md border border-orange-500/45 rounded-xl flex items-center justify-center font-black text-[11px] text-orange-500 tracking-wide shadow-lg shadow-black/50 hover:-translate-y-1 active:translate-y-0 transition-all duration-300">
                  <span className="bg-gradient-to-br from-orange-400 via-orange-500 to-amber-500 bg-clip-text text-transparent font-black tracking-wide drop-shadow-[0_1.5px_3px_rgba(249,115,22,0.22)]">
                    BCAz
                  </span>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 leading-none">
                  <span className={`text-sm font-black uppercase tracking-wider ${theme === "dark" ? "text-white" : "text-[#1c2026]"}`}>Expansion IQ</span>
                  <span className="border border-[#EC5B13]/45 bg-[#EC5B13]/10 px-1.5 py-0.5 font-mono text-[8px] font-black uppercase leading-none text-[#EC5B13]">
                    Guest preview
                  </span>
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest block mt-1 text-orange-500">
                  Enterprise Expansion Suite
                </span>
              </div>
            </div>

            {/* Global Search Input (Desktop) */}
            <div className="relative hidden md:block max-w-xs xl:max-w-sm w-full">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-2 text-[18px] text-emerald-500 select-none font-bold">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search properties, trends, status..."
                  className={`w-full text-xs pl-9 pr-8 py-2 rounded-lg border focus:outline-none transition-all duration-200 ${
                    theme === "dark"
                      ? "bg-[#111418] border-[#292f38] text-white placeholder-gray-500 focus:border-[#307de8] focus:ring-1 focus:ring-[#307de8]"
                      : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-[#307de8] focus:ring-1 focus:ring-[#307de8] shadow-inner"
                  }`}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-2.5 text-gray-400 hover:text-red-400 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px] leading-none">close</span>
                  </button>
                )}
              </div>

              {/* Floating Dropdown Results */}
              {searchQuery.trim().length > 0 && (
                <div className={`absolute top-full left-0 right-0 mt-2 z-50 rounded-xl shadow-2xl border backdrop-blur-md overflow-hidden max-h-[420px] overflow-y-auto flex flex-col transition-all ${
                  theme === "dark"
                    ? "bg-[#1c2026]/95 border-[#292f38] text-white"
                    : "bg-white/95 border-gray-200 text-gray-900"
                }`}>
                  {/* Results Header */}
                  <div className={`px-4 py-2.5 text-[10px] font-black uppercase tracking-widest border-b flex justify-between items-center ${
                    theme === "dark" ? "bg-white/[0.02] border-white/5 text-gray-400" : "bg-gray-50 border-gray-100 text-gray-500"
                  }`}>
                    <span>Global Directory Query results</span>
                    <span className="font-mono">{matchedLocations.length + matchedSubRegions.length} matches</span>
                  </div>

                  {/* Results Content */}
                  <div className="p-2 flex flex-col gap-1.5">
                    {matchedLocations.length === 0 && matchedSubRegions.length === 0 && (
                      <div className="py-8 px-4 text-center">
                        <span className="material-symbols-outlined text-[24px] text-gray-500 mb-1 block">search_off</span>
                        <p className="text-xs font-bold opacity-75">No matching real estate directories found</p>
                        <p className="text-[10px] text-gray-500 mt-0.5">Try searching for 'Austin', 'Europe', 'High Priority', or 'Acquired'</p>
                      </div>
                    )}

                    {/* Matched Locations / Properties */}
                    {matchedLocations.length > 0 && (
                      <div>
                        <div className="px-2 py-1 text-[9px] font-black uppercase tracking-wider text-[#307de8] opacity-80">
                          Properties & Sites
                        </div>
                        <div className="flex flex-col gap-1 mt-1">
                          {matchedLocations.map((loc) => {
                            const isAcquired = acquiredCityNames.includes(loc.city);
                            return (
                              <button
                                key={loc.city}
                                onClick={() => {
                                  setActiveTab("global-view");
                                  setSelectedCityName(loc.city);
                                  setSearchQuery("");
                                  setNotification(`Navigated map to ${loc.city}`);
                                  setTimeout(() => setNotification(null), 3000);
                                }}
                                className={`w-full text-left p-2 rounded-lg transition-all flex items-start gap-2.5 group cursor-pointer ${
                                  theme === "dark"
                                    ? "hover:bg-white/[0.04]"
                                    : "hover:bg-gray-50"
                                }`}
                              >
                                <span className={`material-symbols-outlined shrink-0 mt-0.5 text-[18px] ${
                                  isAcquired ? "text-[#00c284]" : "text-[#307de8]"
                                }`}>
                                  {isAcquired ? "lock" : "map_pin"}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2">
                                    <h4 className="text-xs font-black truncate group-hover:text-[#307de8] transition-colors leading-snug">
                                      {loc.city}
                                    </h4>
                                    <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded shrink-0 ${
                                      isAcquired
                                        ? "bg-[#00c284]/15 text-[#00c284] border border-[#00c284]/25"
                                        : "bg-[#307de8]/15 text-[#307de8] border border-[#307de8]/25"
                                    }`}>
                                      {isAcquired ? "Locked" : "Available"}
                                    </span>
                                  </div>
                                  <p className="text-[10px] opacity-60 truncate mt-0.5">
                                    {loc.continent} • {loc.yieldProjection} • {loc.barrierToEntry}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Matched Subregions */}
                    {matchedSubRegions.length > 0 && (
                      <div className="mt-2">
                        <div className="px-2 py-1 text-[9px] font-black uppercase tracking-wider text-[#ffd23f] opacity-80">
                          Acquisition & Development Nodes
                        </div>
                        <div className="flex flex-col gap-1 mt-1">
                          {matchedSubRegions.map(({ sub, parentCity }) => (
                            <button
                              key={sub.id}
                              onClick={() => {
                                  setActiveTab("global-view");
                                  setSelectedCityName(parentCity);
                                  setSearchQuery("");
                                  setNotification(`Targeted subregion: ${sub.name}`);
                                  setTimeout(() => setNotification(null), 3000);
                              }}
                              className={`w-full text-left p-2 rounded-lg transition-all flex items-start gap-2.5 group cursor-pointer ${
                                theme === "dark"
                                  ? "hover:bg-white/[0.04]"
                                  : "hover:bg-gray-50"
                              }`}
                            >
                              <span className="material-symbols-outlined shrink-0 mt-0.5 text-[18px] text-[#ffd23f]">
                                layers
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <h4 className="text-xs font-black truncate group-hover:text-[#ffd23f] transition-colors leading-snug">
                                    {sub.name}
                                  </h4>
                                  <span className="text-[8px] font-bold text-gray-500 font-mono">
                                    Rating: {sub.opportunityRating}
                                  </span>
                                </div>
                                <p className="text-[10px] opacity-60 truncate mt-0.5">
                                  Site: {parentCity} • Horizon: {sub.saturationMonths}m • {sub.demographicsInfo}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Desktop Navigation Tabs */}
            <div className="hidden lg:flex items-center gap-1 shrink-0">
              {menuItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded text-xs font-bold transition-all ${
                      isActive
                        ? theme === "dark" 
                          ? "bg-[#292f38] text-white" 
                          : "bg-[#e2e8f0] text-black"
                        : theme === "dark"
                          ? "text-[#9da9b8] hover:text-white hover:bg-white/[0.02]"
                          : "text-[#5e6e82] hover:text-[#1c2026] hover:bg-black/[0.02]"
                    }`}
                  >
                    <span className="material-symbols-outlined !text-[18px] text-yellow-400 font-bold">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Top-Right Active Stats metrics */}
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setIsOnboardingOpen(true)}
                className={`hidden p-2 text-[10px] font-black uppercase sm:inline-flex items-center gap-1.5 border transition-colors focus:outline-none focus:ring-2 focus:ring-[#EC5B13] ${
                  theme === "dark"
                    ? "border-[#EC5B13]/35 bg-[#EC5B13]/8 text-[#EC5B13] hover:border-[#EC5B13]"
                    : "border-[#EC5B13]/45 bg-[#EC5B13]/5 text-[#b8410a] hover:border-[#EC5B13]"
                }`}
              >
                <span className="material-symbols-outlined !text-[16px]" aria-hidden="true">tune</span>
                Customize
              </button>
              {/* Download Report Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowDownloadDropdown(!showDownloadDropdown)}
                  className={`p-2 rounded-lg border flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider transition-all duration-200 select-none cursor-pointer ${
                    theme === "dark"
                      ? "bg-[#292f38] border-[#3c4553]/40 text-[#abc7ff] hover:text-white hover:bg-[#3c4553]/60"
                      : "bg-gray-100 border-[#e2e8f0] text-[#1c2026] hover:text-black hover:bg-gray-200 shadow-sm"
                  }`}
                  title="Download Current Platform Reports"
                >
                  <span className="material-symbols-outlined !text-[16px] leading-none text-emerald-500 font-bold">
                    download
                  </span>
                  <span className="hidden sm:inline">Download Report</span>
                  <span className="material-symbols-outlined !text-[12px] leading-none opacity-60">
                    arrow_drop_down
                  </span>
                </button>

                {showDownloadDropdown && (
                  <>
                    {/* Invisible backdrop layer to click out */}
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setShowDownloadDropdown(false)} 
                    />
                    
                    {/* The menu dropdown */}
                    <div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-xl border z-50 p-1 flex flex-col gap-1 transition-all animate-fade-in ${
                      theme === "dark"
                        ? "bg-[#1c2026] border-[#292f38] text-white"
                        : "bg-white border-gray-200 text-gray-900"
                    }`}>
                      <div className="px-2.5 py-1.5 text-[8px] font-black uppercase tracking-wider text-[#307de8] opacity-75">
                        Select Export Format
                      </div>
                      
                      <button
                        onClick={handleExportJSON}
                        className={`w-full text-left px-2.5 py-2 rounded text-xs font-bold flex items-center gap-2 cursor-pointer ${
                          theme === "dark" 
                            ? "hover:bg-white/[0.04] text-white" 
                            : "hover:bg-gray-50 text-gray-800"
                        }`}
                      >
                        <span className="material-symbols-outlined !text-[16px] text-[#307de8]">data_object</span>
                        <span>Export as JSON</span>
                      </button>

                      <button
                        onClick={handleExportCSV}
                        className={`w-full text-left px-2.5 py-2 rounded text-xs font-bold flex items-center gap-2 cursor-pointer ${
                          theme === "dark" 
                            ? "hover:bg-white/[0.04] text-white" 
                            : "hover:bg-gray-50 text-gray-800"
                        }`}
                      >
                        <span className="material-symbols-outlined !text-[16px] text-[#00c284]">csv</span>
                        <span>Export as CSV</span>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Smart Expert Trigger Button */}
              <button
                type="button"
                onClick={() => setIsExpertDrawerOpen(true)}
                className={`p-2 rounded-lg border flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider transition-all duration-200 select-none cursor-pointer ${
                  theme === "dark"
                    ? "bg-[#307de8]/10 border-[#307de8]/30 text-[#abc7ff] hover:text-white hover:bg-[#307de8]/25"
                    : "bg-[#307de8]/5 border-[#307de8]/20 text-[#1e3a8a] hover:bg-[#307de8]/15 shadow-xs"
                }`}
                title="Open Smart Export-Expert Audits"
              >
                <span className="material-symbols-outlined !text-[16px] leading-none text-emerald-500 animate-pulse font-bold">
                  psychology
                </span>
                <span>Expert Audits</span>
              </button>

              {/* Theme Toggle Button */}
              <button
                type="button"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className={`p-2 rounded-lg border flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider transition-all duration-200 select-none cursor-pointer ${
                  theme === "dark"
                    ? "bg-[#292f38] border-[#3c4553]/40 text-[#abc7ff] hover:text-white hover:bg-[#3c4553]/60"
                    : "bg-gray-100 border-[#e2e8f0] text-[#1c2026] hover:text-black hover:bg-gray-200 shadow-sm"
                }`}
                title={theme === "dark" ? "Activate Professional Light Mode" : "Activate Obsidian Dark Mode"}
              >
                <span className="material-symbols-outlined !text-[16px] leading-none text-emerald-500 font-bold">
                  {theme === "dark" ? "light_mode" : "dark_mode"}
                </span>
                <span className="hidden sm:inline">
                  {theme === "dark" ? "Daylight Reading" : "Obsidian Dark"}
                </span>
              </button>

              <div className="hidden sm:flex flex-col items-end text-right">
                <span className={`text-[9px] font-bold uppercase tracking-wider ${theme === "dark" ? "text-[#9da9b8]" : "text-[#5e6e82]"}`}>
                  Registered Leases
                </span>
                <span className={`text-xs font-black font-mono ${theme === "dark" ? "text-white" : "text-black"}`}>
                  {acquisitionCount} Property Locks
                </span>
              </div>

              {acquisitionCount > 0 && (
                <button
                  onClick={handleResetAcquisitions}
                  className="p-1 px-2 text-[8px] hover:bg-red-500/10 hover:text-red-400 text-gray-500 rounded border border-transparent hover:border-red-500/20 uppercase font-mono tracking-widest transition-colors select-none"
                  title="Flushes local property simulation memory"
                >
                  Clear locks
                </button>
              )}

              {/* Status Indicator Popover & Interactive Timelines */}
              <NetworkStatusPopover theme={theme} />
            </div>

          </div>
        </div>
      </nav>

      {/* Subnavigation helper bar for mobile layout */}
      <div className={`lg:hidden border-b px-4 py-2.5 flex gap-2 overflow-x-auto scrollbar-none sticky top-16 z-35 ${
        theme === "dark" ? "bg-[#1c2026]/90 border-[#292f38]" : "bg-white/95 border-[#e2e8f0] shadow-sm"
      }`}>
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[10px] font-black uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors ${
                isActive 
                  ? "bg-[#307de8] text-white" 
                  : theme === "dark"
                    ? "bg-[#292f38] text-[#9da9b8]"
                    : "bg-gray-100 text-gray-600 border border-gray-200"
              }`}
            >
              <span className="material-symbols-outlined !text-[14px] text-yellow-400 font-bold">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Container Wrapper */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-grow py-8 w-full">
        {onboardingProfile && (
          <section className={`mb-6 grid gap-3 border-l-2 border-[#EC5B13] px-4 py-3 sm:grid-cols-[1fr_auto] sm:items-center ${
            theme === "dark" ? "bg-[#141414]" : "bg-white"
          }`}>
            <div>
              <p className="font-mono text-[9px] font-black uppercase text-[#EC5B13]">
                Customized workspace
              </p>
              <p className="text-pretty text-sm font-bold">
                {onboardingProfile.organizationName} · {onboardingProfile.conceptName} · {onboardingProfile.primaryMarket}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOnboardingOpen(true)}
              className="border border-current/20 px-3 py-2 text-xs font-black uppercase hover:border-[#EC5B13] hover:text-[#EC5B13] focus:outline-none focus:ring-2 focus:ring-[#EC5B13]"
            >
              Edit setup
            </button>
          </section>
        )}
        {/* Mobile Search Box */}
        <div className="block md:hidden mb-6 relative">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-3 text-[18px] text-gray-400 select-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search properties, trends, status..."
              className={`w-full text-xs pl-9 pr-8 py-3 rounded-lg border focus:outline-none transition-all duration-200 ${
                theme === "dark"
                  ? "bg-[#1c2026] border-[#292f38] text-white placeholder-gray-500 focus:border-[#307de8] focus:ring-1 focus:ring-[#307de8]"
                  : "bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-[#307de8] focus:ring-1 focus:ring-[#307de8] shadow-sm"
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-3 text-gray-400 hover:text-red-400 transition-colors"
              >
                <span className="material-symbols-outlined text-[16px] leading-none">close</span>
              </button>
            )}
          </div>

          {/* Floating Results Box (Mobile View) */}
          {searchQuery.trim().length > 0 && (
            <div className={`mt-2 z-30 rounded-xl shadow-xl border overflow-hidden max-h-[300px] overflow-y-auto flex flex-col ${
              theme === "dark"
                ? "bg-[#1c2026] border-[#292f38] text-white"
                : "bg-white border-gray-200 text-gray-900"
            }`}>
              <div className={`px-3 py-2 text-[9px] font-black uppercase tracking-widest border-b flex justify-between items-center ${
                theme === "dark" ? "bg-white/[0.02] border-white/5 text-gray-400" : "bg-gray-50 border-gray-100 text-gray-500"
              }`}>
                <span>Matches ({matchedLocations.length + matchedSubRegions.length})</span>
              </div>
              <div className="p-1 flex flex-col gap-1">
                {matchedLocations.length === 0 && matchedSubRegions.length === 0 && (
                  <div className="py-4 px-2 text-center text-xs opacity-60">
                    No matching real estate directories found.
                  </div>
                )}
                {matchedLocations.map((loc) => {
                  const isAcquired = acquiredCityNames.includes(loc.city);
                  return (
                    <button
                      key={loc.city}
                      onClick={() => {
                        setActiveTab("global-view");
                        setSelectedCityName(loc.city);
                        setSearchQuery("");
                        setNotification(`Navigated map to ${loc.city}`);
                        setTimeout(() => setNotification(null), 3000);
                      }}
                      className={`w-full text-left p-2 rounded-lg text-xs flex items-center justify-between gap-2 ${
                        theme === "dark" ? "hover:bg-white/[0.04]" : "hover:bg-gray-50"
                      }`}
                    >
                      <span className="truncate font-bold text-xs">{loc.city}</span>
                      <span className={`text-[8px] font-black uppercase px-1 py-0.5 rounded shrink-0 ${
                        isAcquired ? "bg-[#00c284]/15 text-[#00c284]" : "bg-[#307de8]/15 text-[#307de8]"
                      }`}>
                        {isAcquired ? "Locked" : "Available"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Render Active View Dynamically */}
        {activeTab === "global-view" && (
          <GlobalViewMap 
            onExecuteAcquisition={handleExecuteAcquisition} 
            theme={theme} 
            selectedCityName={selectedCityName}
            onSelectCity={setSelectedCityName}
          />
        )}
        {activeTab === "market-intelligence" && <MarketIntelligence theme={theme} />}
        {activeTab === "concept-builder" && <ConceptBuilder theme={theme} />}
        {activeTab === "expansion-timeline" && <ExpansionTimeline theme={theme} />}
        {activeTab === "workstreams" && <WorkstreamDashboard theme={theme} />}
      </main>

      <ExportExpertDrawer
        isOpen={isExpertDrawerOpen}
        onClose={() => setIsExpertDrawerOpen(false)}
        theme={theme}
        activeConceptName={getActiveConceptName()}
      />
      <OnboardingDialog
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        theme={theme}
      />
    </div>
  );
}
