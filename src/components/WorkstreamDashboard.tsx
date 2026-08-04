import React, { useState } from "react";
import { WorkstreamItem, LocationIntel } from "../types";
import { DEFAULT_WORKSTREAMS, DEFAULT_LOCATIONS } from "../data";
import { useAccessGate } from "../access/AccessGate";
import { 
  Truck, Plane, Compass, Activity, Sparkles, 
  FileText, Package, Clock, ShieldAlert, ChevronRight, 
  MapPin, RefreshCw, Send, CheckCircle2, Sliders
} from "lucide-react";

export default function WorkstreamDashboard({ theme = "dark" }: { theme?: "dark" | "light" }) {
  const { requirePaidAccess } = useAccessGate();
  const [workstreams, setWorkstreams] = useState<WorkstreamItem[]>(() => {
    const saved = localStorage.getItem("bca_real_estate_iq_workstreams") || localStorage.getItem("captain_culinary_workstreams");
    return saved ? JSON.parse(saved) : DEFAULT_WORKSTREAMS;
  });

  const [expandedId, setExpandedId] = useState<string | null>("rd-menu-push");
  const [showDossierModal, setShowDossierModal] = useState<boolean>(false);
  const [dossierCopied, setDossierCopied] = useState<boolean>(false);

  const toggleChecklistItem = (wsId: string, itemIdx: number) => {
    if (!requirePaidAccess("Update a workstream checklist")) return;
    const updated = workstreams.map((ws) => {
      if (ws.id === wsId) {
        // Toggle the subtask (we can store checked indices or simulate calculation)
        // Let's implement real interactive subtask logic:
        const storageKey = `ws_${wsId}_completed_indices`;
        const saved = localStorage.getItem(storageKey);
        let completedIndices: number[] = saved ? JSON.parse(saved) : [];

        if (completedIndices.includes(itemIdx)) {
          completedIndices = completedIndices.filter((i) => i !== itemIdx);
        } else {
          completedIndices.push(itemIdx);
        }

        localStorage.setItem(storageKey, JSON.stringify(completedIndices));

        // Recompute progress based on subtasks
        const count = ws.checklist.length;
        const progress = Math.round((completedIndices.length / count) * 100);

        return {
          ...ws,
          progress: progress === 0 && ws.id === "site-selection" ? 75 : progress // keep sensible defaults if untouched
        };
      }
      return ws;
    });

    setWorkstreams(updated);
    localStorage.setItem("bca_real_estate_iq_workstreams", JSON.stringify(updated));
  };

  const getSubtaskState = (wsId: string, itemIdx: number): boolean => {
    // Check if index is in localStorage
    const saved = localStorage.getItem(`ws_${wsId}_completed_indices`);
    if (!saved) {
      // Return predefined completed state based on progress as backup
      const ws = workstreams.find((w) => w.id === wsId);
      if (!ws) return false;
      const completedCount = Math.round((ws.progress / 100) * ws.checklist.length);
      return itemIdx < completedCount;
    }
    const completedIndices: number[] = JSON.parse(saved);
    return completedIndices.includes(itemIdx);
  };

  const [activeTransitTier, setActiveTransitTier] = useState<"air" | "overland" | "drone">("air");
  const [selectedDocketLocation, setSelectedDocketLocation] = useState<LocationIntel | null>(null);

  const handleShipDossiers = () => {
    if (!requirePaidAccess("Build and ship personnel dossiers")) return;
    setShowDossierModal(true);
    setDossierCopied(false);
  };

  // Helper: Retrieve acquired locations from logs or fallback
  const getAcquiredLocations = (): LocationIntel[] => {
    const logsKey = "bca_real_estate_iq_acquisitions_log";
    const savedLogs = localStorage.getItem(logsKey) || localStorage.getItem("captain_culinary_acquisitions_log");
    const logs = savedLogs ? JSON.parse(savedLogs) : [];
    
    const acquiredNames = logs
      .map((log: string) => {
        const match = log.match(/Confirmed site acquisition:\s*(.+)$/);
        return match ? match[1].trim() : null;
      })
      .filter(Boolean);

    const savedLocations = localStorage.getItem("bca_real_estate_iq_custom_locations");
    const allLocations: LocationIntel[] = savedLocations ? JSON.parse(savedLocations) : DEFAULT_LOCATIONS;

    const acquiredLocations = allLocations.filter((loc) => acquiredNames.includes(loc.city));
    if (acquiredLocations.length === 0) {
      // Fallback: If no sites are manually locked, show the top 2 default locations with a simulated badge
      return allLocations.slice(0, 2);
    }
    return acquiredLocations;
  };

  // Helper: Parse latitude & longitude safely
  const getLatLng = (coordStr: string) => {
    try {
      const parts = coordStr.split(",");
      if (parts.length < 2) return { lat: 30.2672, lng: -97.7431 };
      
      const latPart = parts[0].trim();
      const lngPart = parts[1].trim();
      
      let lat = parseFloat(latPart);
      if (latPart.toUpperCase().includes("S")) lat = -lat;
      
      let lng = parseFloat(lngPart);
      if (lngPart.toUpperCase().includes("W")) lng = -lng;
      
      if (isNaN(lat) || isNaN(lng)) return { lat: 30.2672, lng: -97.7431 };
      return { lat, lng };
    } catch (e) {
      return { lat: 30.2672, lng: -97.7431 };
    }
  };

  // Helper: Select nearest distribution hub
  const getSupplyHub = (continent: string) => {
    if (continent === "Europe") {
      return { name: "Euro-Gate Logistics Hub (Frankfurt, DE)", lat: 50.1109, lng: 8.6821 };
    } else if (continent === "Asia-Pacific") {
      return { name: "Asia-Pac Fulfilment Center (Singapore)", lat: 1.3521, lng: 103.8198 };
    } else {
      return { name: "Central US Distribution Hub (Dallas, TX)", lat: 32.7767, lng: -96.7970 };
    }
  };

  // Helper: Distance calculation in km
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Helper: Logistics calculator
  const getLogisticsMetrics = (loc: LocationIntel, tier: "air" | "overland" | "drone") => {
    const coords = getLatLng(loc.coordinates);
    const hub = getSupplyHub(loc.continent);
    
    let distance = calculateDistance(coords.lat, coords.lng, hub.lat, hub.lng);
    let speed = 750; // km/h
    let handlingDelay = 8; // hours (customs, sorting)
    let modeLabel = "Priority Air Cargo";
    
    if (tier === "overland") {
      speed = 85; // heavy trucking
      handlingDelay = 14; 
      modeLabel = "Heavy Overland Freight";
    } else if (tier === "drone") {
      // simulate local regional drone flight from metro depot (usually very close, max 50km)
      distance = 18.5 + (loc.density % 20); 
      speed = 115; 
      handlingDelay = 0.5; // automated autonomous launch
      modeLabel = "Autonomous Last-Mile UAV";
    }

    // Dynamic barrier adjust
    let regulatoryDelay = 0;
    if (loc.barrierToEntry.toLowerCase().includes("regulatory") || loc.barrierToEntry.toLowerCase().includes("zoning")) {
      regulatoryDelay = 24; // high barrier delay in hours
    } else if (loc.barrierToEntry.toLowerCase().includes("dynamic") || loc.barrierToEntry.toLowerCase().includes("extreme")) {
      regulatoryDelay = 12;
    }

    const transitHours = (distance / speed) + handlingDelay + regulatoryDelay;
    
    let timeframeStr = "";
    if (transitHours < 1) {
      timeframeStr = `${Math.round(transitHours * 60)} Minutes`;
    } else if (transitHours < 48) {
      timeframeStr = `${transitHours.toFixed(1)} Hours`;
    } else {
      timeframeStr = `${(transitHours / 24).toFixed(1)} Days`;
    }

    const landingDate = new Date();
    landingDate.setMinutes(landingDate.getMinutes() + Math.round(transitHours * 60));
    const landingTimeStr = landingDate.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });

    return {
      distance,
      transitHours,
      timeframeStr,
      landingTimeStr,
      modeLabel,
      regulatoryDelay,
      handlingDelay,
      speed,
      hubName: tier === "drone" ? `Local ${loc.city} Metro Micro-Depot` : hub.name
    };
  };

  const activeSites = getAcquiredLocations();

  return (
    <div className="flex flex-col gap-6" id="workstreams-board">
      {/* Page Title */}
      <div>
        <span className="text-xs font-black uppercase tracking-widest bg-orange-500/15 text-orange-600 dark:text-orange-400 px-2.5 py-1 rounded border border-orange-500/20 inline-block font-mono">
          Active Expansion Workstreams
        </span>
        <h1 className={`text-3xl font-black tracking-tight mt-1 ${theme === "dark" ? "text-white" : "text-gray-900"}`}>
          Expansion Workstream Dashboard
        </h1>
        <p className={`text-xs mt-1 ${theme === "dark" ? "text-[#9da9b8]" : "text-gray-500"}`}>
          Expand any card to inspect nested core task lists, allocate progress benchmarks, and trigger training dossier pipelines.
        </p>
      </div>

      {/* Grid containing Workstreams */}
      <div className="flex flex-col gap-6">
        {workstreams.map((ws) => {
          const isExpanded = expandedId === ws.id;
          return (
            <div
              key={ws.id}
              className={`border rounded-lg shadow-sm overflow-hidden transition-all duration-300 ${
                theme === "dark" 
                  ? "bg-[#1c2128] border-white/5" 
                  : "bg-white border-[#e2e8f0] text-gray-900 shadow-sm"
              }`}
            >
              {/* Main row card body */}
              <div 
                onClick={() => setExpandedId(isExpanded ? null : ws.id)}
                className={`flex flex-col md:flex-row items-stretch justify-between gap-6 cursor-pointer p-5 transition-colors ${
                  theme === "dark" ? "hover:bg-white/[0.01]" : "hover:bg-black/[0.01]"
                }`}
              >
                {/* Left texts */}
                <div className="flex-grow flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-1 relative pr-8">
                    {/* Locked Indicator Icon */}
                    {ws.isLocked && (
                      <div className="absolute top-0 right-0 text-[#9da9b8] shrink-0 font-bold" title="Zoning-locked dependency">
                        <span className="material-symbols-outlined !text-[16px]">lock</span>
                      </div>
                    )}
                    <span className={`${theme === "dark" ? "text-[#9da9b8]" : "text-gray-500"} text-[10px] font-bold uppercase tracking-widest leading-none`}>
                      Workstream Task
                    </span>
                    <h3 className={`text-base font-bold leading-tight ${theme === "dark" ? "text-white" : "text-gray-900"}`}>
                      {ws.title}
                    </h3>
                    {ws.highlight && (
                      <p className={`text-xs italic mt-0.5 ${theme === "dark" ? "text-[#9da9b8]" : "text-gray-500"}`}>{ws.highlight}</p>
                    )}
                    {ws.targetDate && (
                      <p className="text-xs text-[#307de8] font-mono font-bold">{ws.targetDate}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Action buttons */}
                    <button className={`text-xs font-bold py-1.5 px-3.5 rounded transition-colors uppercase tracking-wider cursor-pointer ${
                      theme === "dark" 
                        ? "bg-[#292f38] hover:bg-[#3c4553] text-white" 
                        : "bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-200"
                    }`}>
                      {isExpanded ? "Close Task Control" : ws.actionText}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#307de8]"></span>
                      <span className={`text-xs font-bold font-mono ${theme === "dark" ? "text-white/90" : "text-gray-700"}`}>
                        Progress: {ws.progress}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right image banner preview anchor */}
                <div
                  className="w-full md:w-52 bg-center bg-no-repeat aspect-video bg-cover rounded-md opacity-85 shrink-0 border border-white/5"
                  style={{ backgroundImage: `url("${ws.imageUrl}")` }}
                ></div>
              </div>

              {/* Collapsible Expandable Interactive Subtask Area */}
              {isExpanded && (
                <div className={`p-6 border-t flex flex-col gap-4 animate-fade-in ${
                  theme === "dark" ? "bg-[#111418]/60 border-white/5" : "bg-gray-50 border-[#e2e8f0]"
                }`}>
                  <span className="text-[10px] font-bold text-[#307de8] uppercase tracking-widest block font-sans">
                    Nested Sourcing Sub-Checklist
                  </span>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {ws.checklist.map((item, idx) => {
                      const isChecked = getSubtaskState(ws.id, idx);
                      return (
                        <div
                          key={idx}
                          onClick={() => toggleChecklistItem(ws.id, idx)}
                          className={`flex items-start gap-3 p-3 rounded border cursor-pointer transition-all ${
                            isChecked
                              ? theme === "dark"
                                ? "bg-[#00c284]/10 border-[#00c284]/30 text-gray-300"
                                : "bg-[#00c284]/5 border-[#00c284]/35 text-gray-800"
                              : theme === "dark"
                                ? "bg-[#1c2026]/40 border-[#292f38] text-white hover:border-gray-600"
                                : "bg-white border-gray-200 text-gray-700 hover:border-gray-400"
                          }`}
                        >
                          {/* Round trigger checkbox */}
                          <div className={`size-5 rounded flex items-center justify-center shrink-0 border ${
                            isChecked 
                              ? "bg-[#00c284] border-[#00c284] text-black" 
                              : theme === "dark" 
                                ? "bg-transparent border-[#3c4553]" 
                                : "bg-transparent border-gray-300"
                          }`}>
                            {isChecked && (
                              <span className="material-symbols-outlined !text-[12px] font-black text-black">check</span>
                            )}
                          </div>
                          <span className={`text-xs ${isChecked ? "line-through opacity-60" : "font-medium"}`}>
                            {item}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className={`text-right text-[10px] italic ${theme === "dark" ? "text-[#9da9b8]" : "text-gray-500"}`}>
                    * Checking subtasks dynamically balances active operational timeline progress gates.
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* NEW 'Logistics Forecast' module within the Workstream Dashboard */}
      <div className={`mt-4 border rounded-xl overflow-hidden shadow-xl transition-all duration-300 ${
        theme === "dark" ? "bg-[#1c2128] border-white/5" : "bg-white border-[#e2e8f0]"
      }`}>
        {/* Logistics Header */}
        <div className={`p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          theme === "dark" ? "bg-white/[0.01] border-white/5" : "bg-gray-50 border-[#e2e8f0]"
        }`}>
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-[#307de8]/15 rounded-lg text-[#307de8]">
              <Truck className="size-6 shrink-0" />
            </div>
            <div>
              <span className="text-[#307de8] text-[10px] font-black uppercase tracking-wider block">
                Enterprise Logistics Engine
              </span>
              <h2 className={`text-xl font-black tracking-tight uppercase ${theme === "dark" ? "text-white" : "text-gray-900"}`}>
                Real Estate Site Logistics Forecast
              </h2>
              <p className={`text-xs mt-0.5 ${theme === "dark" ? "text-[#9da9b8]" : "text-gray-500"}`}>
                Calculates live estimated delivery timeframes to newly acquired properties from global supply hubs.
              </p>
            </div>
          </div>

          {/* Interactive Mode Swapper */}
          <div className={`flex p-1 rounded-lg border text-xs font-bold ${
            theme === "dark" ? "bg-[#111418] border-white/5" : "bg-gray-100 border-gray-200"
          }`}>
            <button
              onClick={() => setActiveTransitTier("air")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded transition-all cursor-pointer ${
                activeTransitTier === "air"
                  ? "bg-[#307de8] text-white shadow"
                  : theme === "dark"
                    ? "text-[#9da9b8] hover:text-white"
                    : "text-gray-600 hover:text-black"
              }`}
            >
              <Plane className="size-3.5" />
              <span>Air Freight</span>
            </button>
            <button
              onClick={() => setActiveTransitTier("overland")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded transition-all cursor-pointer ${
                activeTransitTier === "overland"
                  ? "bg-[#307de8] text-white shadow"
                  : theme === "dark"
                    ? "text-[#9da9b8] hover:text-white"
                    : "text-gray-600 hover:text-black"
              }`}
            >
              <Truck className="size-3.5" />
              <span>Overland</span>
            </button>
            <button
              onClick={() => setActiveTransitTier("drone")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded transition-all cursor-pointer ${
                activeTransitTier === "drone"
                  ? "bg-[#307de8] text-white shadow"
                  : theme === "dark"
                    ? "text-[#9da9b8] hover:text-white"
                    : "text-gray-600 hover:text-black"
              }`}
            >
              <Compass className="size-3.5" />
              <span>Last-Mile Drone</span>
            </button>
          </div>
        </div>

        {/* Forecast Content Area */}
        <div className="p-6 flex flex-col gap-5">
          {activeSites.length === 0 ? (
            <div className="text-center py-12">
              <span className="material-symbols-outlined !text-[44px] text-gray-500">info_outline</span>
              <p className="text-sm font-bold text-gray-400 mt-2">No properties registered.</p>
              <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
                Go to the Global View map tab and execute acquisitions on cities/custom regions to populate real-time logistics manifests!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {activeSites.map((loc, index) => {
                const metrics = getLogisticsMetrics(loc, activeTransitTier);
                const isCustom = !DEFAULT_LOCATIONS.some((d) => d.city === loc.city);
                
                return (
                  <div
                    key={`${loc.city}-${index}`}
                    className={`p-5 rounded-xl border transition-all flex flex-col xl:flex-row items-stretch justify-between gap-6 ${
                      theme === "dark"
                        ? "bg-[#111418]/60 border-white/5 hover:border-[#307de8]/30"
                        : "bg-gray-50 border-gray-100 hover:border-gray-300 hover:shadow-sm"
                    }`}
                  >
                    {/* Site Information and telemetry */}
                    <div className="flex-1 flex flex-col justify-between gap-3 min-w-[280px]">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className={`text-base font-black tracking-tight ${theme === "dark" ? "text-white" : "text-gray-900"}`}>
                            {loc.city} Sector Code
                          </h4>
                          {isCustom ? (
                            <span className="bg-[#307de8]/15 text-[#307de8] text-[9px] font-black uppercase px-1.5 py-0.5 rounded border border-[#307de8]/20">
                              CUSTOM LOCK
                            </span>
                          ) : (
                            <span className="bg-[#00c284]/15 text-[#00c284] text-[9px] font-black uppercase px-1.5 py-0.5 rounded border border-[#00c284]/20">
                              PRIMARY REGISTRY
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1 font-mono font-semibold">
                          <MapPin className="size-3.5 text-red-500" />
                          <span>{loc.coordinates}</span>
                          <span className="text-gray-400">|</span>
                          <span className="text-[#307de8] flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-[#00c284] rounded-full animate-ping"></span>
                            ACTIVE GPS LOG
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 py-2 text-xs font-mono">
                        <div>
                          <span className="text-gray-500 block uppercase text-[9px] tracking-wider font-sans font-bold">Supply Point</span>
                          <span className={`font-semibold ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                            {metrics.hubName}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500 block uppercase text-[9px] tracking-wider font-sans font-bold">Barrier Level</span>
                          <span className="text-[#ffd23f] font-bold flex items-center gap-1">
                            <ShieldAlert className="size-3.5 shrink-0" />
                            {loc.barrierToEntry || "Low Regulatory"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Calculated Transit telemetry details */}
                    <div className="flex-1 flex flex-col justify-center gap-2 border-t xl:border-t-0 xl:border-l border-dashed border-gray-700/50 px-0 xl:px-6">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-gray-500">Logistics Mode:</span>
                          <span className={`font-bold uppercase ${theme === "dark" ? "text-white" : "text-gray-800"}`}>
                            {metrics.modeLabel}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-gray-500">Calculated Distance:</span>
                          <span className={`font-bold ${theme === "dark" ? "text-gray-300" : "text-gray-800"}`}>
                            {metrics.distance.toLocaleString(undefined, { maximumFractionDigits: 1 })} km
                          </span>
                        </div>
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-gray-500">Velocity Parameter:</span>
                          <span className={`font-bold ${theme === "dark" ? "text-gray-300" : "text-gray-800"}`}>
                            {metrics.speed} km/h
                          </span>
                        </div>
                        {metrics.regulatoryDelay > 0 && (
                          <div className="flex justify-between text-xs font-mono text-red-400">
                            <span>Regulatory Release:</span>
                            <span className="font-bold">+{metrics.regulatoryDelay} Hours</span>
                          </div>
                        )}
                      </div>

                      {/* Timeline flow progress */}
                      <div className="mt-3">
                        <div className="flex justify-between text-[9px] text-gray-500 font-bold uppercase mb-1">
                          <span>Dispatch</span>
                          <span>In Transit</span>
                          <span>Delivered</span>
                        </div>
                        <div className="relative w-full h-1.5 bg-gray-700/40 rounded-full overflow-hidden">
                          <div className="absolute top-0 left-0 h-full bg-[#307de8] rounded-full" style={{ width: "70%" }}></div>
                        </div>
                      </div>
                    </div>

                    {/* Final Transit Time Indicator */}
                    <div className={`w-full xl:w-64 flex flex-col justify-between p-4.5 rounded-xl border shrink-0 text-center xl:text-left ${
                      theme === "dark" ? "bg-black/35 border-white/5" : "bg-white border-gray-200/80 shadow-sm"
                    }`}>
                      <div>
                        <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider block">
                          ESTIMATED DELIVERY TIMEFRAME
                        </span>
                        <div className="text-2xl font-black text-[#307de8] tracking-tight mt-0.5 leading-none">
                          {metrics.timeframeStr}
                        </div>
                      </div>

                      <div className="mt-3 xl:mt-0">
                        <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider block">
                          EXPECTED SITE LANDING
                        </span>
                        <div className={`text-xs font-bold font-mono mt-0.5 ${theme === "dark" ? "text-gray-300" : "text-gray-800"}`}>
                          {metrics.landingTimeStr}
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedDocketLocation(loc)}
                        className="mt-4 w-full bg-[#307de8]/10 hover:bg-[#307de8] text-[#307de8] hover:text-white transition-all text-[10px] font-black uppercase tracking-wider py-2 rounded-lg border border-[#307de8]/30 cursor-pointer flex items-center justify-center gap-1"
                      >
                        <FileText className="size-3.5" />
                        <span>Export Cargo Manifest</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Automated Personnel Training Suite */}
      <div className={`mt-4 border p-6 rounded-xl relative overflow-hidden shadow-2xl ${
        theme === "dark" ? "bg-[#1a1f26] border-[#292f38]" : "bg-white border-[#e2e8f0]"
      }`}>
        <div className="absolute top-4 right-4 text-white/10 select-none">
          <span className="material-symbols-outlined !text-[44px]">verified_user</span>
        </div>

        <div className="flex flex-col gap-2">
          <span className="bg-[#00c284]/15 text-[#00c284] text-[10px] uppercase tracking-widest px-2 py-0.5 rounded border border-[#00c284]/20 w-fit font-bold">
            Automated Staffing Suite Active
          </span>
          <h3 className={`text-lg font-black leading-tight uppercase tracking-tight ${theme === "dark" ? "text-white" : "text-gray-900"}`}>
            Automated Personnel Training Dossiers
          </h3>
          <p className={`text-xs ${theme === "dark" ? "text-[#9da9b8]" : "text-gray-500"}`}>
            Institutionalized role deployment, certifications, and compliance checklists. Ready for instant delivery compilation.
          </p>
        </div>

        {/* Roles grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-5 font-mono">
          <div className={`flex flex-col gap-1 p-3 rounded border ${
            theme === "dark" ? "bg-[#111418] border-[#292f38]" : "bg-gray-50 border-gray-200"
          }`}>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#307de8]">Kitchen</span>
            <p className={`text-xs font-semibold ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>Cook, Prep, Dishwasher</p>
          </div>
          <div className={`flex flex-col gap-1 p-3 rounded border ${
            theme === "dark" ? "bg-[#111418] border-[#292f38]" : "bg-gray-50 border-gray-200"
          }`}>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#307de8]">Floor Team</span>
            <p className={`text-xs font-semibold ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>Busboy, Server, Bartender</p>
          </div>
          <div className={`flex flex-col gap-1 p-3 rounded border ${
            theme === "dark" ? "bg-[#111418] border-[#292f38]" : "bg-gray-50 border-gray-200"
          }`}>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#307de8]">Management</span>
            <p className={`text-xs font-semibold ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>Shift Lead, GM, Sommelier</p>
          </div>
          <div className={`flex flex-col gap-1 p-3 rounded border justify-center items-center ${
            theme === "dark" ? "bg-[#111418] border-[#292f38]" : "bg-gray-50 border-gray-200"
          }`}>
            <span className="text-[#00c284] text-[10px] font-black uppercase tracking-wide flex items-center gap-1 select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00c284] animate-ping"></span>
              Ready to Ship
            </span>
            <p className={`text-[10px] italic ${theme === "dark" ? "text-white/60" : "text-gray-500"}`}>Dockets Compiled</p>
          </div>
        </div>

        <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between border-t pt-5 gap-4 ${
          theme === "dark" ? "border-[#292f38]" : "border-gray-200"
        }`}>
          <p className={`text-[10px] leading-relaxed max-w-md ${theme === "dark" ? "text-[#9da9b8]" : "text-gray-500"}`}>
            Triggering compilation compresses and compiles standard operating procedures, compliance sheets, and onboarding schedules into a clean PDF compendium for deployment.
          </p>

          <button
            onClick={handleShipDossiers}
            className="w-full sm:w-auto bg-[#00c284] hover:bg-[#00d994] text-black text-xs font-black px-6 py-3 rounded transition-colors flex items-center justify-center gap-2 uppercase tracking-wide shadow-lg shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined !text-[18px]">picture_as_pdf</span>
            <span>Ship Personnel Dossiers</span>
          </button>
        </div>
      </div>

      {/* NEW BILL OF LADING / CARGO DOCKET MODAL */}
      {selectedDocketLocation && (() => {
        const metrics = getLogisticsMetrics(selectedDocketLocation, activeTransitTier);
        const randomID = Math.floor(1000 + Math.random() * 9000);
        return (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div 
              className={`border rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200 ${
                theme === "dark" ? "bg-[#1c2026] border-[#3c4553] text-white" : "bg-white border-gray-300 text-gray-900"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <header className={`flex justify-between items-center border-b pb-4 shrink-0 ${
                theme === "dark" ? "border-gray-800" : "border-gray-200"
              }`}>
                <div className="flex items-center gap-2">
                  <Package className="size-5 text-[#307de8]" />
                  <span className="font-black uppercase text-xs tracking-wider">
                    Cargo Manifest & Bill of Lading
                  </span>
                </div>
                <button
                  onClick={() => setSelectedDocketLocation(null)}
                  className={`cursor-pointer ${theme === "dark" ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-black"}`}
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </header>

              {/* Invoice body */}
              <div className="py-6 flex flex-col gap-6 overflow-y-auto print:p-0">
                <div className={`border border-dashed p-4 rounded-lg text-center ${
                  theme === "dark" ? "bg-[#111418]/60 border-gray-700" : "bg-gray-50 border-gray-300"
                }`}>
                  <h3 className="text-sm font-black uppercase font-mono text-[#307de8]">
                    SHIPMENT DOCKET READY FOR DISPATCH
                  </h3>
                  <p className="text-[10px] text-gray-500 mt-1 font-mono">
                    BILL OF LADING #: BOL-BCA-{randomID}-TX | STATUS: CORRIDOR CLEARED
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-6 text-xs font-mono">
                  <div>
                    <h5 className="text-gray-500 font-bold uppercase tracking-widest text-[9px]">SHIP FROM DEPOT</h5>
                    <p className={`font-semibold mt-1 ${theme === "dark" ? "text-white" : "text-gray-900"}`}>{metrics.hubName}</p>
                    <p className="text-gray-500">Sector Gateway Logistics Hub</p>
                  </div>
                  <div>
                    <h5 className="text-gray-500 font-bold uppercase tracking-widest text-[9px]">CONSIGNEE / SHIP TO</h5>
                    <p className={`font-semibold mt-1 ${theme === "dark" ? "text-white" : "text-gray-900"}`}>{selectedDocketLocation.city} Site Registry</p>
                    <p className="text-gray-400">{selectedDocketLocation.coordinates}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-xs font-mono py-4 border-t border-b border-dashed border-gray-700/50">
                  <div>
                    <span className="text-gray-500 block text-[9px]">TRANSIT MODE:</span>
                    <span className={`font-bold ${theme === "dark" ? "text-[#abc7ff]" : "text-[#307de8]"}`}>{metrics.modeLabel}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[9px]">TOTAL DISTANCE:</span>
                    <span className="font-bold">{metrics.distance.toFixed(1)} km</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[9px]">EST. LANDING:</span>
                    <span className="font-bold text-emerald-500">{metrics.landingTimeStr}</span>
                  </div>
                </div>

                {/* Cargo breakdown table */}
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider mb-2">Itemized Sourcing Manifest</h4>
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className={`border-b text-[9px] text-gray-500 ${theme === "dark" ? "border-gray-800" : "border-gray-200"}`}>
                        <th className="pb-2">ITEM DESCRIPTION</th>
                        <th className="pb-2 text-center">QTY</th>
                        <th className="pb-2 text-right">WEIGHT (KG)</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${theme === "dark" ? "divide-gray-800/50" : "divide-gray-200/50"}`}>
                      <tr>
                        <td className="py-2.5">Modular heavy-duty convection culinary ovens (TX-90)</td>
                        <td className="py-2.5 text-center font-bold">2</td>
                        <td className="py-2.5 text-right">750.0 kg</td>
                      </tr>
                      <tr>
                        <td className="py-2.5">Cold-pressed automatic juice extraction modules</td>
                        <td className="py-2.5 text-center font-bold">4</td>
                        <td className="py-2.5 text-right">280.0 kg</td>
                      </tr>
                      <tr>
                        <td className="py-2.5">Tactical core POS terminal transceivers & satellite kit</td>
                        <td className="py-2.5 text-center font-bold">1 Set</td>
                        <td className="py-2.5 text-right">45.0 kg</td>
                      </tr>
                      <tr>
                        <td className="py-2.5">High-volume dry chef culinary spices & initial seasoning</td>
                        <td className="py-2.5 text-center font-bold">12 Bags</td>
                        <td className="py-2.5 text-right">120.0 kg</td>
                      </tr>
                      <tr className="font-bold text-sm">
                        <td className="py-3 text-red-500">TOTAL WEIGHT DISPATCHED</td>
                        <td className="py-3 text-center">-</td>
                        <td className="py-3 text-right text-emerald-500">1,195.0 kg</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Barcode and terms */}
                <div className="flex flex-col items-center justify-center gap-2 mt-2">
                  <div className={`w-full h-12 flex items-center justify-between font-mono font-bold tracking-[8px] text-[18px] opacity-75 border-t border-b p-2 select-all ${
                    theme === "dark" ? "border-gray-800" : "border-gray-300"
                  }`}>
                    <span>||||||| | | |||| ||| | || |||| |</span>
                    <span className="text-[10px] tracking-normal font-mono text-gray-500 font-normal">SECURE TRACEABLE BARCODE</span>
                  </div>
                  <p className="text-[9px] text-gray-500 text-center italic mt-1 leading-relaxed">
                    Sourcing equipment is pre-inspected and sealed. Delivery matches regulatory standards. Real Estate coordinates verified.
                  </p>
                </div>
              </div>

              {/* Footer Actions */}
              <div className={`pt-4 border-t flex justify-between items-center shrink-0 ${
                theme === "dark" ? "border-gray-800" : "border-gray-200"
              }`}>
                <span className="text-[10px] text-gray-500 italic">Enterprise Sourcing Ledger</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedDocketLocation(null)}
                    className={`px-4 py-2 text-xs font-bold rounded cursor-pointer ${
                      theme === "dark" ? "bg-gray-800 hover:bg-gray-700 text-white" : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                    }`}
                  >
                    Dismiss
                  </button>
                  <button
                    onClick={() => {
                      if (!requirePaidAccess("Print the logistics manifest")) return;
                      window.print();
                    }}
                    className="px-4 py-2 bg-[#307de8] hover:bg-[#2563eb] text-white text-xs font-black rounded flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <span className="material-symbols-outlined !text-[16px]">print</span>
                    <span>Print Manifest</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Dossier Presentation Overlay Modal */}
      {showDossierModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div 
            className="bg-[#1c2026] border border-[#3c4553] rounded-lg p-6 max-w-xl w-full max-h-[85vh] overflow-y-auto flex flex-col text-white shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <header className="flex justify-between items-center border-b border-[#292f38] pb-3 shrink-0">
              <span className="text-white font-black uppercase text-xs tracking-wider flex items-center gap-2">
                <span className="material-symbols-outlined text-[#00c284]">picture_as_pdf</span>
                Expansion IQ Onboarding Dossier
              </span>
              <button onClick={() => setShowDossierModal(false)} className="text-[#9da9b8] hover:text-white cursor-pointer">
                <span className="material-symbols-outlined">close</span>
              </button>
            </header>

            {/* Dossier printed preview */}
            <div className="py-6 flex flex-col gap-5 text-gray-300 select-all border-b border-[#292f38] overflow-y-auto leading-relaxed">
              <div className="border border-[#00c284] border-dashed p-4 rounded text-center bg-[#00c284]/5 shrink-0">
                <h4 className="text-[#00c284] text-sm font-black uppercase font-mono">Dossier Compilation Complete</h4>
                <p className="text-[10px] text-gray-400 mt-1">Ready for physical packaging & employee onboarding campaigns.</p>
              </div>

              {/* Roles content */}
              <div className="flex flex-col gap-4 text-xs font-mono bg-black/40 p-4 rounded border border-white/5">
                <div>
                  <h5 className="text-white font-black text-xs uppercase border-b border-[#292f38] pb-1 font-sans">
                    I. Kitchen Team SOPs
                  </h5>
                  <p className="mt-1 text-gray-400">
                    - Kitchen Line prep list requirements check-off (10:00 AM sharp)<br />
                    - FIFO refrigerator logging criteria (Daily audits)<br />
                    - Grease traps mechanical inspection checklist (Sundays)
                  </p>
                </div>

                <div>
                  <h5 className="text-white font-black text-xs uppercase border-b border-[#292f38] pb-1 font-sans">
                    II. Floor Operations
                  </h5>
                  <p className="mt-1 text-gray-400">
                    - Host reservation book digital rollover procedures (3:00 PM)<br />
                    - Pre-service briefing check-list (Allergy alerts verify)<br />
                    - POS terminal reconciliation procedures (Midnight closeout shift)
                  </p>
                </div>

                <div>
                  <h5 className="text-white font-black text-xs uppercase border-b border-[#292f38] pb-1 font-sans">
                    III. Compliance & Fire codes
                  </h5>
                  <p className="mt-1 text-gray-400">
                    - Mandatory OSHA wellness logs review (First-day hires)<br />
                    - Dry food storage humidity calibration levels (60-70% limits)<br />
                    - Emergency exits path verification (Every shift turnover check)
                  </p>
                </div>
              </div>
            </div>

            {/* Actions footer */}
            <div className="pt-4 flex justify-between items-center shrink-0">
              <span className="text-[10px] text-[#9da9b8] italic">Compiled for Active Concept Model</span>

              <div className="flex gap-2 text-xs">
                <button
                  onClick={() => setShowDossierModal(false)}
                  className="px-4 py-2 bg-[#292f38] hover:bg-[#3c4553] rounded font-bold text-white transition-colors cursor-pointer"
                >
                  Dismiss Overview
                </button>
                <button
                  onClick={() => {
                    if (!requirePaidAccess("Print and dispatch the onboarding dossier")) return;
                    setDossierCopied(true);
                    setTimeout(() => setDossierCopied(false), 3000);
                    window.print();
                  }}
                  className="px-4 py-2 bg-[#00c284] hover:bg-[#00d994] text-black font-black rounded transition-all flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined !text-[16px]">print</span>
                  <span>{dossierCopied ? "Printing Activated!" : "Print / Dispatch"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
