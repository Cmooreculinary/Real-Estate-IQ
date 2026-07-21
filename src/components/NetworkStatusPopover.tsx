import React, { useState, useEffect, useMemo } from "react";
import {
  Activity,
  Users,
  Wifi,
  RefreshCw,
  Clock,
  Database,
  Terminal,
  Layers,
  Sparkles,
  GitCommit,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

interface TimelineEvent {
  id: string;
  time: string;
  event: string;
  load: number;
  users: number;
  latency: number;
  status: "success" | "warning" | "info";
  details: string;
}

interface NetworkStatusPopoverProps {
  theme: "dark" | "light";
}

const HISTORIC_EVENTS: TimelineEvent[] = [
  {
    id: "evt-4",
    time: "07:33",
    event: "Linter Handshake Verified",
    load: 14.8,
    users: 28,
    latency: 12,
    status: "success",
    details: "All TypeScript build validations completed. System status green."
  },
  {
    id: "evt-3",
    time: "07:26",
    event: "Smart Growth Engine Active",
    load: 26.4,
    users: 24,
    latency: 18,
    status: "success",
    details: "Interactive Revenue projection & capital compounding subroutines booted."
  },
  {
    id: "evt-2",
    time: "07:05",
    event: "Demographic Datasets Synced",
    load: 42.1,
    users: 19,
    latency: 22,
    status: "info",
    details: "Synchronized global population density metrics across 12 target corridors."
  },
  {
    id: "evt-1",
    time: "06:45",
    event: "Geographic Hotspot Indexer Online",
    load: 18.5,
    users: 11,
    latency: 15,
    status: "success",
    details: "Primary server cluster established. Active telemetry tracking started."
  }
];

export default function NetworkStatusPopover({ theme }: NetworkStatusPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Real-time live stats
  const [liveLoad, setLiveLoad] = useState(16.4);
  const [liveUsers, setLiveUsers] = useState(28);
  const [liveLatency, setLiveLatency] = useState(14);
  const [lastRefreshed, setLastRefreshed] = useState<string>("");

  // Timeline-travel selector state. "live" or one of the historic event IDs.
  const [selectedTimelineId, setSelectedTimelineId] = useState<string>("live");

  // Initialize the time
  useEffect(() => {
    const now = new Date();
    setLastRefreshed(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  }, []);

  // Live updates simulator: change values slightly every few seconds to look active
  useEffect(() => {
    const interval = setInterval(() => {
      if (selectedTimelineId === "live") {
        setLiveLoad(prev => {
          const delta = (Math.random() - 0.5) * 3;
          return Math.max(10, Math.min(35, parseFloat((prev + delta).toFixed(1))));
        });
        setLiveUsers(prev => {
          const delta = Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0;
          return Math.max(20, Math.min(45, prev + delta));
        });
        setLiveLatency(prev => {
          const delta = Math.round((Math.random() - 0.5) * 4);
          return Math.max(8, Math.min(25, prev + delta));
        });
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [selectedTimelineId]);

  const handleManualRefresh = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsRefreshing(true);
    
    setTimeout(() => {
      const now = new Date();
      setLastRefreshed(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      
      if (selectedTimelineId === "live") {
        setLiveLoad(parseFloat((12 + Math.random() * 10).toFixed(1)));
        setLiveUsers(25 + Math.floor(Math.random() * 8));
        setLiveLatency(11 + Math.floor(Math.random() * 6));
      } else {
        // Just flash the refresh animation for historic ones
      }
      setIsRefreshing(false);
    }, 600);
  };

  // Determine which stats to show based on timeline-travel selection
  const currentStats = useMemo(() => {
    if (selectedTimelineId === "live") {
      return {
        load: liveLoad,
        users: liveUsers,
        latency: liveLatency,
        title: "Live Connection",
        desc: "Monitoring real-time user actions, telemetry streams, and expansion queries.",
        status: "success"
      };
    }
    const found = HISTORIC_EVENTS.find(e => e.id === selectedTimelineId);
    if (found) {
      return {
        load: found.load,
        users: found.users,
        latency: found.latency,
        title: found.event,
        desc: found.details,
        status: found.status
      };
    }
    return { load: 0, users: 0, latency: 0, title: "Unknown State", desc: "", status: "info" };
  }, [selectedTimelineId, liveLoad, liveUsers, liveLatency]);

  return (
    <div 
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      id="bca-network-status-popover-container"
    >
      {/* Interactive Status Indicator Pill Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] select-none transition-all cursor-pointer ${
          isOpen
            ? "border-orange-500/50 bg-orange-500/10 text-orange-400 font-bold"
            : theme === "dark" 
              ? "bg-[#292f38] border-white/5 text-gray-300 hover:border-white/10 hover:bg-[#343b46]" 
              : "bg-gray-100 border-[#e2e8f0] text-gray-700 hover:bg-gray-200"
        }`}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00c284] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00c284]"></span>
        </span>
        <span className="font-semibold uppercase tracking-wider text-[9px]">Active Sector</span>
      </button>

      {/* Popover Card */}
      {isOpen && (
        <div className={`absolute right-0 bottom-full sm:bottom-auto sm:top-full mt-2 w-80 rounded-2xl border p-5 shadow-2xl backdrop-blur-xl z-50 transition-all duration-200 animate-in fade-in-50 slide-in-from-bottom-2 ${
          theme === "dark"
            ? "bg-[#181d24]/95 border-[#2b323c] text-white shadow-black/80"
            : "bg-white/95 border-gray-200 text-gray-900 shadow-gray-200/50"
        }`}>
          {/* Header */}
          <div className="flex items-center justify-between border-b border-orange-500/10 pb-3.5 mb-3.5">
            <div className="flex items-center gap-2">
              <Activity className="text-orange-500 shrink-0" size={15} />
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest text-orange-500">BCAz Neural Hub</h4>
                <p className="text-[9px] text-gray-400 font-mono">Status: Stream Cleared</p>
              </div>
            </div>
            
            {/* Manual refresh button */}
            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className={`p-1.5 rounded-md border transition-all cursor-pointer ${
                theme === "dark"
                  ? "bg-black/30 border-white/5 text-gray-400 hover:text-white hover:bg-black/50"
                  : "bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-black"
              }`}
              title="Poll network health database"
            >
              <RefreshCw size={11} className={`${isRefreshing ? "animate-spin text-orange-500" : ""}`} />
            </button>
          </div>

          {/* Active Node Stats Grid */}
          <div className="grid grid-cols-3 gap-2.5 mb-4">
            {/* System Load */}
            <div className={`p-2.5 rounded-lg border text-center ${
              theme === "dark" ? "bg-black/20 border-white/5" : "bg-gray-50 border-gray-100"
            }`}>
              <span className="block text-[8px] text-gray-500 uppercase tracking-wider font-mono">CPU Load</span>
              <span className="text-xs font-black font-mono text-orange-400">{currentStats.load}%</span>
            </div>

            {/* Active Nodes */}
            <div className={`p-2.5 rounded-lg border text-center ${
              theme === "dark" ? "bg-black/20 border-white/5" : "bg-gray-50 border-gray-100"
            }`}>
              <span className="block text-[8px] text-gray-500 uppercase tracking-wider font-mono">Active Nodes</span>
              <span className="text-xs font-black font-mono text-emerald-400">{currentStats.users}</span>
            </div>

            {/* Latency */}
            <div className={`p-2.5 rounded-lg border text-center ${
              theme === "dark" ? "bg-black/20 border-white/5" : "bg-gray-50 border-gray-100"
            }`}>
              <span className="block text-[8px] text-gray-500 uppercase tracking-wider font-mono">Latency</span>
              <span className="text-xs font-black font-mono text-blue-400">{currentStats.latency}ms</span>
            </div>
          </div>

          {/* Travel State Description Block */}
          <div className={`p-3 rounded-lg border mb-4 text-[10px] leading-relaxed ${
            theme === "dark" ? "bg-orange-500/[0.02] border-orange-500/10" : "bg-orange-50 border-orange-100"
          }`}>
            <div className="flex items-center gap-1.5 font-bold mb-1 text-orange-500">
              <span className="size-1.5 rounded-full bg-orange-500"></span>
              <span>{currentStats.title}</span>
            </div>
            <p className="text-gray-400 text-[10px]">{currentStats.desc}</p>
          </div>

          {/* Interactive Timelines Title */}
          <div className="flex items-center justify-between mb-3 text-[9px] font-black uppercase tracking-wider text-gray-500">
            <span>Interactive Node Timeline</span>
            <span className="text-orange-500 font-mono">Time Travel Mode</span>
          </div>

          {/* Real Timeline */}
          <div className="flex flex-col gap-2 border-l border-white/10 ml-2 pl-3">
            
            {/* Live Indicator Selector */}
            <div 
              onClick={() => setSelectedTimelineId("live")}
              className={`group flex items-center justify-between text-[10px] py-1 px-2 rounded-lg cursor-pointer border transition-all ${
                selectedTimelineId === "live"
                  ? "bg-orange-500/15 border-orange-500/30 text-orange-400 font-bold"
                  : "border-transparent text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`size-1.5 rounded-full bg-emerald-400 group-hover:scale-125 transition-transform ${selectedTimelineId === "live" ? "animate-pulse" : ""}`}></span>
                <span>Live Feed</span>
              </div>
              <span className="text-[8px] text-gray-500 font-mono">Real-time</span>
            </div>

            {/* Historic Timeline Events */}
            {HISTORIC_EVENTS.map(evt => (
              <div 
                key={evt.id}
                onClick={() => setSelectedTimelineId(evt.id)}
                className={`group flex items-center justify-between text-[10px] py-1 px-2 rounded-lg cursor-pointer border transition-all ${
                  selectedTimelineId === evt.id
                    ? "bg-orange-500/15 border-orange-500/30 text-orange-400 font-bold"
                    : "border-transparent text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`size-1.5 rounded-full transition-transform group-hover:scale-125 ${
                    evt.status === "success" 
                      ? "bg-emerald-400/70" 
                      : evt.status === "warning" 
                        ? "bg-amber-400/70" 
                        : "bg-blue-400/70"
                  }`}></span>
                  <span className="truncate max-w-[130px]">{evt.event}</span>
                </div>
                <span className="text-[8px] text-gray-500 font-mono">{evt.time}</span>
              </div>
            ))}

          </div>

          {/* Footer Timestamp */}
          <div className="flex items-center gap-1 mt-4 pt-3.5 border-t border-white/5 text-[9px] text-gray-500 font-mono justify-between">
            <span className="flex items-center gap-1">
              <Clock size={9} />
              Last Handshake:
            </span>
            <span className="text-gray-400 font-bold">{lastRefreshed}</span>
          </div>

        </div>
      )}
    </div>
  );
}
