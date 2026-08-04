import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ExportLogEntry } from "../types";
import { useAccessGate } from "../access/AccessGate";
import { 
  FileJson, FileSpreadsheet, X, Sparkles, Send, Trash2, 
  HelpCircle, ChevronRight, AlertTriangle, BookOpen, 
  Lightbulb, RefreshCw, Copy, CheckCircle
} from "lucide-react";

interface ExportExpertDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  theme: "dark" | "light";
  activeConceptName: string;
}

export default function ExportExpertDrawer({ 
  isOpen, 
  onClose, 
  theme,
  activeConceptName 
}: ExportExpertDrawerProps) {
  const { requirePaidAccess } = useAccessGate();
  const [logs, setLogs] = useState<ExportLogEntry[]>([]);
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Chat state
  const [chatHistory, setChatHistory] = useState<{ role: "user" | "model"; content: string }[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [copied, setCopied] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load export logs from localStorage
  const loadLogs = () => {
    try {
      const saved = localStorage.getItem("bca_expansion_iq_export_history");
      if (saved) {
        const parsed = JSON.parse(saved);
        setLogs(parsed);
        if (parsed.length > 0 && !selectedLogId) {
          setSelectedLogId(parsed[0].id);
        }
      } else {
        setLogs([]);
      }
    } catch (e) {
      console.error("Failed to load export history:", e);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadLogs();
      setError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    // Scroll to bottom of chat when chat history updates
    if (chatHistory.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatHistory]);

  const selectedLog = logs.find(log => log.id === selectedLogId) || null;

  // Run strategic audit analysis via server endpoint
  const handleAnalyze = async () => {
    if (!requirePaidAccess("Run an expert expansion audit")) return;
    if (!selectedLog) return;
    setAnalyzing(true);
    setError(null);

    try {
      const res = await fetch("/api/expert/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ exportLog: selectedLog })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with ${res.status}`);
      }

      const data = await res.json();
      
      // Update log in state and localStorage
      const updatedLogs = logs.map(l => {
        if (l.id === selectedLog.id) {
          return { ...l, analysis: data.analysis };
        }
        return l;
      });

      setLogs(updatedLogs);
      localStorage.setItem("bca_expansion_iq_export_history", JSON.stringify(updatedLogs));
      
      // Reset chat history when starting a fresh analysis
      setChatHistory([
        { role: "model", content: "Executive Strategy Audit complete. Review my report above, or feel free to ask me any questions about our localized real estate, demographics, and development sequencing." }
      ]);
    } catch (err: any) {
      console.error("Analysis failed:", err);
      setError(err.message || "Failed to contact Gemini Expert.");
    } finally {
      setAnalyzing(false);
    }
  };

  // Send message to Expert Chat via server endpoint
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requirePaidAccess("Chat with the expansion expert")) return;
    if (!inputMessage.trim() || !selectedLog || sendingMessage) return;

    const userMsg = inputMessage.trim();
    setInputMessage("");
    setSendingMessage(true);
    setError(null);

    const newHistory = [...chatHistory, { role: "user" as const, content: userMsg }];
    setChatHistory(newHistory);

    try {
      const res = await fetch("/api/expert/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: newHistory,
          exportLog: selectedLog
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with ${res.status}`);
      }

      const data = await res.json();
      setChatHistory([...newHistory, { role: "model", content: data.text }]);
    } catch (err: any) {
      console.error("Chat failed:", err);
      setError(err.message || "Failed to communicate with Gemini Expert.");
      // Rollback user message from screen if it failed to proceed
    } finally {
      setSendingMessage(false);
    }
  };

  // Remove a specific log
  const handleDeleteLog = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!requirePaidAccess("Delete an export record")) return;
    const updated = logs.filter(log => log.id !== id);
    setLogs(updated);
    localStorage.setItem("bca_expansion_iq_export_history", JSON.stringify(updated));
    if (selectedLogId === id) {
      setSelectedLogId(updated.length > 0 ? updated[0].id : null);
    }
  };

  // Copy Analysis to clipboard
  const handleCopyAnalysis = () => {
    if (!requirePaidAccess("Copy the expert analysis")) return;
    if (!selectedLog?.analysis) return;
    navigator.clipboard.writeText(selectedLog.analysis);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Mock a new export directly to populate history if empty
  const handleMockExport = () => {
    if (!requirePaidAccess("Create a sample export record")) return;
    const timestamp = new Date().toISOString();
    const mockId = `mock_${Date.now()}`;
    const mockEntry: ExportLogEntry = {
      id: mockId,
      timestamp,
      format: "JSON",
      fileName: `Expansion_IQ_DirectLog_${timestamp.slice(0, 10)}.json`,
      stats: {
        totalAcquisitions: 3,
        lockedCities: ["Austin", "London", "Singapore"],
        conceptName: activeConceptName || "Bespoke Culinary Bistro",
        currentTheme: theme
      }
    };

    const updated = [mockEntry, ...logs];
    setLogs(updated);
    localStorage.setItem("bca_expansion_iq_export_history", JSON.stringify(updated));
    setSelectedLogId(mockId);
    setChatHistory([]);
    setError(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Blur */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs cursor-pointer"
          />

          {/* Sliding Drawer Container */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className={`fixed right-0 top-0 bottom-0 z-50 w-full max-w-xl flex flex-col shadow-2xl border-l transition-colors duration-200 ${
              theme === "dark" 
                ? "bg-[#1c2026] border-[#292f38] text-white" 
                : "bg-white border-gray-200 text-gray-900"
            }`}
            id="smart-export-expert-panel"
          >
            {/* Header */}
            <div className={`p-4 border-b flex justify-between items-center shrink-0 ${
              theme === "dark" ? "border-white/5" : "border-gray-200"
            }`}>
              <div className="flex items-center gap-2.5">
                <div className="size-8 rounded bg-[#307de8]/15 text-[#307de8] flex items-center justify-center font-black">
                  <Sparkles className="size-4 animate-pulse" />
                </div>
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider leading-none">
                    Export History & AI Expert
                  </h2>
                  <p className={`text-[10px] mt-0.5 ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>
                    Audit saved logs, run CapEx reviews, and formulate rollout strategies.
                  </p>
                </div>
              </div>
              <button 
                onClick={onClose} 
                className={`p-1.5 rounded-full hover:bg-black/10 cursor-pointer transition-colors ${
                  theme === "dark" ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-black"
                }`}
              >
                <X className="size-4.5" />
              </button>
            </div>

            {/* Error Notification */}
            {error && (
              <div className="bg-red-500/10 border-y border-red-500/20 text-red-400 p-3.5 text-xs flex items-center gap-2.5 shrink-0">
                <AlertTriangle className="size-4.5 shrink-0 text-red-400" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold">Expert Connection Interrupted</p>
                  <p className="text-[10px] opacity-80 truncate">{error}</p>
                </div>
              </div>
            )}

            {/* Main Content Pane (Split Layout: List & Active Audit) */}
            <div className="flex-1 overflow-hidden flex flex-col">
              
              {/* Top Section: Export History Logs List */}
              <div className={`p-4 border-b shrink-0 flex flex-col gap-2 ${
                theme === "dark" ? "bg-black/10 border-white/5" : "bg-gray-50 border-gray-200"
              }`}>
                <div className="flex justify-between items-center">
                  <span className={`text-[9px] font-black uppercase tracking-widest ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}>
                    Export Records History ({logs.length})
                  </span>
                  {logs.length === 0 && (
                    <button
                      onClick={handleMockExport}
                      className="text-[9px] font-black uppercase tracking-wider text-[#307de8] hover:underline cursor-pointer"
                    >
                      Instant Direct-Log Mock
                    </button>
                  )}
                </div>

                {logs.length === 0 ? (
                  <div className={`border border-dashed p-4 rounded-lg text-center ${
                    theme === "dark" ? "border-white/10" : "border-gray-300"
                  }`}>
                    <p className="text-xs opacity-65">No exports logged in this session yet.</p>
                    <p className="text-[10px] text-gray-500 mt-1 max-w-sm mx-auto">
                      Any dynamic report you download as JSON or CSV will be logged here automatically.
                    </p>
                    <button
                      onClick={handleMockExport}
                      className="mt-3 inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#307de8] text-white text-[10px] font-black uppercase tracking-wider cursor-pointer hover:bg-[#307de8]/90 transition-colors"
                    >
                      Create Historical Sample
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin select-none">
                    {logs.map((log) => {
                      const isSelected = log.id === selectedLogId;
                      const isJson = log.format === "JSON";
                      const dateStr = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                      
                      return (
                        <button
                          key={log.id}
                          onClick={() => {
                            setSelectedLogId(log.id);
                            setChatHistory([]);
                            setError(null);
                          }}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-left shrink-0 transition-all cursor-pointer ${
                            isSelected 
                              ? "bg-[#307de8]/15 border-[#307de8] text-[#307de8]"
                              : theme === "dark"
                                ? "bg-[#111418] border-white/5 hover:border-white/15 text-gray-300"
                                : "bg-white border-gray-200 hover:border-gray-300 text-gray-700 shadow-xs"
                          }`}
                        >
                          {isJson ? (
                            <FileJson className={`size-4.5 shrink-0 ${isSelected ? "text-[#307de8]" : "text-amber-500"}`} />
                          ) : (
                            <FileSpreadsheet className={`size-4.5 shrink-0 ${isSelected ? "text-[#307de8]" : "text-[#00c284]"}`} />
                          )}
                          <div>
                            <p className="text-[10px] font-black max-w-[120px] truncate leading-tight">
                              {log.fileName}
                            </p>
                            <p className="text-[8px] opacity-60 font-mono mt-0.5">
                              {dateStr} • {log.stats.totalAcquisitions} Locks
                            </p>
                          </div>
                          <button
                            onClick={(e) => handleDeleteLog(log.id, e)}
                            className="p-1 rounded-md hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors cursor-pointer"
                            title="Remove log entry"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Bottom Section: Active Audit & Chat */}
              <div className="flex-1 overflow-y-auto flex flex-col min-h-0">
                {selectedLog ? (
                  <div className="p-4 flex flex-col gap-4 flex-grow">
                    
                    {/* Log Details Widget */}
                    <div className={`p-3.5 rounded-lg border flex flex-col gap-2 ${
                      theme === "dark" ? "bg-black/15 border-white/5" : "bg-gray-50 border-gray-200"
                    }`}>
                      <div className="flex justify-between items-center border-b pb-1.5 border-dashed border-inherit">
                        <span className="text-[10px] font-black uppercase tracking-wider opacity-70">
                          Export Log Details
                        </span>
                        <span className="text-[9px] font-mono opacity-50">ID: {selectedLog.id}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-[11px]">
                        <div>
                          <p className="text-gray-400">Target Concept</p>
                          <p className="font-bold text-xs mt-0.5 truncate">{selectedLog.stats.conceptName}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Total Site Locks</p>
                          <p className="font-bold text-xs mt-0.5">{selectedLog.stats.totalAcquisitions} Properties</p>
                        </div>
                      </div>
                      <div className="text-[11px] mt-1.5">
                        <p className="text-gray-400 mb-1">Acquired Development Cities</p>
                        {selectedLog.stats.lockedCities.length === 0 ? (
                          <span className="text-red-400 italic">No acquisitions locked inside this export.</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {selectedLog.stats.lockedCities.map((city) => (
                              <span 
                                key={city} 
                                className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                                  theme === "dark" ? "bg-white/[0.05] text-gray-300" : "bg-gray-200/60 text-gray-800"
                                }`}
                              >
                                {city}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* AI Expert Strategy Audit Result */}
                    {!selectedLog.analysis ? (
                      <div className="flex-1 flex flex-col items-center justify-center py-8 text-center px-4">
                        <div className="size-12 rounded-full bg-[#307de8]/10 text-[#307de8] flex items-center justify-center mb-3">
                          <Sparkles className="size-6 animate-spin duration-3000" />
                        </div>
                        <h4 className="text-sm font-black uppercase tracking-wider">AI Executive Real Estate Audit</h4>
                        <p className={`text-xs mt-1.5 max-w-sm mx-auto ${
                          theme === "dark" ? "text-gray-400" : "text-gray-500"
                        }`}>
                          Run a corporate strategy review for this export. The AI Expert will analyze rent ceilings, prime cost guidelines, CapEx payloads, and sub-market logistics.
                        </p>
                        <button
                          onClick={handleAnalyze}
                          disabled={analyzing}
                          className="mt-4 flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#307de8] hover:bg-[#2067cb] text-white text-xs font-black uppercase tracking-widest cursor-pointer transition-all active:scale-98 disabled:opacity-50"
                        >
                          {analyzing ? (
                            <>
                              <RefreshCw className="size-4 animate-spin" />
                              <span>Analyzing Metrics...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="size-4" />
                              <span>Generate Strategic Audit</span>
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-4">
                        
                        {/* Markdown Analysis Card */}
                        <div className={`p-4 rounded-xl border flex flex-col gap-3 relative overflow-hidden ${
                          theme === "dark" ? "bg-[#111418] border-white/5" : "bg-gray-50/50 border-gray-200"
                        }`}>
                          <div className="flex justify-between items-center border-b pb-2 border-dashed border-inherit">
                            <span className="text-[10px] font-black uppercase tracking-wider text-[#307de8] flex items-center gap-1.5">
                              <BookOpen className="size-3.5" />
                              EXECUTIVE PORTFOLIO STRATEGY REPORT
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={handleCopyAnalysis}
                                className={`p-1.5 rounded hover:bg-black/10 cursor-pointer transition-colors ${
                                  theme === "dark" ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-black"
                                }`}
                                title="Copy Portfolio Report"
                              >
                                {copied ? <CheckCircle className="size-3.5 text-[#00c284]" /> : <Copy className="size-3.5" />}
                              </button>
                              <button
                                onClick={handleAnalyze}
                                disabled={analyzing}
                                className={`p-1.5 rounded hover:bg-black/10 cursor-pointer transition-colors ${
                                  theme === "dark" ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-black"
                                }`}
                                title="Re-generate Portfolio Report"
                              >
                                <RefreshCw className={`size-3.5 ${analyzing ? "animate-spin" : ""}`} />
                              </button>
                            </div>
                          </div>

                          {/* Markdown Rendered Area */}
                          <div className={`text-xs leading-relaxed space-y-3.5 select-text overflow-y-auto max-h-[300px] pr-2 scrollbar-thin ${
                            theme === "dark" ? "text-gray-300" : "text-gray-700"
                          }`}>
                            {selectedLog.analysis.split("\n").map((line, idx) => {
                              // Render headers nicely
                              if (line.startsWith("###") || line.startsWith("1.") || line.startsWith("2.") || line.startsWith("3.") || line.startsWith("4.")) {
                                return (
                                  <h4 key={idx} className={`font-black uppercase tracking-wider text-[11px] pt-1 mt-3 flex items-center gap-1.5 ${
                                    theme === "dark" ? "text-white" : "text-gray-900"
                                  }`}>
                                    {line.replace("###", "").trim()}
                                  </h4>
                                );
                              }
                              // Bullet list spacing
                              if (line.trim().startsWith("-") || line.trim().startsWith("*")) {
                                return (
                                  <div key={idx} className="flex gap-2 pl-2">
                                    <span className="text-[#307de8] shrink-0">•</span>
                                    <span>{line.trim().substring(1).trim()}</span>
                                  </div>
                                );
                              }
                              return <p key={idx}>{line}</p>;
                            })}
                          </div>
                        </div>

                        {/* Export Advisor Interactive Assistant (Chat Module) */}
                        <div className={`p-4 rounded-xl border flex flex-col gap-3 ${
                          theme === "dark" ? "bg-[#111418]/60 border-white/5" : "bg-gray-100/50 border-gray-200"
                        }`}>
                          <div className="flex items-center gap-1.5 border-b pb-2 border-inherit">
                            <Lightbulb className="size-4 text-yellow-400" />
                            <span className="text-[10px] font-black uppercase tracking-wider">
                              Interactive Audit Consultation
                            </span>
                          </div>

                          {/* Chat Messages Log */}
                          <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-2 scrollbar-thin text-xs">
                            {chatHistory.length === 0 ? (
                              <p className="text-gray-400 italic text-center py-2">
                                Ask about lease sequencing, demographic targets, or ROI optimization on these specific locations.
                              </p>
                            ) : (
                              chatHistory.map((msg, idx) => {
                                const isUser = msg.role === "user";
                                return (
                                  <div key={idx} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                                    <div className={`max-w-[85%] rounded-lg p-2.5 leading-relaxed ${
                                      isUser 
                                        ? "bg-[#307de8] text-white" 
                                        : theme === "dark"
                                          ? "bg-white/[0.04] text-gray-300"
                                          : "bg-white text-gray-800 shadow-xs border border-gray-200"
                                    }`}>
                                      <p className="whitespace-pre-wrap">{msg.content}</p>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                            {sendingMessage && (
                              <div className="flex justify-start">
                                <div className={`max-w-[85%] rounded-lg p-2.5 flex items-center gap-2 ${
                                  theme === "dark" ? "bg-white/[0.04] text-gray-400" : "bg-white text-gray-500 shadow-xs border border-gray-200"
                                }`}>
                                  <RefreshCw className="size-3.5 animate-spin text-[#307de8]" />
                                  <span>Expert is evaluating financial metrics...</span>
                                </div>
                              </div>
                            )}
                            <div ref={chatEndRef} />
                          </div>

                          {/* Chat Input Field */}
                          <form onSubmit={handleSendMessage} className="flex gap-2">
                            <input
                              type="text"
                              value={inputMessage}
                              onChange={(e) => setInputMessage(e.target.value)}
                              disabled={sendingMessage}
                              placeholder="e.g., Which site has the strongest rent-to-revenue ratio?"
                              className={`flex-1 p-2 rounded-lg border text-xs focus:outline-none focus:border-[#307de8] ${
                                theme === "dark"
                                  ? "bg-black/35 border-white/5 text-white"
                                  : "bg-white border-gray-300 text-gray-900 shadow-inner"
                              }`}
                            />
                            <button
                              type="submit"
                              disabled={sendingMessage || !inputMessage.trim()}
                              className="px-3 py-2 rounded-lg bg-[#307de8] text-white hover:bg-[#2067cb] transition-colors flex items-center justify-center shrink-0 disabled:opacity-40 cursor-pointer"
                            >
                              <Send className="size-3.5" />
                            </button>
                          </form>
                        </div>

                      </div>
                    )}

                  </div>
                ) : (
                  <div className="flex-grow flex flex-col items-center justify-center text-center py-16 px-4">
                    <HelpCircle className="size-10 text-gray-400 mb-2.5" />
                    <h4 className="text-sm font-black uppercase tracking-wider">Select Export Record</h4>
                    <p className={`text-xs mt-1 max-w-xs mx-auto ${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}>
                      Click on any recorded export at the top to access the corporate strategists, audit reports, and localized real estate chats.
                    </p>
                  </div>
                )}
              </div>

            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
