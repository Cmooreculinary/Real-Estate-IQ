import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { Activity, Info, Sliders, TrendingUp, Compass, Globe } from "lucide-react";

interface Point {
  month: number;
  score: number;
  status: string;
}

interface MarketTrend {
  market: string;
  color: string;
  points: Point[];
}

const TREND_DATA: MarketTrend[] = [
  {
    market: "New York, NY",
    color: "#00e5a3", // Cyber Mint / Emerald Green
    points: [
      { month: 0, score: 35, status: "Feasibility Audit" },
      { month: 6, score: 68, status: "Site Sourcing" },
      { month: 12, score: 96, status: "Peak Window (Locked)" },
      { month: 18, score: 85, status: "Post-Launch Stabilization" },
      { month: 24, score: 70, status: "High Satiety" },
      { month: 30, score: 60, status: "Saturated" },
      { month: 36, score: 50, status: "Mature" }
    ]
  },
  {
    market: "Austin, TX",
    color: "#3b82f6", // Cobalt Blue
    points: [
      { month: 0, score: 20, status: "Demographic Recon" },
      { month: 6, score: 38, status: "Permitting Underway" },
      { month: 12, score: 62, status: "Negotiations Open" },
      { month: 18, score: 88, status: "Optimal Launch Window" },
      { month: 24, score: 92, status: "Peak Penetration" },
      { month: 30, score: 80, status: "Sustained Yield" },
      { month: 36, score: 75, status: "Market Consolidation" }
    ]
  },
  {
    market: "London, UK",
    color: "#ec4899", // Orchid Pink
    points: [
      { month: 0, score: 15, status: "Legal Alignment" },
      { month: 6, score: 45, status: "Lease Acquisitions" },
      { month: 12, score: 72, status: "Brand Licensing" },
      { month: 18, score: 90, status: "Optimal Launch Window" },
      { month: 24, score: 86, status: "Core Satiety Cap" },
      { month: 30, score: 80, status: "Stable Multi-Unit" },
      { month: 36, score: 75, status: "Consolidated" }
    ]
  },
  {
    market: "Tokyo, Japan",
    color: "#f59e0b", // Amber Gold
    points: [
      { month: 0, score: 10, status: "Entity Formative Stage" },
      { month: 6, score: 25, status: "Local Sourcing Partnerships" },
      { month: 12, score: 48, status: "Site Commitment" },
      { month: 18, score: 65, status: "Kitchen Commissioning" },
      { month: 24, score: 85, status: "Premium Window Opening" },
      { month: 30, score: 94, status: "Peak Activation" },
      { month: 36, score: 88, status: "Sustained Yield" }
    ]
  },
  {
    market: "Singapore",
    color: "#a855f7", // Royal Purple
    points: [
      { month: 0, score: 30, status: "Regulatory Clearing" },
      { month: 6, score: 55, status: "Premium Core Sourcing" },
      { month: 12, score: 82, status: "Optimal Launch Window" },
      { month: 18, score: 95, status: "Peak Expansion Velocity" },
      { month: 24, score: 88, status: "High Satiety" },
      { month: 30, score: 78, status: "Consolidation Stage" },
      { month: 36, score: 72, status: "Mature Market" }
    ]
  }
];

