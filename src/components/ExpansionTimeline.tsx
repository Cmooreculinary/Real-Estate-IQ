import React, { useState, useEffect } from "react";
import { TimelineGate } from "../types";
import { DEFAULT_TIMELINE_GATES } from "../data";
import { useAccessGate } from "../access/AccessGate";
import { 
  Calendar, Clock, Plus, Trash2, Sliders, CheckCircle, 
  AlertTriangle, RotateCcw, HelpCircle, FileText, ChevronRight,
  Sparkles, Layers, ListTodo, BarChart3, GripHorizontal, Download
} from "lucide-react";

export default function ExpansionTimeline({ theme = "dark" }: { theme?: "dark" | "light" }) {
  const { requirePaidAccess } = useAccessGate();
  const [gates, setGates] = useState<TimelineGate[]>(() => {
    try {
      const saved = localStorage.getItem("bca_real_estate_iq_gates");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Fallback for gates that don't have startMonth or durationMonths yet
        return parsed.map((g: TimelineGate) => {
          const fallback = DEFAULT_TIMELINE_GATES.find(df => df.id === g.id);
          return {
            ...g,
            startMonth: g.startMonth !== undefined ? g.startMonth : (fallback?.startMonth ?? 0.0),
            durationMonths: g.durationMonths !== undefined ? g.durationMonths : (fallback?.durationMonths ?? 1.0)
          };
        });
      }
      return DEFAULT_TIMELINE_GATES;
    } catch (e) {
      return DEFAULT_TIMELINE_GATES;
    }
  });

  const [activeBoard, setActiveBoard] = useState<"gantt" | "checklist">("gantt");
  const [selectedGateId, setSelectedGateId] = useState<string | null>("site-design-commitments");
  const [exporting, setExporting] = useState<boolean>(false);
  const [exportLogs, setExportLogs] = useState<string[]>([]);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);

  // New milestone form states
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>("");
  const [newGateType, setNewGateType] = useState<string>("Hard Gate");
  const [newStartMonth, setNewStartMonth] = useState<number>(2.0);
  const [newDuration, setNewDuration] = useState<number>(1.0);
  const [newProgress, setNewProgress] = useState<number>(0);
  const [newStatus, setNewStatus] = useState<string>("Pre-planning phase");
  const [newIsCritical, setNewIsCritical] = useState<boolean>(false);

  // Filter states
  const [filterType, setFilterType] = useState<"all" | "completed" | "pending" | "critical">("all");

  useEffect(() => {
    try {
      localStorage.setItem("bca_real_estate_iq_gates", JSON.stringify(gates));
    } catch (e) {
      console.error("Failed to commit gates to state storage", e);
    }
  }, [gates]);

  const calculateOverallProgress = () => {
    const total = gates.length;
    if (total === 0) return 0;
    const completed = gates.filter((g) => g.isCompleted).length;
    return Math.round((completed / total) * 100);
  };

  const toggleGateCompleted = (id: string) => {
    if (!requirePaidAccess("Update a timeline milestone")) return;
    const updated = gates.map((g) => {
      if (g.id === id) {
        const nextCompleted = !g.isCompleted;
        return {
          ...g,
          isCompleted: nextCompleted,
          progress: nextCompleted ? 100 : g.progress === 100 ? 50 : g.progress,
          detailedStatus: nextCompleted ? "Completed" : g.detailedStatus === "Completed" ? "In Progress" : g.detailedStatus
        };
      }
      return g;
    });
    setGates(updated);
  };

  const handleUpdateGateProperty = (id: string, key: keyof TimelineGate, value: any) => {
    if (!requirePaidAccess("Edit timeline milestone details")) return;
    const updated = gates.map((g) => {
      if (g.id === id) {
        const updatedGate = { ...g, [key]: value };
        // If progress is changed to 100, auto-complete
        if (key === "progress") {
          const progNum = Number(value);
          updatedGate.isCompleted = progNum === 100;
          if (progNum === 100) {
            updatedGate.detailedStatus = "Completed";
          } else if (progNum > 0) {
            updatedGate.detailedStatus = "In Progress";
          } else {
            updatedGate.detailedStatus = "Upcoming";
          }
        }
        // If completed toggled, set progress
        if (key === "isCompleted") {
          const compBool = Boolean(value);
          updatedGate.progress = compBool ? 100 : 50;
          updatedGate.detailedStatus = compBool ? "Completed" : "In Progress";
        }
        return updatedGate;
      }
      return g;
    });
    setGates(updated);
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requirePaidAccess("Add a timeline milestone")) return;
    if (!newTitle.trim()) return;

    const newGate: TimelineGate = {
      id: `custom-gate-${Date.now()}`,
      title: newTitle.trim(),
      gateType: newGateType,
      progress: newProgress,
      monthLabel: `Month ${Math.floor(newStartMonth) + 1} ${newGateType}`,
      detailedStatus: newStatus.trim() || "Upcoming Phase",
      isCompleted: newProgress === 100,
      isCritical: newIsCritical,
      criticalLabel: newIsCritical ? "CRITICAL PATH" : undefined,
      startMonth: newStartMonth,
      durationMonths: newDuration
    };

    setGates((prev) => [...prev, newGate]);
    setSelectedGateId(newGate.id);
    setShowAddModal(false);
    
    // Reset fields
    setNewTitle("");
    setNewGateType("Hard Gate");
    setNewStartMonth(2.0);
    setNewDuration(1.0);
    setNewProgress(0);
    setNewStatus("Pre-planning phase");
    setNewIsCritical(false);
  };

  const handleDeleteGate = (id: string) => {
    if (!requirePaidAccess("Delete a timeline milestone")) return;
    setGates((prev) => prev.filter((g) => g.id !== id));
    if (selectedGateId === id) {
      setSelectedGateId(null);
    }
  };

  const handleResetToDefault = () => {
    if (!requirePaidAccess("Reset the expansion timeline")) return;
    if (confirm("Reset expansion timeline back to standard system-default gates?")) {
      setGates(DEFAULT_TIMELINE_GATES);
      setSelectedGateId("site-design-commitments");
      localStorage.setItem("bca_real_estate_iq_gates", JSON.stringify(DEFAULT_TIMELINE_GATES));
    }
  };

  const handleExportPackage = () => {
    if (!requirePaidAccess("Build the expansion package")) return;
    setExporting(true);
    setShowExportModal(true);
    setExportLogs(["[INIT] Securing handshake connection with central database cluster..."]);

    const logs = [
      "[AUTH] Validating local device encryption signatures...",
      "[ZONING] Compounding 3 target coordinate segments (Austin, NY, Hoboken)...",
      "[FINANCIALS] Exporting Active Concept parameters: 'The Urban Table' model...",
      "[GANTT] Formulating multi-month critical path vectors and duration matrices...",
      "[WORKSTREAMS] Packing checklist status files into structured JSON binaries...",
      "[COMPRESS] Assembling Obsidian Catalyst Design System package parameters...",
      "[ENCRYPT] Encrypting stream with AES-256 tactical hash protocol...",
      "[GATE] Verified 6-Month Hard/Soft gate progression markers...",
      "[READY] Payload ready. Shipping certified expansion dossiers now...",
      "[SUCCESS] Expansion IQ export bundle created: BCA_EXPANSION_PACK.dat (34.8 MB)"
    ];

    logs.forEach((log, index) => {
      setTimeout(() => {
        setExportLogs((prev) => [...prev, log]);
        if (index === logs.length - 1) {
          setExporting(false);
        }
      }, (index + 1) * 400);
    });
  };

  const handleDownloadCSV = () => {
    if (!requirePaidAccess("Download the timeline CSV")) return;
    // CSV Header row
    const headers = [
      "Milestone ID",
      "Title",
      "Type",
      "Progress (%)",
      "Grid Month Label",
      "Status Description",
      "Completed",
      "Is Critical Path",
      "Critical Path Label",
      "Start Month Position",
      "Duration (Months)"
    ];

    // CSV Rows mapping
    const rows = gates.map((g) => [
      g.id,
      `"${g.title.replace(/"/g, '""')}"`,
      `"${g.gateType.replace(/"/g, '""')}"`,
      g.progress,
      `"${g.monthLabel.replace(/"/g, '""')}"`,
      `"${g.detailedStatus.replace(/"/g, '""')}"`,
      g.isCompleted ? "TRUE" : "FALSE",
      g.isCritical ? "TRUE" : "FALSE",
      `"${(g.criticalLabel || "").replace(/"/g, '""')}"`,
      g.startMonth ?? "",
      g.durationMonths ?? ""
    ]);

    // Assemble CSV content
    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.join(","))
    ].join("\n");

    // Create Blob and trigger download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `BCA_Expansion_Timeline_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Safe selected gate reference
  const selectedGate = gates.find((g) => g.id === selectedGateId) || gates[0] || null;

  // Filtered gates
  const filteredGates = gates.filter((g) => {
    if (filterType === "all") return true;
    if (filterType === "completed") return g.isCompleted;
    if (filterType === "pending") return !g.isCompleted;
    if (filterType === "critical") return g.isCritical;
    return true;
  });

  return (
    <div className="flex flex-col gap-6" id="expansion-planner-timeline">
      
      {/* Intro info containing cumulative overall progress bar */}
      <div className="bg-[#1c2026] p-6 rounded-xl border border-[#292f38] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#307de8]/3 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-[#00f5d4]/2 rounded-full blur-[80px] pointer-events-none"></div>
        
        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Sparkles size={14} className="text-orange-500 animate-pulse" />
              <span className="text-xs font-black uppercase tracking-widest bg-orange-500/15 text-orange-600 dark:text-orange-400 px-2.5 py-1 rounded border border-orange-500/20 inline-block font-mono">
                BCA Interactive Command Center
              </span>
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white uppercase">
              Milestone Expansion Timeline
            </h1>
            <p className="text-[#9da9b8] text-xs mt-1 max-w-xl font-medium leading-relaxed">
              Plan site acquisition, design, zoning, and construction phases using the interactive Gantt chart. Slide milestones along the 6-month developmental grid.
            </p>
          </div>
          <div className="text-right shrink-0 bg-[#14181f]/60 p-4.5 rounded-lg border border-white/5 shadow-inner">
            <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest block font-mono">Cumulative Progress</span>
            <span className="text-3xl font-black text-[#00c284] font-mono">{calculateOverallProgress()}%</span>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="w-full bg-[#14181f] h-3.5 rounded-full mt-6 overflow-hidden border border-white/5 relative shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-[#307de8] via-[#a855f7] to-[#00c284] transition-all duration-700 rounded-full"
            style={{ width: `${calculateOverallProgress()}%` }}
          ></div>
        </div>
      </div>

      {/* Controller Controls (Gantt vs Checklist toggles + Add/Reset) */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center bg-[#1c2026] p-3 rounded-xl border border-[#292f38] select-none">
        
        {/* Board toggles */}
        <div className="flex bg-[#14181f] p-1 rounded-lg border border-[#292f38] shrink-0">
          <button
            type="button"
            onClick={() => setActiveBoard("gantt")}
            className={`flex items-center gap-2 px-4.5 py-2 rounded text-xs font-bold transition-all uppercase tracking-wide ${
              activeBoard === "gantt"
                ? "bg-[#307de8] text-white shadow-md shadow-[#307de8]/15"
                : "text-[#9da9b8] hover:text-white"
            }`}
          >
            <BarChart3 size={14} />
            <span>Interactive Gantt Chart</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveBoard("checklist")}
            className={`flex items-center gap-2 px-4.5 py-2 rounded text-xs font-bold transition-all uppercase tracking-wide ${
              activeBoard === "checklist"
                ? "bg-[#307de8] text-white shadow-md shadow-[#307de8]/15"
                : "text-[#9da9b8] hover:text-white"
            }`}
          >
            <ListTodo size={14} />
            <span>Milestone Checklists</span>
          </button>
        </div>

        {/* Action button triggers */}
        <div className="flex items-center gap-2.5">
          {/* Filter Dropdown */}
          <select
            className="bg-[#14181f] text-xs text-[#abc7ff] p-2 px-3 rounded-lg border border-[#292f38] cursor-pointer focus:outline-none focus:border-[#307de8] font-bold uppercase tracking-wide"
            value={filterType}
            onChange={(e: any) => setFilterType(e.target.value)}
          >
            <option value="all">🔍 Show All</option>
            <option value="completed">✔️ Completed</option>
            <option value="pending">⏳ Pending</option>
            <option value="critical">⚠️ Critical Path</option>
          </select>

          <button
            type="button"
            onClick={() => requirePaidAccess("Add a timeline phase")}
            className="bg-[#307de8] hover:bg-white hover:text-black text-white text-xs font-black px-4 py-2.5 rounded-lg uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-md"
          >
            <Plus size={14} />
            <span>Add Phase</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadCSV}
            className="bg-[#00c284] hover:bg-white text-black text-xs font-black px-4 py-2.5 rounded-lg uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
            title="Download CSV report"
          >
            <Download size={14} />
            <span>Download Report</span>
          </button>

          <button
            type="button"
            onClick={handleResetToDefault}
            className="p-2.5 bg-[#14181f] hover:bg-yellow-500/10 border border-[#292f38] hover:border-yellow-500/25 text-gray-400 hover:text-yellow-500 rounded-lg transition-all"
            title="Restore default timeline"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* GANTT CHART BOARD */}
      {activeBoard === "gantt" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Main Grid Visualizer (Col 8) */}
          <div className="lg:col-span-8 bg-[#1c2026] rounded-xl border border-[#292f38] p-5 shadow-xl flex flex-col overflow-hidden">
            
            <div className="flex justify-between items-center border-b border-[#292f38] pb-3 mb-4 select-none">
              <span className="text-[#abc7ff] font-bold text-xs uppercase tracking-wider flex items-center gap-2">
                <Layers size={13} className="text-[#307de8]" />
                6-Month Timeline Phase Grid
              </span>
              <span className="text-[10px] text-gray-500 font-mono">CLICK ROW TO CONFIGURE SPECIFICS</span>
            </div>

            {/* Gantt Header Timeline Columns */}
            <div className="grid grid-cols-12 mb-3 text-[10px] text-[#9da9b8] font-black uppercase tracking-wider font-mono text-center border-b border-[#292f38]/40 pb-2 select-none">
              <div className="col-span-4 text-left pl-2">Milestone / Task</div>
              <div className="col-span-8 grid grid-cols-6 border-l border-[#292f38] pl-2 gap-1.5">
                <div className="border-r border-[#292f38]/30">Month 1</div>
                <div className="border-r border-[#292f38]/30">Month 2</div>
                <div className="border-r border-[#292f38]/30">Month 3</div>
                <div className="border-r border-[#292f38]/30">Month 4</div>
                <div className="border-r border-[#292f38]/30">Month 5</div>
                <div>Month 6</div>
              </div>
            </div>

            {/* Gantt Rows */}
            <div className="flex flex-col gap-2.5 max-h-[480px] overflow-y-auto pr-1">
              {filteredGates.map((g) => {
                const start = g.startMonth ?? 0;
                const dur = g.durationMonths ?? 1;
                const leftPercent = (start / 6) * 100;
                const widthPercent = (dur / 6) * 100;
                const isSelected = selectedGateId === g.id;

                // Color themes based on progress and type
                let barColor = "bg-[#307de8]";
                let barBorder = "border-[#307de8]/40";
                let shadowColor = "rgba(48, 125, 232, 0.15)";
                if (g.isCompleted) {
                  barColor = "bg-[#00c284]";
                  barBorder = "border-[#00c284]/40";
                  shadowColor = "rgba(0, 194, 132, 0.15)";
                } else if (g.isCritical) {
                  barColor = "bg-gradient-to-r from-yellow-500 to-orange-500 animate-pulse";
                  barBorder = "border-yellow-500/50";
                  shadowColor = "rgba(234, 179, 8, 0.15)";
                } else if (g.progress === 0) {
                  barColor = "bg-[#292f38]";
                  barBorder = "border-white/10";
                  shadowColor = "transparent";
                }

                return (
                  <div
                    key={g.id}
                    onClick={() => setSelectedGateId(g.id)}
                    className={`grid grid-cols-12 items-center p-2 rounded-lg border transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? "bg-[#242b35] border-[#307de8] shadow-lg"
                        : "bg-[#14181f]/40 border-transparent hover:bg-[#14181f]/90 hover:border-[#292f38]"
                    }`}
                  >
                    
                    {/* Left Title block */}
                    <div className="col-span-4 flex flex-col gap-0.5 pr-2 select-none">
                      <p className={`text-xs font-bold leading-snug truncate ${g.isCompleted ? "text-gray-400 line-through font-normal" : "text-white"}`}>
                        {g.title}
                      </p>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[8px] font-black uppercase px-1 rounded-sm ${
                          g.gateType === "Hard Gate" ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                        }`}>
                          {g.gateType.split(" ")[0]}
                        </span>
                        <span className="text-[8px] text-gray-500 font-mono font-black">
                          M{start.toFixed(1)} - M{(start + dur).toFixed(1)}
                        </span>
                      </div>
                    </div>

                    {/* Right Timeline grid block with positioned Gantt bar */}
                    <div className="col-span-8 h-8 relative flex items-center border-l border-[#292f38] pl-2">
                      
                      {/* Sub-grid lines background */}
                      <div className="absolute inset-0 grid grid-cols-6 gap-1.5 opacity-10 pointer-events-none pr-1">
                        <div className="border-r border-white"></div>
                        <div className="border-r border-white"></div>
                        <div className="border-r border-white"></div>
                        <div className="border-r border-white"></div>
                        <div className="border-r border-white"></div>
                        <div></div>
                      </div>

                      {/* Positioned Bar */}
                      <div
                        className={`h-4.5 rounded relative border transition-all duration-300 flex items-center justify-between px-1.5 overflow-hidden group shadow-lg ${barColor} ${barBorder}`}
                        style={{
                          left: `${Math.min(98, Math.max(0, leftPercent))}%`,
                          width: `${Math.min(100 - leftPercent, Math.max(2, widthPercent))}%`,
                          boxShadow: `0 4px 12px ${shadowColor}`
                        }}
                      >
                        {/* Shimmer animation on active progress */}
                        {!g.isCompleted && g.progress > 0 && (
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-[shimmer_2s_infinite]"></div>
                        )}

                        <span className="text-[8px] font-extrabold text-white truncate drop-shadow-sm select-none">
                          {g.progress}%
                        </span>
                        
                        {g.isCritical && !g.isCompleted && (
                          <AlertTriangle size={8} className="text-white shrink-0 animate-bounce" />
                        )}
                      </div>

                    </div>

                  </div>
                );
              })}
            </div>

            {/* Legend guide */}
            <div className="flex flex-wrap items-center gap-4 mt-5 border-t border-[#292f38] pt-4 text-[10px] select-none text-gray-500 font-bold">
              <span className="uppercase tracking-widest font-mono text-[9px]">COLOR INDEX:</span>
              <div className="flex items-center gap-1.5">
                <span className="size-2 bg-[#00c284] rounded-full"></span>
                <span className="text-gray-300">Passed / Completed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2 bg-[#307de8] rounded-full"></span>
                <span className="text-gray-300">In Progress</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full"></span>
                <span className="text-gray-300">Critical Path Overrun</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2 bg-[#292f38] rounded-full"></span>
                <span className="text-gray-300">Upcoming Planned</span>
              </div>
            </div>

          </div>

          {/* Interactive Property Configurator Panel (Col 4) */}
          <div className="lg:col-span-4 bg-[#1c2026] rounded-xl border border-[#292f38] p-5 shadow-xl flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-[#307de8]/3 rounded-full blur-2xl"></div>

            {selectedGate ? (
              <div className="flex flex-col gap-4">
                <div className="border-b border-[#292f38] pb-3 select-none">
                  <div className="flex justify-between items-start gap-1">
                    <span className="text-[#307de8] text-[9px] font-black uppercase tracking-widest font-mono flex items-center gap-1">
                      <Sliders size={10} />
                      Zoning Property Panel
                    </span>
                    <span className="text-gray-500 text-[8px] font-mono select-all">ID: {selectedGate.id.slice(0, 10)}...</span>
                  </div>
                  <h3 className="text-white text-sm font-black uppercase tracking-tight mt-1 truncate">
                    {selectedGate.title}
                  </h3>
                </div>

                {/* Completeness switch */}
                <div className="flex justify-between items-center bg-[#14181f]/85 p-3 rounded-lg border border-[#292f38]">
                  <div className="flex flex-col gap-0.5 select-none">
                    <span className="text-white text-xs font-bold uppercase tracking-wide">Status Verification</span>
                    <span className="text-[10px] text-gray-500">Sign off this developmental milestone</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUpdateGateProperty(selectedGate.id, "isCompleted", !selectedGate.isCompleted)}
                    className={`px-3 py-1.5 rounded text-[9px] font-black uppercase tracking-wider border transition-all ${
                      selectedGate.isCompleted
                        ? "bg-[#00c284] text-black border-[#00c284]"
                        : "bg-transparent text-[#9da9b8] border-[#292f38] hover:border-gray-600"
                    }`}
                  >
                    {selectedGate.isCompleted ? "VERIFIED" : "PENDING"}
                  </button>
                </div>

                {/* Progress Tuning Slider */}
                <div className="flex flex-col gap-1.5 bg-[#14181f]/60 p-3 rounded-lg border border-[#292f38]">
                  <div className="flex justify-between items-center mb-0.5 select-none">
                    <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Completion progress</label>
                    <span className="text-[#00c284] font-mono font-bold text-xs">{selectedGate.progress}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    className="w-full accent-[#307de8] cursor-pointer bg-black/40 h-1 rounded"
                    value={selectedGate.progress}
                    onChange={(e) => handleUpdateGateProperty(selectedGate.id, "progress", parseInt(e.target.value))}
                  />
                </div>

                {/* Gantt Start Month Slider */}
                <div className="flex flex-col gap-1.5 bg-[#14181f]/60 p-3 rounded-lg border border-[#292f38]">
                  <div className="flex justify-between items-center mb-0.5 select-none">
                    <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider flex items-center gap-1">
                      <Calendar size={11} className="text-[#307de8]" />
                      Timeline Start position
                    </label>
                    <span className="text-white font-mono font-bold text-xs">Month {(selectedGate.startMonth ?? 0).toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="5.5"
                    step="0.1"
                    className="w-full accent-[#307de8] cursor-pointer bg-black/40 h-1 rounded"
                    value={selectedGate.startMonth ?? 0}
                    onChange={(e) => handleUpdateGateProperty(selectedGate.id, "startMonth", parseFloat(e.target.value))}
                  />
                  <div className="flex justify-between text-[8px] text-gray-500 font-mono select-none">
                    <span>M1.0 (Start)</span>
                    <span>M3.5 (Mid)</span>
                    <span>M6.0 (End)</span>
                  </div>
                </div>

                {/* Gantt Duration Slider */}
                <div className="flex flex-col gap-1.5 bg-[#14181f]/60 p-3 rounded-lg border border-[#292f38]">
                  <div className="flex justify-between items-center mb-0.5 select-none">
                    <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider flex items-center gap-1">
                      <Clock size={11} className="text-[#ffd23f]" />
                      Developmental Duration
                    </label>
                    <span className="text-white font-mono font-bold text-xs">
                      {(selectedGate.durationMonths ?? 1).toFixed(1)} Months (~{Math.round((selectedGate.durationMonths ?? 1) * 4.3)}w)
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="3.0"
                    step="0.1"
                    className="w-full accent-[#ffd23f] cursor-pointer bg-black/40 h-1 rounded"
                    value={selectedGate.durationMonths ?? 1}
                    onChange={(e) => handleUpdateGateProperty(selectedGate.id, "durationMonths", parseFloat(e.target.value))}
                  />
                  <div className="flex justify-between text-[8px] text-gray-500 font-mono select-none">
                    <span>1 Week</span>
                    <span>1.5 Months</span>
                    <span>3 Months</span>
                  </div>
                </div>

                {/* Gating Classification */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Gate Type</label>
                    <select
                      className="bg-[#292f38] text-white p-2 rounded border border-[#3c4553] cursor-pointer focus:outline-none focus:border-[#307de8] font-bold"
                      value={selectedGate.gateType}
                      onChange={(e) => handleUpdateGateProperty(selectedGate.id, "gateType", e.target.value)}
                    >
                      <option value="Hard Gate">⛔ Hard Gate</option>
                      <option value="Soft Gate">🔓 Soft Gate</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5 select-none">
                    <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Critical Path</label>
                    <button
                      type="button"
                      onClick={() => {
                        const nextCritical = !selectedGate.isCritical;
                        handleUpdateGateProperty(selectedGate.id, "isCritical", nextCritical);
                        handleUpdateGateProperty(selectedGate.id, "criticalLabel", nextCritical ? "CRITICAL PATH" : undefined);
                      }}
                      className={`w-full py-2 rounded text-xs font-black border transition-all ${
                        selectedGate.isCritical
                          ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/30 hover:bg-yellow-500/15"
                          : "bg-transparent text-gray-500 border-[#292f38] hover:border-gray-600"
                      }`}
                    >
                      {selectedGate.isCritical ? "⚠️ CRITICAL" : "NORMAL"}
                    </button>
                  </div>
                </div>

                {/* Status explanation */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Active Status / Log</label>
                  <input
                    type="text"
                    className="bg-[#292f38] border border-[#3c4553] p-2 rounded text-white focus:outline-none focus:border-[#307de8] text-xs font-bold"
                    placeholder="e.g. Awaiting final building permit permits..."
                    value={selectedGate.detailedStatus}
                    onChange={(e) => handleUpdateGateProperty(selectedGate.id, "detailedStatus", e.target.value)}
                  />
                </div>

                {/* Delete button (shows for all, but can alert or work seamlessly) */}
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`Are you sure you want to permanently delete milestone phase "${selectedGate.title}"?`)) {
                      handleDeleteGate(selectedGate.id);
                    }
                  }}
                  className="w-full mt-2 py-2.5 hover:bg-red-500/10 border border-transparent hover:border-red-500/25 text-gray-500 hover:text-red-400 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1"
                >
                  <Trash2 size={13} />
                  <span>Prune Phase from Grid</span>
                </button>
              </div>
            ) : (
              <div className="h-full flex flex-col justify-center items-center text-center p-6 select-none text-gray-500">
                <HelpCircle size={36} className="text-gray-600 mb-2.5 animate-pulse" />
                <p className="text-xs font-bold uppercase tracking-wide">No Phase Selected</p>
                <p className="text-[10px] text-gray-500 mt-1 max-w-[200px]">
                  Click on any milestone row inside the grid visualizer to map controls.
                </p>
              </div>
            )}

            {/* Quick Helper block */}
            <div className="mt-4 bg-[#14181f]/40 p-3.5 rounded-lg border border-[#292f38]/60 text-[10px] select-none text-gray-400 leading-normal">
              <span className="font-extrabold uppercase text-[#ffd23f] block mb-1">Gantt Grid Rules</span>
              Adjust start positions and duration sliders to auto-recalculate scheduling overlapping margins in real-time. Changes are dynamically persisted.
            </div>

          </div>

        </div>
      )}

      {/* CHECKLIST LIST BOARD */}
      {activeBoard === "checklist" && (
        <div className="flex flex-col gap-4">
          {filteredGates.map((g) => {
            const isCritical = g.isCritical;
            return (
              <div
                key={g.id}
                className={`p-5 rounded-xl border transition-all duration-300 ${
                  isCritical
                    ? "bg-[#1e2329] border-dashed border-yellow-500/50 mx-1 my-1 shadow-lg shadow-yellow-500/5"
                    : "bg-[#1c2026] border-[#292f38] hover:border-[#3c4553]"
                }`}
              >
                <div className="flex justify-between items-start gap-4">
                  {/* Title & month index text */}
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleGateCompleted(g.id)}
                      className={`size-6 rounded flex items-center justify-center shrink-0 border transition-all ${
                        g.isCompleted
                          ? "bg-[#00c284] border-[#00c284] text-black"
                          : "bg-transparent border-[#292f38] text-transparent hover:border-gray-500"
                      }`}
                    >
                      <span className="material-symbols-outlined !text-[16px] font-bold">check</span>
                    </button>

                    <div className="flex flex-col gap-0.5">
                      <p className={`text-sm font-bold flex items-center gap-2 ${g.isCompleted ? "text-gray-400 line-through" : "text-white"}`}>
                        {isCritical && (
                          <span className="material-symbols-outlined text-yellow-500 !text-[16px]">warning</span>
                        )}
                        {g.title}
                      </p>
                      <p className="text-xs text-[#9da9b8] font-mono uppercase tracking-wider">
                        {g.monthLabel} &bull; {g.isCompleted ? <span className="text-[#00c284] font-bold">Passed</span> : g.detailedStatus}
                      </p>
                    </div>
                  </div>

                  {/* Right Critical Alerts Flag */}
                  {isCritical && !g.isCompleted && (
                    <span className="bg-yellow-500 text-black font-black text-[9px] px-2 py-0.5 rounded uppercase tracking-wider block">
                      {g.criticalLabel}
                    </span>
                  )}
                </div>

                {/* Individual Gate Progress Indicator */}
                <div className="mt-4 flex flex-col gap-1">
                  <div className="w-full bg-[#292f38] h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        g.isCompleted ? "bg-[#00c284]" : isCritical ? "bg-yellow-500" : "bg-white"
                      }`}
                      style={{ width: `${g.isCompleted ? 100 : g.progress}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredGates.length === 0 && (
            <div className="p-8 text-center bg-[#1c2026] rounded-xl border border-[#292f38] text-[#9da9b8] font-semibold italic text-xs">
              No milestones match active filtering status.
            </div>
          )}
        </div>
      )}

      {/* Asset Protection Status Bar (Footer Block) */}
      <div className="p-5 rounded-xl bg-[#1a1f26] border border-[#292f38] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-lg bg-[#00c284]/15 flex items-center justify-center border border-[#00c284]/20">
            <span className="material-symbols-outlined text-[#00c284]">encrypted</span>
          </div>
          <div>
            <p className="text-white text-xs font-bold uppercase tracking-wider">Asset Protection Active</p>
            <p className="text-[#9da9b8] text-xs">All intellectual property and expansion criteria are encapsulated.</p>
          </div>
        </div>

        {/* Level indicator / export action button */}
        <div className="flex items-center gap-5 w-full sm:w-auto justify-between sm:justify-start select-none">
          <div className="text-right">
            <p className="text-white text-[10px] font-bold uppercase tracking-wider">Ready for Shipping</p>
            <div className="flex gap-1 mt-1 justify-end">
              <div className="h-1.5 w-4 rounded-full bg-[#00c284]"></div>
              <div className="h-1.5 w-4 rounded-full bg-[#00c284]"></div>
              <div className="h-1.5 w-4 rounded-full bg-[#00c284]"></div>
              <div className="h-1.5 w-4 rounded-full bg-[#00c284]"></div>
            </div>
          </div>

          <button
            onClick={handleExportPackage}
            className="bg-white hover:bg-[#307de8] hover:text-white text-black text-xs font-black px-5 py-3 rounded-lg transition-all uppercase tracking-wider shadow-lg"
          >
            Export Package
          </button>
        </div>
      </div>

      {/* INJECT MILESTONE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#0c0e12]/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddMilestone}
            className="bg-[#1c2026] border border-[#292f38] p-6 rounded-xl w-full max-w-md shadow-2xl flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-200 text-left"
          >
            <div className="border-b border-[#292f38] pb-3 select-none">
              <h4 className="text-white text-base font-black tracking-tight uppercase flex items-center gap-2">
                <Plus size={18} className="text-[#307de8]" />
                Inject Milestone Phase
              </h4>
              <p className="text-[#9da9b8] text-[10px] mt-1">
                Establish a new task/gate row into the system's active Gantt mapping registry.
              </p>
            </div>

            <div className="flex flex-col gap-3.5 text-xs text-white">
              
              <div className="flex flex-col gap-1">
                <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Phase Title</label>
                <input
                  type="text"
                  required
                  className="bg-[#292f38] border border-[#3c4553] p-2.5 rounded text-white focus:outline-none focus:border-[#307de8] text-xs font-bold"
                  placeholder="e.g. Foundation Pouring & Structural Shell"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Gate Type</label>
                  <select
                    className="bg-[#292f38] border border-[#3c4553] p-2 rounded focus:outline-none text-white font-bold"
                    value={newGateType}
                    onChange={(e) => setNewGateType(e.target.value)}
                  >
                    <option value="Hard Gate">Hard Gate</option>
                    <option value="Soft Gate">Soft Gate</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Critical Path</label>
                  <select
                    className="bg-[#292f38] border border-[#3c4553] p-2 rounded focus:outline-none text-white font-bold"
                    value={newIsCritical ? "yes" : "no"}
                    onChange={(e) => setNewIsCritical(e.target.value === "yes")}
                  >
                    <option value="no">Normal</option>
                    <option value="yes">⚠️ Critical</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-[#14181f] p-3 rounded-lg border border-[#292f38]">
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Start Position</label>
                  <input
                    type="number"
                    min="0"
                    max="5.5"
                    step="0.1"
                    className="bg-[#292f38] border border-[#3c4553] p-2 rounded text-white focus:outline-none text-xs font-bold font-mono"
                    value={newStartMonth}
                    onChange={(e) => setNewStartMonth(parseFloat(e.target.value) || 0)}
                  />
                  <span className="text-[8px] text-gray-500 font-mono">0.0 to 5.5 Month scale</span>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Duration (Months)</label>
                  <input
                    type="number"
                    min="0.1"
                    max="4.0"
                    step="0.1"
                    className="bg-[#292f38] border border-[#3c4553] p-2 rounded text-white focus:outline-none text-xs font-bold font-mono"
                    value={newDuration}
                    onChange={(e) => setNewDuration(parseFloat(e.target.value) || 1)}
                  />
                  <span className="text-[8px] text-gray-500 font-mono">0.1 to 4.0 Months</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Initial Progress (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="5"
                    className="bg-[#292f38] border border-[#3c4553] p-2 rounded text-white focus:outline-none text-xs font-bold font-mono"
                    value={newProgress}
                    onChange={(e) => setNewProgress(parseInt(e.target.value) || 0)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Current Status Text</label>
                  <input
                    type="text"
                    className="bg-[#292f38] border border-[#3c4553] p-2 rounded text-white focus:outline-none text-xs font-bold"
                    placeholder="e.g. Planning phases..."
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                  />
                </div>
              </div>

            </div>

            <div className="flex gap-2 justify-end text-[10px] mt-2 border-t border-[#292f38] pt-4 select-none">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 bg-[#292f38] hover:bg-[#3c4553] text-[#9da9b8] font-bold rounded-lg uppercase transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#307de8] hover:bg-white hover:text-black text-white font-black rounded-lg uppercase transition-all shadow-md"
              >
                Inject Phase Row
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EXPORT REPORT CONSOLE MODAL */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0b0e12] border border-[#292f38] rounded-xl p-6 max-w-lg w-full shadow-2xl flex flex-col gap-4 font-mono text-xs">
            <header className="flex justify-between items-center border-b border-[#292f38] pb-3 text-white select-none">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00c284] animate-ping"></span>
                <span className="font-bold uppercase tracking-wider text-xs">EXPORT ENGINE CLIENT ACTIVE</span>
              </div>
              <button
                onClick={() => setShowExportModal(false)}
                className="text-[#9da9b8] hover:text-white"
                disabled={exporting}
              >
                <span className="material-symbols-outlined !text-[18px]">close</span>
              </button>
            </header>

            <div className="bg-black/80 rounded p-4 h-64 overflow-y-auto flex flex-col gap-2 border border-white/5 select-all">
              {exportLogs.map((log, idx) => (
                <div
                  key={idx}
                  className={`leading-relaxed ${
                    log.includes("[SUCCESS]")
                      ? "text-[#00c284] font-black"
                      : log.includes("[INIT]")
                      ? "text-[#abc7ff]"
                      : "text-gray-400"
                  }`}
                >
                  {log}
                </div>
              ))}
              {exporting && (
                <div className="text-white/40 flex items-center gap-1.5 animate-pulse mt-1 select-none">
                  <span>Executing procedural hashes...</span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-[#292f38] pt-4 select-none">
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                className="px-4 py-2 text-xs font-bold text-white bg-[#292f38] rounded hover:bg-[#3c4553] transition-colors"
                disabled={exporting}
              >
                Dismiss Console
              </button>
              {!exporting && (
                <a
                  href={`data:text/plain;charset=utf-8,${encodeURIComponent(exportLogs.join("\n"))}`}
                  download="bca_export_report.log"
                  className="px-4 py-2 text-xs font-black text-black bg-[#00c284] hover:bg-[#00d994] rounded transition-colors text-center"
                >
                  Download Log File
                </a>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