export default function ExpansionHorizonChart({ theme = "dark" }: { theme?: "dark" | "light" }) {
  const [selectedMarkets, setSelectedMarkets] = useState<string[]>([
    "New York, NY",
    "Austin, TX",
    "London, UK",
    "Tokyo, Japan"
  ]);

  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 350 });
  
  // Interactive Hover State
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);

  // Resize Listener
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        setDimensions({
          width: Math.max(width, 280),
          height: Math.min(Math.max(width * 0.45, 260), 360)
        });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Toggle selection
  const toggleMarket = (market: string) => {
    if (selectedMarkets.includes(market)) {
      if (selectedMarkets.length > 1) {
        setSelectedMarkets(selectedMarkets.filter((m) => m !== market));
      }
    } else {
      setSelectedMarkets([...selectedMarkets, market]);
    }
  };

  const months = [0, 6, 12, 18, 24, 30, 36];

  useEffect(() => {
    if (!svgRef.current) return;

    const { width, height } = dimensions;
    const margin = { top: 30, right: 35, bottom: 40, left: 45 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Clear previous SVG content
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Create container elements
    const mainGroup = svg
      .append("g")
      .attr("transform", `translate(${margin.left}, ${margin.top})`);

    // Define X & Y Scales
    const xScale = d3.scaleLinear().domain([0, 36]).range([0, innerWidth]);
    const yScale = d3.scaleLinear().domain([0, 100]).range([innerHeight, 0]);

    // Gridlines Generator - Horizontal
    const yGrid = d3.axisLeft(yScale)
      .tickSize(-innerWidth)
      .tickFormat(() => "")
      .ticks(5);

    mainGroup.append("g")
      .attr("class", "grid-lines-y")
      .call(yGrid)
      .selectAll("line")
      .style("stroke", theme === "dark" ? "rgba(48, 54, 61, 0.25)" : "rgba(226, 232, 240, 0.8)")
      .style("stroke-dasharray", "3,3");

    // Gridlines Generator - Vertical
    const xGrid = d3.axisBottom(xScale)
      .tickSize(-innerHeight)
      .tickFormat(() => "")
      .tickValues(months);

    mainGroup.append("g")
      .attr("class", "grid-lines-x")
      .call(xGrid)
      .selectAll("line")
      .style("stroke", theme === "dark" ? "rgba(48, 54, 61, 0.25)" : "rgba(226, 232, 240, 0.8)")
      .style("stroke-dasharray", "3,3");

    // Remove outer box lines of grids
    mainGroup.selectAll(".grid-lines-y .domain, .grid-lines-x .domain").remove();

    // Style the axes
    const xAxis = d3.axisBottom(xScale)
      .tickValues(months)
      .tickFormat((d) => `M${d}`);

    const yAxis = d3.axisLeft(yScale)
      .ticks(5)
      .tickFormat((d) => `${d}%`);

    // Add Axes
    const xAxisGroup = mainGroup.append("g")
      .attr("transform", `translate(0, ${innerHeight})`)
      .call(xAxis);

    xAxisGroup.selectAll("text")
      .style("fill", theme === "dark" ? "#8b949e" : "#4b5563")
      .style("font-family", "JetBrains Mono, monospace")
      .style("font-size", "10px")
      .style("font-weight", "600");

    xAxisGroup.select(".domain")
      .style("stroke", theme === "dark" ? "#30363d" : "#cbd5e1");
    xAxisGroup.selectAll("line")
      .style("stroke", theme === "dark" ? "#30363d" : "#cbd5e1");

    const yAxisGroup = mainGroup.append("g")
      .call(yAxis);

    yAxisGroup.selectAll("text")
      .style("fill", theme === "dark" ? "#8b949e" : "#4b5563")
      .style("font-family", "JetBrains Mono, monospace")
      .style("font-size", "10px")
      .style("font-weight", "600");

    yAxisGroup.select(".domain")
      .style("stroke", theme === "dark" ? "#30363d" : "#cbd5e1");
    yAxisGroup.selectAll("line")
      .style("stroke", theme === "dark" ? "#30363d" : "#cbd5e1");

    // Add Drop Shadow Defs
    const defs = svg.append("defs");
    TREND_DATA.forEach((t, i) => {
      const filter = defs.append("filter")
        .attr("id", `glow-${i}`)
        .attr("height", "130%");
      
      filter.append("feGaussianBlur")
        .attr("in", "SourceAlpha")
        .attr("stdDeviation", "4")
        .attr("result", "blur");

      filter.append("feOffset")
        .attr("in", "blur")
        .attr("dx", "0")
        .attr("dy", "3")
        .attr("result", "offsetBlur");

      const merge = filter.append("feMerge");
      merge.append("feMergeNode").attr("in", "offsetBlur");
      merge.append("feMergeNode").attr("in", "SourceGraphic");
    });

    // Create Line Generator
    const lineGenerator = d3.line<Point>()
      .x((d) => xScale(d.month))
      .y((d) => yScale(d.score))
      .curve(d3.curveMonotoneX);

    // Draw lines for each active market
    TREND_DATA.forEach((trend, index) => {
      if (!selectedMarkets.includes(trend.market)) return;

      // Append Line Path
      mainGroup.append("path")
        .datum(trend.points)
        .attr("fill", "none")
        .attr("stroke", trend.color)
        .attr("stroke-width", 2.5)
        .attr("stroke-linecap", "round")
        .attr("d", lineGenerator)
        .attr("class", `line-path-${index}`)
        .style("opacity", hoveredMonth === null ? 1 : 0.3)
        .style("transition", "opacity 0.2s ease");

      // Draw standard data point markers
      mainGroup.selectAll(`.dot-${index}`)
        .data(trend.points)
        .enter()
        .append("circle")
        .attr("cx", (d) => xScale(d.month))
        .attr("cy", (d) => yScale(d.score))
        .attr("r", 3.5)
        .attr("fill", theme === "dark" ? "#161b22" : "#ffffff")
        .attr("stroke", trend.color)
        .attr("stroke-width", 1.8)
        .style("opacity", hoveredMonth === null ? 1 : 0.4)
        .style("transition", "opacity 0.2s ease");
    });

    // Handle Hover Overlays (Vertical tracking line & highlight points)
    if (hoveredMonth !== null) {
      // Draw vertical indicator line
      mainGroup.append("line")
        .attr("x1", xScale(hoveredMonth))
        .attr("y1", 0)
        .attr("x2", xScale(hoveredMonth))
        .attr("y2", innerHeight)
        .style("stroke", theme === "dark" ? "#3b82f6" : "#2563eb")
        .style("stroke-width", "1.5px")
        .style("stroke-dasharray", "4,4")
        .style("pointer-events", "none");

      // Highlight exact intersection point for each selected market
      TREND_DATA.forEach((trend, index) => {
        if (!selectedMarkets.includes(trend.market)) return;
        const pt = trend.points.find((p) => p.month === hoveredMonth);
        if (!pt) return;

        // Visual Highlight Pulsing Orbit
        mainGroup.append("circle")
          .attr("cx", xScale(pt.month))
          .attr("cy", yScale(pt.score))
          .attr("r", 8)
          .attr("fill", trend.color)
          .style("opacity", 0.25)
          .style("pointer-events", "none");

        mainGroup.append("circle")
          .attr("cx", xScale(pt.month))
          .attr("cy", yScale(pt.score))
          .attr("r", 4.5)
          .attr("fill", trend.color)
          .attr("stroke", "#ffffff")
          .attr("stroke-width", 1.5)
          .style("pointer-events", "none");
      });
    }

    // Add Interactive Invisible Overlay for Mouse Move Detection
    const overlay = mainGroup.append("rect")
      .attr("width", innerWidth)
      .attr("height", innerHeight)
      .style("fill", "none")
      .style("pointer-events", "all");

    overlay.on("mousemove", (event) => {
      const [mouseX] = d3.pointer(event);
      const xVal = xScale.invert(mouseX);
      
      // Snapping to nearest 6-month interval
      const closest = months.reduce((prev, curr) => {
        return Math.abs(curr - xVal) < Math.abs(prev - xVal) ? curr : prev;
      });

      setHoveredMonth(closest);
    });

    overlay.on("mouseleave", () => {
      setHoveredMonth(null);
    });

  }, [dimensions, selectedMarkets, hoveredMonth, theme]);

  // Construct Insights based on selected markets and hovered state
  const getStrategicInsight = () => {
    if (hoveredMonth !== null) {
      const summaries = TREND_DATA
        .filter((t) => selectedMarkets.includes(t.market))
        .map((t) => {
          const pt = t.points.find((p) => p.month === hoveredMonth);
          return { market: t.market, score: pt?.score || 0, status: pt?.status || "" };
        })
        .sort((a, b) => b.score - a.score);

      if (summaries.length === 0) return null;

      const leading = summaries[0];
      return (
        <div className="flex flex-col gap-1 select-none animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="size-2 bg-emerald-400 rounded-full animate-pulse"></span>
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">Month {hoveredMonth} Peak Opportunity</span>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed mt-1">
            At <span className="text-white font-bold">{hoveredMonth} Months</span>, the most prospective expansion environment is <span className="text-blue-400 font-bold">{leading.market}</span> with a high Readiness Score of <span className="text-white font-mono font-bold">{leading.score}%</span> (<span className="italic text-gray-400">{leading.status}</span>).
          </p>
        </div>
      );
    }

    // Fallback general insight
    return (
      <div className="flex flex-col gap-1 select-none">
        <div className="flex items-center gap-2">
          <Compass size={13} className="text-[#3b82f6]" />
          <span className="text-[10px] font-black uppercase tracking-wider text-[#3b82f6]">Dynamic Timeline Outlook</span>
        </div>
        <p className="text-xs text-gray-300 leading-relaxed mt-1">
          The <span className="text-emerald-400 font-bold">Expansion Horizon Index</span> maps regulatory speed, landlord negotiations, and competitor saturation over a 3-year timeline. Hover over the chart timeline grid below to inspect exact monthly state transitions.
        </p>
      </div>
    );
  };

  return (
    <div 
      className={`border rounded-lg p-5 flex flex-col lg:flex-row gap-6 shadow-xl transition-all duration-300 ${
        theme === "dark" 
          ? "bg-[#1c2026] border-[#3c4553]" 
          : "bg-white border-gray-200"
      }`}
      id="d3-horizon-trend-analyzer"
    >
      {/* Selector & Insights panel (Left / Top) */}
      <div className="flex flex-col gap-4 lg:w-1/3">
        <div>
          <span className="text-[#3b82f6] text-[9px] font-black uppercase tracking-widest font-mono flex items-center gap-1">
            <Sliders size={11} className="text-[#3b82f6]" />
            INTELLIGENCE CONSOLE
          </span>
          <h3 className={`text-lg font-black tracking-tight mt-1 ${theme === "dark" ? "text-white" : "text-gray-900"}`}>
            Expansion Horizons
          </h3>
          <p className="text-[11px] text-gray-400 leading-relaxed mt-1">
            Select high-priority targets below to compare market viability trajectories and pinpoint ideal deployment launch gates.
          </p>
        </div>

        {/* Dynamic Multi-select checkboxes */}
        <div className="flex flex-wrap lg:flex-col gap-2 pt-2">
          {TREND_DATA.map((trend) => {
            const isActive = selectedMarkets.includes(trend.market);
            return (
              <button
                key={trend.market}
                onClick={() => toggleMarket(trend.market)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md border text-left text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#21262d] text-white border-opacity-100"
                    : "bg-black/20 text-gray-500 border-transparent hover:text-gray-300 hover:bg-black/40"
                }`}
                style={{ borderColor: isActive ? trend.color : "transparent" }}
              >
                <span 
                  className="size-2.5 rounded-full shrink-0 transition-transform" 
                  style={{ 
                    backgroundColor: trend.color,
                    boxShadow: isActive ? `0 0 8px ${trend.color}` : "none",
                    transform: isActive ? "scale(1.2)" : "scale(1)"
                  }}
                />
                <span className="truncate">{trend.market}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic AI / Analytical Insights Box */}
        <div className="bg-black/30 border border-white/5 rounded-lg p-3.5 mt-auto flex flex-col justify-center min-h-[95px]">
          {getStrategicInsight()}
        </div>
      </div>

      {/* SVG Canvas Area (Right / Bottom) */}
      <div className="flex-grow flex flex-col gap-2 min-w-0" ref={containerRef}>
        <div className="flex justify-between items-center px-1">
          <div className="flex items-center gap-1 text-[10px] uppercase font-bold text-gray-400 tracking-wide select-none">
            <Globe size={11} />
            Y-Axis: Horizon Readiness Score (%)
          </div>
          {hoveredMonth !== null && (
            <span className="text-[10px] font-mono font-bold bg-[#3b82f6]/10 text-blue-400 border border-[#3b82f6]/25 px-2 py-0.5 rounded uppercase animate-pulse">
              TRACKER: MONTH {hoveredMonth}
            </span>
          )}
        </div>

        {/* Chart Render Canvas */}
        <div className="relative flex-grow bg-black/10 rounded border border-white/5">
          <svg
            ref={svgRef}
            width={dimensions.width}
            height={dimensions.height}
            className="overflow-visible block mx-auto"
          />

          {/* Interactive Tooltip Card floating on top if hovered */}
          {hoveredMonth !== null && (
            <div 
              className="absolute pointer-events-none bg-[#161b22]/95 backdrop-blur-md p-3 rounded border border-blue-500/45 shadow-2xl flex flex-col gap-1.5 w-56 text-left"
              style={{
                left: `${Math.min(
                  Math.max(
                    (hoveredMonth / 36) * (dimensions.width - 80) + 40, 
                    10
                  ),
                  dimensions.width - 230
                )}px`,
                bottom: "45px"
              }}
            >
              <div className="flex justify-between items-center border-b border-white/10 pb-1">
                <span className="text-white font-mono font-bold text-[10px]">Month {hoveredMonth} Readout</span>
                <span className="text-[9px] uppercase font-semibold text-gray-400">Target Readiness</span>
              </div>
              <div className="flex flex-col gap-1 mt-1 text-[11px]">
                {TREND_DATA.map((t) => {
                  if (!selectedMarkets.includes(t.market)) return null;
                  const pt = t.points.find((p) => p.month === hoveredMonth);
                  return (
                    <div key={t.market} className="flex justify-between items-center">
                      <span className="text-gray-400 font-medium flex items-center gap-1 truncate max-w-[120px]">
                        <span className="size-1.5 rounded-full" style={{ backgroundColor: t.color }} />
                        {t.market}
                      </span>
                      <span className="text-white font-mono font-bold" style={{ color: t.color }}>
                        {pt?.score}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Legend */}
        <div className="flex justify-between items-center px-1 text-[10px] text-gray-500 font-medium font-mono select-none">
          <span>START (M0)</span>
          <span>QUARTERLY STEPS</span>
          <span>MIDPOINT (M18)</span>
          <span>LONG RANGE (M36)</span>
        </div>
      </div>
    </div>
  );
}
