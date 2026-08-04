import React, { useState, useRef, useEffect } from "react";
import { LocationIntel, SubRegionIntel } from "../types";
import { DEFAULT_LOCATIONS } from "../data";
import { motion, AnimatePresence } from "motion/react";
import { 
  Globe, ArrowLeft, Compass, Cpu, TrendingUp, 
  MapPin, Activity, Sliders, Layers, Search, 
  CheckCircle2, Info, ChevronRight, Play, Server, AlertCircle, Star,
  Plus, RotateCcw, Sparkles, Map
} from "lucide-react";
import * as d3 from "d3";
import { useAccessGate } from "../access/AccessGate";

interface Props {
  onExecuteAcquisition: (locationName: string) => void;
  theme?: "dark" | "light";
  selectedCityName?: string | null;
  onSelectCity?: (cityName: string | null) => void;
}

export default function GlobalViewMap({ 
  onExecuteAcquisition, 
  theme = "dark",
  selectedCityName,
  onSelectCity
}: Props) {
  const { requirePaidAccess } = useAccessGate();
  const [locations, setLocations] = useState<LocationIntel[]>(() => {
    try {
      const saved = localStorage.getItem("bca_real_estate_iq_custom_locations");
      if (saved) {
        return JSON.parse(saved);
      }
      return DEFAULT_LOCATIONS;
    } catch (e) {
      return DEFAULT_LOCATIONS;
    }
  });
  const [selectedContinent, setSelectedContinent] = useState<"North America" | "Europe" | "Asia-Pacific" | null>(null);
  const [activeCityName, setActiveCityName] = useState<string>("Austin, TX (SFC Downtown)");

  const [zoom, setZoom] = useState<number>(14);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showNotification, setShowNotification] = useState<string | null>(null);

  // Sync locations to local storage
  useEffect(() => {
    try {
      localStorage.setItem("bca_real_estate_iq_custom_locations", JSON.stringify(locations));
    } catch (e) {
      console.error("Failed to persist custom locations database", e);
    }
  }, [locations]);

  // Listen to global searches from the header and auto-focus
  useEffect(() => {
    if (selectedCityName) {
      setActiveCityName(selectedCityName);
      const matched = locations.find((l) => l.city === selectedCityName);
      if (matched && matched.continent) {
        setSelectedContinent(matched.continent);
      }
      if (onSelectCity) {
        onSelectCity(null);
      }
    }
  }, [selectedCityName, locations, onSelectCity]);

  // Add Custom Location Form States
  const [addCityModalOpen, setAddCityModalOpen] = useState<boolean>(false);
  const [newCityName, setNewCityName] = useState<string>("Chicago, IL (Loop Center)");
  const [newCityContinent, setNewCityContinent] = useState<"North America" | "Europe" | "Asia-Pacific">("North America");
  const [newCityCoordinates, setNewCityCoordinates] = useState<string>("41.8781° N, 87.6298° W");
  const [newCityDensity, setNewCityDensity] = useState<number>(55.0);
  const [newCityProximity, setNewCityProximity] = useState<string>("0.8km");
  const [newCityYield, setNewCityYield] = useState<string>("+15.4% Estimated");
  const [newCityDemographics, setNewCityDemographics] = useState<string>("2.1M Reachable");
  const [newCityBarrier, setNewCityBarrier] = useState<string>("Zoning Board Review");
  const [newCityMarketWindow, setNewCityMarketWindow] = useState<string>("12-18 Months");
  const [newCityRecommendation, setNewCityRecommendation] = useState<string>("High Priority Acquisition");
  const [newCitySummary, setNewCitySummary] = useState<string>("Chicago Loop area represents high lunch-rush traffic and premium corporate dinner accounts. Recommend immediate lease option positioning before the Q4 commercial auction cycle.");
  const [newCityBlueprint, setNewCityBlueprint] = useState<string>("/assets/images/london_tactical_map_1779906715378.png");

  const handleResetLocations = () => {
    if (!requirePaidAccess("Reset the territory database")) return;
    if (confirm("Reset telemetry database back to default system-indexed cities? This will clear all custom added territories.")) {
      setLocations(DEFAULT_LOCATIONS);
      setActiveCityName("Austin, TX (SFC Downtown)");
      setSelectedContinent("North America");
      localStorage.removeItem("bca_real_estate_iq_custom_locations");
      triggerFlashNotification("Database recalibrated back to default system indices.");
    }
  };

  const handleAddCitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requirePaidAccess("Add a custom expansion market")) return;
    const city = newCityName.trim() || "Chicago, IL (Loop Center)";
    const newLoc: LocationIntel = {
      city,
      coordinates: newCityCoordinates || "41.8781° N, 87.6298° W",
      latLng: { lat: 41.8781, lng: -87.6298 },
      density: newCityDensity,
      proximity: newCityProximity || "0.8km",
      yieldProjection: newCityYield || "+15.4% Estimated",
      demographics: newCityDemographics || "2.1M Reachable",
      barrierToEntry: newCityBarrier || "Zoning Board Review",
      snapshotText: `Population Density: High | Dining Density: Active`,
      marketWindow: newCityMarketWindow || "12-18 Months",
      recommendation: newCityRecommendation || "High Priority Acquisition",
      summaryText: newCitySummary || "Active core zone ready for market expansion positioning.",
      mapImage: newCityBlueprint,
      continent: newCityContinent,
      subRegions: [
        {
          id: `custom-sub-1-${Date.now()}`,
          name: "Central Business District",
          xRel: 40,
          yRel: 35,
          saturationMonths: 14,
          opportunityRating: 90,
          competitorCount: 15,
          demographicsInfo: "Corporate professionals and commuters"
        },
        {
          id: `custom-sub-2-${Date.now()}`,
          name: "Creative Arts Corridor",
          xRel: 65,
          yRel: 55,
          saturationMonths: 20,
          opportunityRating: 84,
          competitorCount: 6,
          demographicsInfo: "Design professionals and lifestyle seekers"
        },
        {
          id: `custom-sub-3-${Date.now()}`,
          name: "Suburban Commuter Gate",
          xRel: 25,
          yRel: 70,
          saturationMonths: 8,
          opportunityRating: 72,
          competitorCount: 4,
          demographicsInfo: "Dense multi-family residential corridor"
        }
      ]
    };

    setLocations((prev) => [...prev, newLoc]);
    setSelectedContinent(newCityContinent);
    setActiveCityName(city);
    setAddCityModalOpen(false);
    triggerFlashNotification(`SUCCESS: Registered Custom Location "${city.split(" (")[0]}" into system telemetry arrays!`);
  };

  // Favorites Persistent State (loaded from localStorage with default presets)
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("real_estate_favorites");
      return saved ? JSON.parse(saved) : ["Austin, TX (SFC Downtown)", "Tokyo, JP (Shibuya Crossing)"];
    } catch (e) {
      return ["Austin, TX (SFC Downtown)", "Tokyo, JP (Shibuya Crossing)"];
    }
  });

  // Sync favorites changes with browser local storage for persistent command deck shortcuts
  useEffect(() => {
    try {
      localStorage.setItem("real_estate_favorites", JSON.stringify(favorites));
    } catch (e) {
      console.error("Failed to commit favorites to state telemetry registry", e);
    }
  }, [favorites]);

  const toggleFavorite = (city: string) => {
    if (!requirePaidAccess(`Save ${city} as a favorite market`)) return;
    setFavorites((prev) => {
      const isFav = prev.includes(city);
      let updated;
      if (isFav) {
        updated = prev.filter((c) => c !== city);
        triggerFlashNotification(`REMOVED SHORTCUT: ${city.split(" (")[0]} deleted from favorites.`);
      } else {
        updated = [...prev, city];
        triggerFlashNotification(`SHORTCUT COMMITTED: Added ${city.split(" (")[0]} to favorite command list.`);
      }
      return updated;
    });
  };

  // D3 Heatmap Overlay Controls States
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [heatmapRadius, setHeatmapRadius] = useState<number>(35);
  const [heatmapOpacity, setHeatmapOpacity] = useState<number>(0.85);
  const [horizonFilter, setHorizonFilter] = useState<string>("all");
  const [addNodeMode, setAddNodeMode] = useState<boolean>(false);
  const [hoveredRegion, setHoveredRegion] = useState<any | null>(null);

  // Map Clustering & Growth Indicators States
  const [clusteringEnabled, setClusteringEnabled] = useState<boolean>(true);
  const [clusterThresholdPercent, setClusterThresholdPercent] = useState<number>(18);

  // Dynamic growth metrics fallback resolver
  const getSubRegionGrowthMetrics = (r: SubRegionIntel) => {
    const trend = r.growthTrend || (() => {
      if (r.saturationMonths < 10) return "critical";
      if (r.opportunityRating >= 88) return "surging";
      if (r.opportunityRating >= 78) return "high";
      if (r.opportunityRating >= 60) return "stable";
      return "cooling";
    })();

    const rate = r.growthRate !== undefined ? r.growthRate : (() => {
      if (trend === "surging") return parseFloat((12.5 + (r.opportunityRating - 88) * 0.4).toFixed(1));
      if (trend === "high") return parseFloat((8.2 + (r.opportunityRating - 78) * 0.3).toFixed(1));
      if (trend === "stable") return parseFloat((3.0 + (r.opportunityRating - 60) * 0.15).toFixed(1));
      if (trend === "cooling") return parseFloat((r.opportunityRating / 20 - 1.5).toFixed(1));
      return parseFloat((15.0 + (10 - r.saturationMonths) * 1.5).toFixed(1));
    })();

    return { trend, rate };
  };

  // Dynamic spatial cluster generator
  const getClusters = (subRegions: SubRegionIntel[]): any[] => {
    // First enrich all subregions with growth metrics
    const enriched = subRegions.map(sr => {
      const { trend, rate } = getSubRegionGrowthMetrics(sr);
      return {
        ...sr,
        growthTrend: trend,
        growthRate: rate
      };
    });

    if (!clusteringEnabled) return enriched;

    const clusters: any[] = [];
    const processedIds = new Set<string>();

    enriched.forEach((reg) => {
      if (processedIds.has(reg.id)) return;

      // Find any nearby regions that aren't processed yet
      const clusterGroup: any[] = [reg];
      
      enriched.forEach((other) => {
        if (reg.id === other.id || processedIds.has(other.id)) return;

        const dx = reg.xRel - other.xRel;
        const dy = reg.yRel - other.yRel;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < clusterThresholdPercent) {
          clusterGroup.push(other);
        }
      });

      if (clusterGroup.length > 1) {
        // Mark all in cluster as processed
        clusterGroup.forEach(c => processedIds.add(c.id));

        const avgX = clusterGroup.reduce((sum, r) => sum + r.xRel, 0) / clusterGroup.length;
        const avgY = clusterGroup.reduce((sum, r) => sum + r.yRel, 0) / clusterGroup.length;
        const avgOpp = Math.round(clusterGroup.reduce((sum, r) => sum + r.opportunityRating, 0) / clusterGroup.length);
        const avgSat = Math.round(clusterGroup.reduce((sum, r) => sum + r.saturationMonths, 0) / clusterGroup.length);
        const totalComp = clusterGroup.reduce((sum, r) => sum + r.competitorCount, 0);
        
        // Aggregate demographics
        const combinedDemo = clusterGroup.map(r => r.name.split(" (")[0]).join(" & ") + " focus zones";
        
        // Aggregate growth rates
        const avgGrowthRate = parseFloat((clusterGroup.reduce((sum, r) => sum + (r.growthRate || 0), 0) / clusterGroup.length).toFixed(1));
        const avgTrend = (() => {
          if (avgOpp >= 88) return "surging";
          if (avgOpp >= 78) return "high";
          if (avgOpp >= 60) return "stable";
          return "cooling";
        })();

        clusters.push({
          id: `cluster-${reg.id}`,
          name: `${reg.name.split(" (")[0]} Cluster`,
          xRel: avgX,
          yRel: avgY,
          saturationMonths: avgSat,
          opportunityRating: avgOpp,
          competitorCount: totalComp,
          demographicsInfo: combinedDemo,
          growthTrend: avgTrend,
          growthRate: avgGrowthRate,
          subRegions: clusterGroup,
          isCluster: true
        });
      } else {
        // Process single one
        processedIds.add(reg.id);
        clusters.push(reg);
      }
    });

    return clusters;
  };

  // Simulation Form States
  const [addNodeModalOpen, setAddNodeModalOpen] = useState<boolean>(false);
  const [newNodeCoords, setNewNodeCoords] = useState<{ xRel: number; yRel: number } | null>(null);
  const [simName, setSimName] = useState<string>("");
  const [simMonths, setSimMonths] = useState<number>(12);
  const [simOpportunity, setSimOpportunity] = useState<number>(85);
  const [simCompetitors, setSimCompetitors] = useState<number>(5);
  const [simDemographics, setSimDemographics] = useState<string>("Affluent lifestyle seekers");

  // Layout Reference hooks for map viewport measurements
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Resolve active location safely using target name
  const activeLoc = locations.find((l) => l.city === activeCityName) || locations[0];

  // Sync state values when searchQuery is initialized
  useEffect(() => {
    setSearchQuery("");
  }, []);

  // Filter locations based on the currently selected continent
  const continentLocations = selectedContinent
    ? locations.filter((l) => l.continent === selectedContinent)
    : locations;

  // Observe container size switches dynamically for responsive D3 coordinate re-rendering with a debounced listener to optimize performance
  useEffect(() => {
    if (!mapContainerRef.current) return;

    let timeoutId: number;

    const observer = new ResizeObserver((entries) => {
      if (!entries || !entries[0]) return;
      
      // Debounce setDimensions transitions to prevent high-frequency updates during window scaling
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        const { width, height } = entries[0].contentRect;
        setDimensions({ width, height });
      }, 150);
    });

    observer.observe(mapContainerRef.current);

    return () => {
      observer.disconnect();
      window.clearTimeout(timeoutId);
    };
  }, [selectedContinent]); // Trigger resize updates if continent changes

  // Standard D3.js data binding & coordinate projection mapping lifecycle
  useEffect(() => {
    if (!showHeatmap || !svgRef.current || !activeLoc) return;

    const svg = d3.select(svgRef.current);
    const width = dimensions.width || svgRef.current.clientWidth || 600;
    const height = dimensions.height || svgRef.current.clientHeight || 440;

    // Filter subRegions based on selected horizon filter option
    const activeSubRegions = activeLoc.subRegions || [];
    const filteredRegions = activeSubRegions.filter((r) => {
      if (horizonFilter === "all") return true;
      if (horizonFilter === "critical") return r.saturationMonths < 10;
      if (horizonFilter === "mid") return r.saturationMonths >= 10 && r.saturationMonths <= 18;
      if (horizonFilter === "runway") return r.saturationMonths > 18;
      return true;
    });

    // Compute dynamic spatial clusters
    const processedRegions = getClusters(filteredRegions);

    const containerGroup = svg.select<SVGGElement>("#nodes-group");
    if (!containerGroup.node()) return;

    // Join data to SVG group selections
    const valMap = containerGroup
      .selectAll<SVGGElement, any>(".heatmap-node")
      .data(processedRegions, (d: any) => d.id);

    // Remove obsolete nodes with elegant exit transitions
    valMap.exit()
      .transition()
      .duration(350)
      .style("opacity", 0)
      .remove();

    // Enter selection for incoming regions
    const enterGroup = valMap.enter()
      .append("g")
      .attr("class", "heatmap-node cursor-pointer pointer-events-auto")
      .style("opacity", 0);

    // Dynamic Thermal Glow (outer radial blurred auras)
    enterGroup.append("circle")
      .attr("class", "heat-aurora")
      .attr("r", 0);

    // Secondary expansion core
    enterGroup.append("circle")
      .attr("class", "heat-core")
      .attr("r", 0);

    // Micro interactive high-precision focal pin indicator (larger for clusters)
    enterGroup.append("circle")
      .attr("class", "heat-dot")
      .attr("r", 0);

    // Merge enter and current selections
    const merged = enterGroup.merge(valMap);

    // Scale entrance animation timing and opacity weights
    merged.transition()
      .duration(500)
      .style("opacity", 1);

    // Programmatically slide nodes to precise local responsive coordinate projections
    merged.attr("transform", (d: any) => {
      const x = (d.xRel / 100) * width;
      const y = (d.yRel / 100) * height;
      return `translate(${x}, ${y})`;
    });

    // Update heatmap color scales and radii dimensions
    merged.select<SVGCircleElement>(".heat-aurora")
      .transition()
      .duration(400)
      .attr("r", (d: any) => {
        // Base thermal width model scaled against local strategic opportunity indexes
        const scaleFactor = d.isCluster ? 3.5 : 2.5;
        const baseRadius = (d.opportunityRating / 100) * heatmapRadius * scaleFactor;
        return Math.max(baseRadius, d.isCluster ? 25 : 15);
      })
      .attr("fill", (d: any) => {
        if (d.saturationMonths < 10) return "url(#grad-critical)";
        if (d.saturationMonths <= 18) return "url(#grad-mid)";
        return "url(#grad-runway)";
      })
      .attr("opacity", 0.7);

    merged.select<SVGCircleElement>(".heat-core")
      .transition()
      .duration(400)
      .attr("r", (d: any) => d.isCluster ? 22 : 15)
      .attr("fill", (d: any) => {
        if (d.saturationMonths < 10) return "#ff3b5c";
        if (d.saturationMonths <= 18) return "#ffd23f";
        return "#00f5d4";
      })
      .attr("opacity", 0.3);

    merged.select<SVGCircleElement>(".heat-dot")
      .transition()
      .duration(400)
      .attr("r", (d: any) => d.isCluster ? 11 : 4.5)
      .attr("fill", (d: any) => d.isCluster ? "#307de8" : "#ffffff")
      .attr("stroke", (d: any) => {
        if (d.saturationMonths < 10) return "#ff3b5c";
        if (d.saturationMonths <= 18) return "#ffd23f";
        return "#00f5d4";
      })
      .attr("stroke-width", (d: any) => d.isCluster ? 3 : 2.5);

    // Add cluster count text overlays inside group
    merged.selectAll(".cluster-text-node").remove();
    merged.each(function(d: any) {
      if (d.isCluster) {
        d3.select(this)
          .append("text")
          .attr("class", "cluster-text-node")
          .attr("text-anchor", "middle")
          .attr("dy", ".33em")
          .attr("fill", "#ffffff")
          .attr("font-size", "10px")
          .attr("font-weight", "950")
          .attr("font-family", "monospace")
          .style("pointer-events", "none")
          .text(d.subRegions.length);
      }
    });

    // Capture hover, click, and cursor state triggers for dynamic overlay tooltips
    merged
      .on("mouseenter", function (event: any, d: any) {
        d3.select(this).select(".heat-dot")
          .transition()
          .duration(150)
          .attr("r", d.isCluster ? 13 : 6.5)
          .attr("fill", d.isCluster ? "#abc7ff" : "#ffffff");

        d3.select(this).select(".heat-core")
          .transition()
          .duration(150)
          .attr("r", d.isCluster ? 28 : 22)
          .attr("opacity", 0.55);

        d3.select(this).select(".heat-aurora")
          .transition()
          .duration(150)
          .attr("opacity", 0.9);

        setHoveredRegion(d);
      })
      .on("mouseleave", function (event: any, d: any) {
        d3.select(this).select(".heat-dot")
          .transition()
          .duration(150)
          .attr("r", d.isCluster ? 11 : 4.5)
          .attr("fill", d.isCluster ? "#307de8" : "#ffffff");

        d3.select(this).select(".heat-core")
          .transition()
          .duration(150)
          .attr("r", d.isCluster ? 22 : 15)
          .attr("opacity", 0.3);

        d3.select(this).select(".heat-aurora")
          .transition()
          .duration(150)
          .attr("opacity", 0.7);

        setHoveredRegion(null);
      })
      .on("click", function (event: any, d: any) {
        if (d.isCluster) {
          event.stopPropagation();
          setZoom(Math.min(zoom + 2, 18));
          triggerFlashNotification(`SPATIAL ZOOM: Dispersing cluster "${d.name}"`);
        }
      });

  }, [activeLoc, showHeatmap, heatmapRadius, horizonFilter, dimensions, selectedContinent, clusteringEnabled, clusterThresholdPercent, zoom]);

  // Handle global search on system indexed cities (supports automatic cross-continental teleportation!)
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim().toLowerCase();
    if (!query) return;

    const matched = locations.find(
      (l) => l.city.toLowerCase().includes(query) || l.coordinates.includes(query)
    );

    if (matched) {
      setSelectedContinent(matched.continent);
      setActiveCityName(matched.city);
      triggerFlashNotification(`TELEPORT ACTION: System aligned focus to ${matched.city} [${matched.continent}]`);
    } else {
      triggerFlashNotification(`"${searchQuery}" not mapped in global real-estate directories.`);
    }
  };

  const triggerFlashNotification = (message: string) => {
    setShowNotification(message);
    setTimeout(() => {
      setShowNotification(null);
    }, 4500);
  };

  const handleAcquire = () => {
    if (!requirePaidAccess(`Lock ${activeLoc.city} as an acquisition target`)) return;
    onExecuteAcquisition(activeLoc.city);
    triggerFlashNotification(`SUCCESS: Sector Locked! Priority acquisition protocol initiated for: ${activeLoc.city}`);
  };

  const handleLocationClick = (locCity: string) => {
    setActiveCityName(locCity);
    triggerFlashNotification(`Telemetry array aligned to ${locCity.split(" ")[0]}`);
  };

  // Add custom coordinate point inside current city state
  const addCustomSubRegion = (newReg: Omit<SubRegionIntel, "id">) => {
    setLocations((prev) => {
      return prev.map((loc) => {
        if (loc.city !== activeLoc.city) return loc;
        return {
          ...loc,
          subRegions: [
            ...loc.subRegions,
            {
              ...newReg,
              id: `custom-${Date.now()}`,
            },
          ],
        };
      });
    });
  };

  // Captures clicking coordinates to spawn custom localized simulated targets with high-accuracy spatial zoom correction
  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!addNodeMode) return;
    if (!requirePaidAccess("Add a custom market intelligence node")) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;

    const scale = 1 + (zoom - 14) * 0.12;
    // Reverse scale projection to map clicking coordinates back to the baseline blueprint canvas
    const correctedX = 50 + (xPercent - 50) / scale;
    const correctedY = 50 + (yPercent - 50) / scale;

    setNewNodeCoords({ xRel: correctedX, yRel: correctedY });
    setAddNodeModalOpen(true);
  };

  // Trigger continent landing focus initialization
  const initiateContinent = (continent: "North America" | "Europe" | "Asia-Pacific") => {
    setSelectedContinent(continent);
    // Auto align to the first city of that continent
    const matchedCities = locations.filter(l => l.continent === continent);
    if (matchedCities.length > 0) {
      setActiveCityName(matchedCities[0].city);
    }
  };

  return (
    <div className="flex flex-col gap-6" id="global-map-explorer">
      {/* Alert Banner */}
      {showNotification && (
        <div className="fixed top-20 right-4 z-50 bg-[#307de8] text-white text-xs font-bold py-3.5 px-6 rounded-lg shadow-2xl flex items-center gap-2.5 border border-white/20 animate-bounce">
          <CheckCircle2 size={16} className="text-[#00f5d4] shrink-0" />
          <span>{showNotification}</span>
        </div>
      )}

      <AnimatePresence mode="wait">
        {selectedContinent === null ? (
          // STAGE 0: IMMERSIVE GEOGRAPHIC LANDING & SECTOR GATEWAYS
          <motion.div
            key="continent-gate"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="flex flex-col gap-8 py-4"
          >
            {/* Visual Header */}
            <div className="bg-[#1c2026] p-8 rounded-xl border border-[#292f38] relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="absolute top-0 right-0 w-80 h-80 bg-[#307de8]/5 rounded-full blur-[100px] pointer-events-none"></div>
              <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-[#00f5d4]/3 rounded-full blur-[80px] pointer-events-none"></div>
              
              <div className="relative">
                <div className="flex items-center gap-2 mb-2">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  <span className="text-[10px] font-black text-[#abc7ff] uppercase tracking-widest bg-[#307de8]/15 px-2.5 py-0.5 rounded border border-[#307de8]/20">
                    Satellite Initialization Array
                  </span>
                </div>
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white uppercase">
                  Global Real Estate Command Deck
                </h1>
                <p className="text-[#9da9b8] text-xs md:text-sm mt-1.5 max-w-xl font-medium leading-relaxed">
                  Select a targeted developmental continent to focus high-resolution strategic overlays, saturation indexes, and localized market telemetry.
                </p>
              </div>

              {/* Direct Global Search tool inside Gateway */}
              <div className="flex flex-col gap-2 w-full md:w-80 relative z-10">
                <div className="relative">
                  <form onSubmit={handleSearch} className="flex items-center bg-[#14181f] px-3.5 py-2.5 rounded-lg border border-[#292f38] w-full transition-all focus-within:border-[#307de8]">
                    <Search size={16} className="text-[#9da9b8] mr-2.5 shrink-0" />
                    <input
                      type="text"
                      placeholder="Search any city or coordinate slot..."
                      className="bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none w-full"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </form>

                  {/* Suggestion list with in-search favoriting toggle */}
                  {searchQuery.trim().length > 0 && (
                    <div className="absolute top-full left-0 right-0 z-50 bg-[#1c2026] border border-[#292f38] rounded-lg mt-1 p-1 max-h-60 overflow-y-auto shadow-2xl flex flex-col divide-y divide-[#292f38]/50">
                      {locations.filter((l) => 
                        l.city.toLowerCase().includes(searchQuery.trim().toLowerCase()) || 
                        l.coordinates.toLowerCase().includes(searchQuery.trim().toLowerCase())
                      ).length > 0 ? (
                        locations.filter((l) => 
                          l.city.toLowerCase().includes(searchQuery.trim().toLowerCase()) || 
                          l.coordinates.toLowerCase().includes(searchQuery.trim().toLowerCase())
                        ).map((loc) => {
                          const isFav = favorites.includes(loc.city);
                          return (
                            <div 
                              key={loc.city} 
                              className="flex items-center justify-between p-2 hover:bg-[#292f38] transition-colors cursor-pointer rounded text-left group"
                            >
                              <div 
                                onClick={() => {
                                  setSelectedContinent(loc.continent);
                                  setActiveCityName(loc.city);
                                  setSearchQuery("");
                                  triggerFlashNotification(`TELEPORT SUCCESS: Aligned to ${loc.city}`);
                                }}
                                className="flex-1 flex flex-col"
                              >
                                <span className="text-xs text-white font-bold group-hover:text-[#307de8] transition-colors leading-normal">
                                  {loc.city}
                                </span>
                                <span className="text-[10px] text-[#9da9b8] font-mono leading-none">
                                  {loc.coordinates}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleFavorite(loc.city);
                                }}
                                className="p-1 hover:bg-[#3c4553]/70 rounded text-yellow-500 transition-all mx-1 shrink-0"
                                title={isFav ? "Remove from favorites" : "Save as favorite"}
                              >
                                <Star size={13} fill={isFav ? "#ffd23f" : "none"} className={isFav ? "text-[#ffd23f]" : "text-[#9da9b8]"} />
                              </button>
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-3 text-[11px] text-gray-500 font-medium italic text-center">
                          No coordinates matched search query
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Direct Favorite shortcuts list */}
                {favorites.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    <span className="text-[9px] font-black uppercase text-[#9da9b8] tracking-widest font-mono">⭐ FAVS:</span>
                    {favorites.map((favCity) => {
                      const matched = locations.find((l) => l.city === favCity);
                      if (!matched) return null;
                      return (
                        <button
                          key={favCity}
                          type="button"
                          onClick={() => {
                            setSelectedContinent(matched.continent);
                            setActiveCityName(matched.city);
                            triggerFlashNotification(`FAST TRAVEL: Connected ${favCity.split(" (")[0]} command console`);
                          }}
                          className="px-2 py-0.5 text-[9px] bg-[#14181f] hover:bg-[#1c2026] text-[#abc7ff] hover:text-white border border-[#292f38] hover:border-[#307de8]/60 rounded font-bold transition-all flex items-center gap-1 shrink-0"
                        >
                          <span className="size-1 rounded-full bg-yellow-500"></span>
                          <span>{favCity.split(" (")[0]}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Custom Territory Creation button */}
                <div className="flex gap-2.5 mt-3 select-none">
                  <button
                    type="button"
                    onClick={() => {
                      setNewCityContinent("North America");
                      setAddCityModalOpen(true);
                    }}
                    className="flex-1 bg-[#307de8] hover:bg-white hover:text-black text-white font-extrabold text-[10px] py-2 rounded-lg uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 shadow-md border border-transparent"
                  >
                    <Plus size={12} />
                    <span>Register Custom Territory</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetLocations}
                    className="p-2 bg-[#14181f] hover:bg-yellow-500/10 border border-[#292f38] hover:border-yellow-500/25 text-gray-500 hover:text-yellow-500 rounded-lg transition-all"
                    title="Reset locations database to defaults"
                  >
                    <RotateCcw size={12} />
                  </button>
                </div>
              </div>
            </div>

            {/* Staggered Continent Sector Selection Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Card 1: North America */}
              <motion.div
                whileHover={{ y: -6, scale: 1.015 }}
                className="bg-[#1c2026] rounded-xl border border-[#292f38] hover:border-[#307de8]/50 shadow-xl overflow-hidden transition-all duration-300 group flex flex-col justify-between"
              >
                <div className="p-6 flex flex-col gap-4">
                  {/* Card head glow and stats */}
                  <div className="flex justify-between items-start">
                    <div className="p-3 bg-[#307de8]/10 rounded-lg border border-[#307de8]/20 group-hover:bg-[#307de8] group-hover:text-white text-[#307de8] transition-colors">
                      <Globe size={24} />
                    </div>
                    <span className="text-[9px] font-bold text-[#abc7ff] uppercase bg-[#307de8]/10 border border-[#307de8]/20 px-2 py-0.5 rounded font-mono">
                      SECTOR 01 // NORTH
                    </span>
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-white uppercase tracking-tight group-hover:text-[#abc7ff] transition-colors">
                      North America Area
                    </h2>
                    <p className="text-[#9da9b8] text-xs leading-relaxed mt-2 font-medium">
                      Established, high-revenue markets with high operational capital thresholds. Focuses heavily on tech-suburban corridors and premium corporate zones.
                    </p>
                  </div>

                  {/* Micro list info */}
                  <div className="flex flex-col gap-2 mt-2 bg-[#14181f]/60 p-3.5 rounded-lg border border-white/5 text-xs font-medium text-gray-400">
                    <div className="flex justify-between items-center">
                      <span>Index Locations:</span>
                      <span className="text-white font-bold font-mono">Austin, NYC, Hoboken</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Average Yield Expectation:</span>
                      <span className="text-[#00f5d4] font-bold font-mono">+16.8% Projection</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Target Demographics:</span>
                      <span className="text-white font-bold font-mono">Tech / High spending</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <button
                    onClick={() => initiateContinent("North America")}
                    className="w-full bg-[#292f38] hover:bg-[#307de8] hover:text-white text-white font-black text-xs py-3 rounded-lg uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <span>Deploy Telemetry Beam</span>
                    <Play size={12} fill="currentColor" />
                  </button>
                </div>
              </motion.div>

              {/* Card 2: Europe */}
              <motion.div
                whileHover={{ y: -6, scale: 1.015 }}
                className="bg-[#1c2026] rounded-xl border border-[#292f38] hover:border-[#ffd23f]/50 shadow-xl overflow-hidden transition-all duration-300 group flex flex-col justify-between"
              >
                <div className="p-6 flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <div className="p-3 bg-[#ffd23f]/10 rounded-lg border border-[#ffd23f]/20 group-hover:bg-[#ffd23f] group-hover:text-black text-[#ffd23f] transition-colors">
                      <Compass size={24} />
                    </div>
                    <span className="text-[9px] font-bold text-[#ffe28a] uppercase bg-[#ffd23f]/10 border border-[#ffd23f]/20 px-2 py-0.5 rounded font-mono">
                      SECTOR 02 // EMEA
                    </span>
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-white uppercase tracking-tight group-hover:text-[#ffe28a] transition-colors">
                      Europe Area
                    </h2>
                    <p className="text-[#9da9b8] text-xs leading-relaxed mt-2 font-medium">
                      Dense historic municipal grids with strict commercial zoning. Higher barrier to entry but premium luxury dinner-craft margins and conserved architecture benefits.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 mt-2 bg-[#14181f]/60 p-3.5 rounded-lg border border-white/5 text-xs font-medium text-gray-400">
                    <div className="flex justify-between items-center">
                      <span>Index Locations:</span>
                      <span className="text-white font-bold font-mono">London, Paris</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Average Yield Expectation:</span>
                      <span className="text-[#00f5d4] font-bold font-mono">+19.8% Projection</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Target Demographics:</span>
                      <span className="text-white font-bold font-mono">International Elite</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <button
                    onClick={() => initiateContinent("Europe")}
                    className="w-full bg-[#292f38] hover:bg-[#ffd23f] hover:text-black text-white font-black text-xs py-3 rounded-lg uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <span>Deploy Telemetry Beam</span>
                    <Play size={12} fill="currentColor" />
                  </button>
                </div>
              </motion.div>

              {/* Card 3: Asia-Pacific */}
              <motion.div
                whileHover={{ y: -6, scale: 1.015 }}
                className="bg-[#1c2026] rounded-xl border border-[#292f38] hover:border-[#00f5d4]/50 shadow-xl overflow-hidden transition-all duration-300 group flex flex-col justify-between"
              >
                <div className="p-6 flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <div className="p-3 bg-[#00f5d4]/10 rounded-lg border border-[#00f5d4]/20 group-hover:bg-[#00f5d4] group-hover:text-black text-[#00f5d4] transition-colors">
                      <Cpu size={24} />
                    </div>
                    <span className="text-[9px] font-bold text-[#86ffee] uppercase bg-[#00f5d4]/10 border border-[#00f5d4]/20 px-2 py-0.5 rounded font-mono">
                      SECTOR 03 // APAC
                    </span>
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-white uppercase tracking-tight group-hover:text-[#86ffee] transition-colors">
                      Asia-Pacific Area
                    </h2>
                    <p className="text-[#9da9b8] text-xs leading-relaxed mt-2 font-medium">
                      High-density hypervertical districts with extreme foot-traffic. Features multi-level vertical food seeding, late-night high transaction spending, and modular bars.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 mt-2 bg-[#14181f]/60 p-3.5 rounded-lg border border-white/5 text-xs font-medium text-gray-400">
                    <div className="flex justify-between items-center">
                      <span>Index Locations:</span>
                      <span className="text-white font-bold font-mono">Tokyo, Singapore</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Average Yield Expectation:</span>
                      <span className="text-[#00f5d4] font-bold font-mono">+23.6% Projection</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Target Demographics:</span>
                      <span className="text-white font-bold font-mono">Millennial Commuter</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <button
                    onClick={() => initiateContinent("Asia-Pacific")}
                    className="w-full bg-[#292f38] hover:bg-[#00f5d4] hover:text-black text-white font-black text-xs py-3 rounded-lg uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <span>Deploy Telemetry Beam</span>
                    <Play size={12} fill="currentColor" />
                  </button>
                </div>
              </motion.div>

            </div>

            {/* Beautiful Diagnostic Grid Panel */}
            <div className="bg-[#14181f] p-5 rounded-lg border border-white/5 grid grid-cols-2 lg:grid-cols-4 gap-4 text-center select-none font-mono">
              <div className="p-2 flex flex-col gap-1 items-center justify-center border-r border-white/5">
                <span className="text-xs text-gray-500 uppercase">SYS_GRID_STATUS</span>
                <span className="text-xs text-[#00f5d4] font-bold uppercase flex items-center gap-1.5 mt-1.5">
                  <span className="size-2 bg-[#00f5d4] rounded-full animate-ping"></span>
                  ● RUNNING_OPTIMAL
                </span>
              </div>
              <div className="p-2 flex flex-col gap-1 items-center justify-center lg:border-r lg:border-white/5">
                <span className="text-xs text-gray-500 uppercase">SATELLITE_FEED</span>
                <span className="text-xs text-white font-bold mt-1.5 flex items-center gap-1">
                  <Server size={12} className="text-[#307de8]" />
                  USA_WEST_GEO_BAND
                </span>
              </div>
              <div className="p-2 flex flex-col gap-1 items-center justify-center border-r border-white/5">
                <span className="text-xs text-gray-500 uppercase">D3_HEAT_GLOW</span>
                <span className="text-xs text-white font-bold mt-1.5">RADIAL_CLUSTER_ON</span>
              </div>
              <div className="p-2 flex flex-col gap-1 items-center justify-center">
                <span className="text-xs text-gray-500 uppercase">TELEMETRY_LATENCY</span>
                <span className="text-xs text-white font-bold mt-1.5">14ms FEED_RECIRC</span>
              </div>
            </div>
          </motion.div>
        ) : (
          // STAGE 1: ACTIVE REAL ESTATE SATELLITE MAP EXPLORER
          <motion.div
            key="interactive-explorer"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="flex flex-col gap-6"
          >
            {/* Main Header / City selector */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-[#1c2026] p-4 rounded-lg border border-[#292f38] relative overflow-hidden">
              <div className="absolute top-0 right-0 w-60 h-60 bg-[#307de8]/5 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="flex items-center gap-4 relative z-10">
                <button
                  type="button"
                  onClick={() => setSelectedContinent(null)}
                  className="p-2.5 bg-[#292f38] hover:bg-[#307de8] text-[#abc7ff] hover:text-white rounded-lg transition-all border border-white/5 flex items-center justify-center"
                  title="Return to Sector Gateways overview screen"
                >
                  <ArrowLeft size={16} />
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-[#abc7ff] bg-[#307de8]/15 px-2 py-0.5 rounded border border-[#307de8]/20 select-none">
                      CONCURRENT TELEMETRY // {selectedContinent}
                    </span>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white uppercase mt-1 flex items-center gap-2">
                    <span>{activeLoc.city.split(" (")[0]} Opportunistic Matrix</span>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(activeLoc.city)}
                      className="p-1 hover:bg-[#292f38] rounded text-yellow-500 transition-all shrink-0"
                      title={favorites.includes(activeLoc.city) ? "Remove current from favorites" : "Save current to favorites"}
                    >
                      <Star size={18} fill={favorites.includes(activeLoc.city) ? "#ffd23f" : "none"} className={favorites.includes(activeLoc.city) ? "text-[#ffd23f]" : "text-[#9da9b8] hover:text-[#ffd23f]"} />
                    </button>
                  </h1>
                </div>
              </div>

              {/* Dynamic Sectors Dropdown / Control in active header */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto relative z-10">
                
                {/* Quick Sector Switch Pill */}
                <div className="bg-[#14181f] p-1.5 rounded-lg border border-[#292f38] flex items-center gap-1.5 self-start">
                  <span className="text-[10px] font-bold text-gray-500 font-mono px-1">SECTORS:</span>
                  {(["North America", "Europe", "Asia-Pacific"] as const).map((cont) => (
                    <button
                      key={cont}
                      onClick={() => {
                        setSelectedContinent(cont);
                        const matched = locations.filter(l => l.continent === cont);
                        if (matched.length > 0) setActiveCityName(matched[0].city);
                      }}
                      className={`px-3 py-1 text-[10px] uppercase font-bold rounded transition-colors ${
                        selectedContinent === cont
                          ? "bg-[#307de8] text-white"
                          : "text-[#9da9b8] hover:text-white hover:bg-white/5"
                      }`}
                    >
                      {cont.split(" ")[0]}
                    </button>
                  ))}
                </div>

                {/* Search form with teleport suggestion list */}
                <div className="relative w-full sm:w-64">
                  <form onSubmit={handleSearch} className="flex items-center bg-[#292f38] px-3.5 py-1.5 rounded-lg border border-[#3c4553] w-full">
                    <Search size={14} className="text-[#9da9b8] mr-2 shrink-0" />
                    <input
                      type="text"
                      placeholder="Teleport search city/coordinate..."
                      className="bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none w-full py-0.5"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </form>

                  {/* Suggestion list with in-search favoriting toggle */}
                  {searchQuery.trim().length > 0 && (
                    <div className="absolute top-full right-0 left-0 sm:left-auto sm:w-72 z-50 bg-[#1c2026] border border-[#3c4553] rounded-lg mt-1 p-1 max-h-60 overflow-y-auto shadow-2xl flex flex-col divide-y divide-[#292f38]/50 text-left">
                      {locations.filter((l) => 
                        l.city.toLowerCase().includes(searchQuery.trim().toLowerCase()) || 
                        l.coordinates.toLowerCase().includes(searchQuery.trim().toLowerCase())
                      ).length > 0 ? (
                        locations.filter((l) => 
                          l.city.toLowerCase().includes(searchQuery.trim().toLowerCase()) || 
                          l.coordinates.toLowerCase().includes(searchQuery.trim().toLowerCase())
                        ).map((loc) => {
                          const isFav = favorites.includes(loc.city);
                          return (
                            <div 
                              key={loc.city} 
                              className="flex items-center justify-between p-2 hover:bg-[#292f38] transition-colors cursor-pointer rounded text-left group"
                            >
                              <div 
                                onClick={() => {
                                  setSelectedContinent(loc.continent);
                                  setActiveCityName(loc.city);
                                  setSearchQuery("");
                                  triggerFlashNotification(`TELEPORT SUCCESS: Aligned to ${loc.city}`);
                                }}
                                className="flex-1 flex flex-col"
                              >
                                <span className="text-xs text-white font-bold group-hover:text-[#307de8] transition-colors leading-normal">
                                  {loc.city}
                                </span>
                                <span className="text-[10px] text-[#9da9b8] font-mono leading-none">
                                  {loc.coordinates}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleFavorite(loc.city);
                                }}
                                className="p-1 hover:bg-[#3c4553]/70 rounded text-yellow-500 transition-all mx-1 shrink-0"
                                title={isFav ? "Remove from favorites" : "Save as favorite"}
                              >
                                <Star size={13} fill={isFav ? "#ffd23f" : "none"} className={isFav ? "text-[#ffd23f]" : "text-[#9da9b8]"} />
                              </button>
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-3 text-[11px] text-gray-500 font-medium italic text-center">
                          No coordinates matched search query
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Location Select Buttons */}
            <div className="flex flex-wrap gap-2">
              {continentLocations.map((loc) => {
                const isActive = activeLoc.city === loc.city;
                return (
                  <button
                    key={loc.city}
                    onClick={() => handleLocationClick(loc.city)}
                    className={`px-5 py-3 text-[11px] font-black rounded-lg transition-all duration-300 uppercase tracking-wider flex items-center gap-2 border select-none ${
                      isActive
                        ? "bg-[#307de8] text-white border-[#307de8] shadow-lg shadow-[#307de8]/25"
                        : "bg-[#1c2026] text-[#9da9b8] border-[#292f38] hover:border-gray-600 hover:text-white"
                    }`}
                  >
                    <MapPin size={11} className={isActive ? "text-[#00f5d4] animate-bounce" : "text-[#307de8]"} />
                    <span>{loc.city.split(" (")[0]} coordinates</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setNewCityContinent(selectedContinent || "North America");
                  setAddCityModalOpen(true);
                }}
                className="px-4 py-3 bg-[#1c2026] hover:bg-[#307de8] text-[#abc7ff] hover:text-white border border-[#292f38] hover:border-[#307de8] rounded-lg text-[11px] font-black uppercase tracking-wider transition-all duration-300 flex items-center gap-2 select-none group"
              >
                <Plus size={11} className="text-[#307de8] group-hover:text-white" />
                <span>Add Custom City</span>
              </button>
            </div>

            {/* Favorites Jump Strip */}
            {favorites.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 bg-[#1c2026]/40 p-2.5 rounded-lg border border-[#292f38]/60 mt-1 select-none">
                <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider font-mono flex items-center gap-1 shrink-0">
                  <Star size={11} className="text-[#ffd23f]" fill="#ffd23f" />
                  <span>Favorite Shortcuts:</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {favorites.map((favCity) => {
                    const isCurrent = activeLoc.city === favCity;
                    const matched = locations.find((l) => l.city === favCity);
                    if (!matched) return null;
                    return (
                      <button
                        key={favCity}
                        onClick={() => {
                          setSelectedContinent(matched.continent);
                          setActiveCityName(matched.city);
                          triggerFlashNotification(`FAST TRAVEL: Connected ${favCity.split(" (")[0]} Matrix`);
                        }}
                        className={`px-3 py-1.5 text-[10px] font-black rounded uppercase tracking-wider flex items-center gap-1.5 border transition-all ${
                          isCurrent
                            ? "bg-[#307de8] text-white border-[#307de8] shadow shadow-[#307de8]/15"
                            : "bg-[#14181f] text-[#9da9b8] border-[#292f38] hover:border-gray-600 hover:text-white"
                        }`}
                      >
                        <span className={`size-1.5 rounded-full ${isCurrent ? 'bg-[#00f5d4] animate-ping' : 'bg-yellow-500'}`}></span>
                        <span>{favCity.split(" (")[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Interactive Map Wrapper & Control Grids */}
            <div className="grid grid-cols-12 gap-6 items-stretch">
              
              {/* Left Stats Section & Heatmap Controls (Col 4) */}
              <div className="col-span-12 lg:col-span-4 flex flex-col gap-4">
                
                {/* Metric Card 1: Density */}
                <div className="bg-[#1c2026] p-5 rounded-xl border border-[#292f38] shadow-xl relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[#307de8]/3 rounded-full blur-xl pointer-events-none"></div>
                  <div>
                    <div className="flex justify-between items-center text-[#9da9b8] text-xs font-bold uppercase tracking-wider mb-4">
                      <span>Focused Occupancy Density</span>
                      <Activity size={14} className="text-[#307de8] animate-pulse" />
                    </div>
                    
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-white text-5xl font-black tracking-tight leading-none">
                        {activeLoc.density.toFixed(1)}%
                      </span>
                      <span className="text-[#00c284] text-xs font-black bg-[#00c284]/10 border border-[#00c284]/20 py-0.5 px-2 rounded-full flex items-center gap-0.5 select-none">
                        +{(activeLoc.density / 20).toFixed(1)}% VS LY
                      </span>
                    </div>

                    <div className="w-full h-2 bg-[#14181f] mt-4.5 rounded-full overflow-hidden border border-white/5">
                      <motion.div
                        className="h-full bg-gradient-to-r from-[#307de8] to-[#00f5d4] rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${activeLoc.density}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                      ></motion.div>
                    </div>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-5 font-medium leading-normal italic select-none">
                    * Interactive occupancy parameter reflects registered restaurant operations per square kilometer of central zoning sector.
                  </p>
                </div>

                {/* Metric Card 2: Proximity */}
                <div className="bg-[#1c2026] p-5 rounded-xl border border-[#292f38] shadow-xl relative overflow-hidden flex flex-col gap-3">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[#ffd23f]/3 rounded-full blur-xl pointer-events-none"></div>
                  <div className="flex justify-between items-center">
                    <h3 className="text-[#9da9b8] text-xs font-bold uppercase tracking-wider">
                      Competitor Proximity Horizon
                    </h3>
                    <Layers size={14} className="text-[#ffd23f]" />
                  </div>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-white text-4xl font-extrabold tracking-tight">
                      {activeLoc.proximity}
                    </span>
                    <span className="text-[#9da9b8] text-xs font-medium font-mono">Radial Spacing</span>
                  </div>
                  <div className="flex gap-1.5 h-1.5 mt-2 bg-[#14181f] p-0.5 rounded-full border border-white/5">
                    <div className="flex-1 bg-[#00c284] rounded-full"></div>
                    <div className="flex-1 bg-[#00c284] rounded-full"></div>
                    <div className="flex-1 bg-[#292f38] rounded-full"></div>
                    <div className="flex-1 bg-[#292f38] rounded-full"></div>
                  </div>
                </div>

                {/* Control Slider: Target Density Tuning */}
                <div className="bg-[#1c2026] p-4.5 rounded-xl border border-[#292f38] shadow-md flex flex-col gap-2.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-white font-bold opacity-85 uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                      <Sliders size={12} className="text-[#307de8]" />
                      Simulate Density Tuning
                    </span>
                    <span className="text-[#307de8] font-bold font-mono">{activeLoc.density.toFixed(1)}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="99"
                    step="0.5"
                    value={activeLoc.density}
                    className="w-full h-1 bg-black/45 rounded-lg appearance-none cursor-pointer accent-[#307de8] outline-none"
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setLocations((prev) =>
                        prev.map((l) => (l.city === activeLoc.city ? { ...l, density: val } : l))
                      );
                    }}
                  />
                </div>

                {/* Heatmap Customizer Configurator Panel */}
                <div className="bg-[#1c2026] p-5 rounded-xl border border-[#292f38] flex flex-col gap-4 shadow-xl">
                  <div>
                    <span className="text-[10px] font-black text-[#307de8] uppercase tracking-widest block font-mono">
                      MATRIX RADAR INTERFACE
                    </span>
                    <h4 className="text-sm font-black text-white uppercase tracking-tight mt-1">
                      Zoning Saturation Horizon Overlays
                    </h4>
                  </div>

                  {/* Toggle Switch */}
                  <div className="flex justify-between items-center border-b border-[#292f38]/60 pb-3 mt-1 text-xs">
                    <span className="text-[#a5b2c3] font-bold">Activate D3 Heatmap Overlay</span>
                    <button
                      type="button"
                      onClick={() => setShowHeatmap(!showHeatmap)}
                      className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors duration-200 outline-none ${
                        showHeatmap ? "bg-[#307de8]" : "bg-[#292f38]"
                      }`}
                    >
                      <span
                        className={`inline-block size-3.5 transform rounded-full bg-white transition-transform duration-200 ${
                          showHeatmap ? "translate-x-5" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  {showHeatmap && (
                    <>
                      {/* Opacity Control */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-[#a5b2c3] font-medium">Thermal Layer Intensity</span>
                          <span className="text-white font-mono font-bold">{(heatmapOpacity * 100).toFixed(0)}%</span>
                        </div>
                        <input
                          type="range"
                          min="10"
                          max="100"
                          step="5"
                          className="w-full h-1 bg-[#292f38] rounded-lg appearance-none cursor-pointer accent-[#307de8]"
                          value={heatmapOpacity * 100}
                          onChange={(e) => setHeatmapOpacity(parseFloat(e.target.value) / 100)}
                        />
                      </div>

                      {/* Radius Control */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-[#a5b2c3] font-medium">Thermal Node Radius</span>
                          <span className="text-white font-mono font-bold">{heatmapRadius}px</span>
                        </div>
                        <input
                          type="range"
                          min="15"
                          max="75"
                          step="5"
                          className="w-full h-1 bg-[#292f38] rounded-lg appearance-none cursor-pointer accent-[#307de8]"
                          value={heatmapRadius}
                          onChange={(e) => setHeatmapRadius(parseInt(e.target.value))}
                        />
                      </div>

                      {/* Horizon Filter Selector */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] text-[#a5b2c3] uppercase font-black tracking-wider font-mono">
                          Filter by Horizon Urgency
                        </label>
                        <select
                          className="bg-[#292f38] text-xs text-white p-2.5 rounded-lg border border-[#3c4553] cursor-pointer focus:outline-none focus:border-[#307de8] w-full font-bold uppercase tracking-wide"
                          value={horizonFilter}
                          onChange={(e) => setHorizonFilter(e.target.value)}
                        >
                          <option value="all">Show All Saturation Horizons</option>
                          <option value="critical">Critical Urgency (&lt;10 Months)</option>
                          <option value="mid">Optimal Expansion (10-18 Months)</option>
                          <option value="runway">Long Developmental Runway (18M+)</option>
                        </select>
                      </div>

                      {/* Interactive Legend Grid */}
                      <div className="bg-[#14181f]/80 p-3 rounded-lg border border-white/5 flex flex-col gap-2 shadow-inner">
                        <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest block border-b border-white/5 pb-1 select-none">
                          Thermal Saturation Legend
                        </span>
                        <div className="flex flex-col gap-2 text-[10px] font-semibold">
                          <div className="flex gap-2 items-center text-white">
                            <span className="size-2.5 rounded-full bg-[#ff3b5c] shrink-0 border border-white/15"></span>
                            <span className="font-bold text-[#ff3b5c] font-mono whitespace-nowrap">🔴 CRITICAL (&lt;10M)</span>
                            <span className="text-gray-400 font-normal leading-none">- High saturation danger</span>
                          </div>
                          <div className="flex gap-2 items-center text-white">
                            <span className="size-2.5 rounded-full bg-[#ffd23f] shrink-0 border border-white/15"></span>
                            <span className="font-bold text-[#ffd23f] font-mono whitespace-nowrap">🟡 MID (10-18M)</span>
                            <span className="text-gray-400 font-normal leading-none">- Optimal entry window</span>
                          </div>
                          <div className="flex gap-2 items-center text-white">
                            <span className="size-2.5 rounded-full bg-[#00f5d4] shrink-0 border border-white/15"></span>
                            <span className="font-bold text-[#00f5d4] font-mono whitespace-nowrap">🟢 STABLE (18M+)</span>
                            <span className="text-gray-400 font-normal leading-none">- Maximum growth runway</span>
                          </div>
                        </div>
                      </div>

                      {/* Strategic Map Clustering Configurator */}
                      <div className="border-t border-[#292f38]/60 pt-3.5 flex flex-col gap-3">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-[#a5b2c3] font-bold">Interactive Node Clustering</span>
                          <button
                            type="button"
                            onClick={() => {
                              const nextVal = !clusteringEnabled;
                              setClusteringEnabled(nextVal);
                              triggerFlashNotification(
                                nextVal
                                  ? "CLUSTERING ACTIVATED: Geographic hotspots merged into regional diagnostic clusters."
                                  : "CLUSTERING DEACTIVATED: Restored individual coordinate node streams."
                              );
                            }}
                            className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors duration-200 outline-none ${
                              clusteringEnabled ? "bg-[#307de8]" : "bg-[#292f38]"
                            }`}
                          >
                            <span
                              className={`inline-block size-3.5 transform rounded-full bg-white transition-transform duration-200 ${
                                clusteringEnabled ? "translate-x-5" : "translate-x-1"
                              }`}
                            />
                          </button>
                        </div>

                        {clusteringEnabled && (
                          <div className="flex flex-col gap-1.5 pl-2.5 border-l-2 border-[#307de8]/30">
                            <div className="flex justify-between text-[11px]">
                              <span className="text-gray-400 font-medium">Cluster Proximity Radius</span>
                              <span className="text-[#307de8] font-mono font-bold">{clusterThresholdPercent}% Map Width</span>
                            </div>
                            <input
                              type="range"
                              min="8"
                              max="30"
                              step="1"
                              className="w-full h-1 bg-[#292f38] rounded-lg appearance-none cursor-pointer accent-[#307de8]"
                              value={clusterThresholdPercent}
                              onChange={(e) => setClusterThresholdPercent(parseInt(e.target.value))}
                            />
                            <p className="text-[9px] text-gray-500 leading-normal">
                              Aggregates adjacent nodes within relative coordinate space. Click a cluster on the map to dynamically zoom and disperse nodes.
                            </p>
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  {/* Simulator Trigger */}
                  <button
                    type="button"
                    onClick={() => {
                      setAddNodeMode(!addNodeMode);
                      if (addNodeMode) {
                        setNewNodeCoords(null);
                      }
                    }}
                    className={`w-full font-black text-xs py-3 px-4 rounded-lg uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-300 border ${
                      addNodeMode
                        ? "bg-[#ff3b5c]/10 text-[#ff3b5c] border-[#ff3b5c]/30 hover:bg-[#ff3b5c]/15"
                        : "bg-[#292f38] hover:bg-[#3c4553] text-[#abc7ff] border-transparent"
                    }`}
                  >
                    <MapPin size={14} className={addNodeMode ? "animate-pulse" : ""} />
                    <span>{addNodeMode ? "Deactivate Grid Simulator" : "Deploy Simulation Node"}</span>
                  </button>
                </div>
              </div>

              {/* Center / Right Map Core Canvas (Col 8) */}
              <div
                ref={mapContainerRef}
                onClick={handleMapClick}
                className={`col-span-12 lg:col-span-8 flex flex-col z-0 relative rounded-xl overflow-hidden border transition-all duration-300 min-h-[480px] lg:min-h-0 select-none ${
                  addNodeMode ? "border-[#307de8]/70 cursor-crosshair ring-2 ring-[#307de8]/30" : "border-[#292f38]"
                }`}
              >
                {/* Visual zooming wrapper with smooth hardware-accelerated Bezier transition */}
                <div
                  className="absolute inset-0 w-full h-full transform-gpu"
                  style={{
                    transform: `scale(${1 + (zoom - 14) * 0.12})`,
                    transformOrigin: "center center",
                    transition: "transform 650ms cubic-bezier(0.25, 1, 0.35, 1)"
                  }}
                >
                  {/* Map Base Image with conditional styling */}
                  <div className={`absolute inset-0 w-full h-full transition-colors duration-300 ${
                    theme === "dark" ? "bg-[#0c0e12]" : "bg-[#f5f7fa]"
                  }`}>
                    <img
                      src={activeLoc.mapImage}
                      alt={`${activeLoc.city} Detailed Map Blueprint`}
                      className={`w-full h-full object-cover transition-all duration-300 ${
                        theme === "dark"
                          ? activeLoc.mapImage.includes("tactical_map") || activeLoc.mapImage.includes("_map")
                            ? "brightness-[0.75] contrast-[1.05]"
                            : "grayscale brightness-[0.38] contrast-[1.2]"
                          : activeLoc.mapImage.includes("tactical_map") || activeLoc.mapImage.includes("_map")
                            ? "invert brightness-[1.05] contrast-[0.92] saturate-[1.3] hue-rotate-[180deg]"
                            : "grayscale brightness-[1.05] contrast-[1.1] opacity-75"
                      }`}
                      referrerPolicy="no-referrer"
                    />
                    {/* Ambient overlay shadows */}
                    {theme === "dark" ? (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-t from-[#111418] via-transparent to-[#111418]/60 opacity-80 pointer-events-none"></div>
                        <div className="absolute inset-0 bg-gradient-to-r from-[#111418]/80 via-transparent to-transparent pointer-events-none"></div>
                      </>
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-t from-[#f5f7fa] via-transparent to-[#f5f7fa]/60 opacity-80 pointer-events-none"></div>
                        <div className="absolute inset-0 bg-gradient-to-r from-[#f5f7fa]/90 via-transparent to-transparent pointer-events-none"></div>
                      </>
                    )}
                  </div>

                  {/* D3 SVG Heatmap Layer overlay on top of vignette background */}
                  {showHeatmap && (
                    <svg
                      ref={svgRef}
                      className="absolute inset-0 w-full h-full pointer-events-none z-10"
                      style={{ opacity: heatmapOpacity }}
                    >
                      <defs>
                        <radialGradient id="grad-critical" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#ff3b5c" stopOpacity="1" />
                          <stop offset="25%" stopColor="#ff3b5c" stopOpacity="0.55" />
                          <stop offset="65%" stopColor="#ff3b5c" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="#ff3b5c" stopOpacity="0" />
                        </radialGradient>
                        <radialGradient id="grad-mid" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#ffd23f" stopOpacity="1" />
                          <stop offset="25%" stopColor="#ffd23f" stopOpacity="0.55" />
                          <stop offset="65%" stopColor="#ffd23f" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="#ffd23f" stopOpacity="0" />
                        </radialGradient>
                        <radialGradient id="grad-runway" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#00f5d4" stopOpacity="1" />
                          <stop offset="25%" stopColor="#00f5d4" stopOpacity="0.55" />
                          <stop offset="65%" stopColor="#00f5d4" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="#00f5d4" stopOpacity="0" />
                        </radialGradient>
                      </defs>
                      <g id="nodes-group" className="pointer-events-none" />
                    </svg>
                  )}
                </div>

                {/* Floating Status Indicator Overlay values */}
                <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 max-w-[280px]">
                  <span className="bg-[#1c2026]/95 backdrop-blur-md text-white text-[10px] font-black font-mono py-2 px-3.5 rounded-lg shadow-2xl border border-[#292f38] flex items-center gap-2 select-none">
                    <span className="size-2 bg-[#00c284] rounded-full animate-pulse shrink-0"></span>
                    <span>SENSORY_ZOOM: {zoom}x</span>
                    <span className="text-gray-500 font-normal">|</span>
                    <span>TEL_GRID: {showHeatmap ? "BOUND_D3" : "OFF"}</span>
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
                  <div className="bg-[#1c2026]/90 backdrop-blur-md p-4 rounded-xl border border-white/10 text-xs flex flex-col gap-1.5 max-w-xs shadow-2xl">
                    <div className="flex items-center gap-1.5">
                      <Globe size={12} className="text-[#307de8]" />
                      <p className="text-white font-extrabold text-sm leading-tight">{activeLoc.city}</p>
                    </div>
                    <p className="text-[#abc7ff]/80 font-mono text-[10px] tracking-wide bg-white/5 py-0.5 px-2 rounded self-start mt-0.5 leading-tight">
                      GEOSEC: {activeLoc.coordinates}
                    </p>
                  </div>
                </div>

                {/* Simulated node deployment instructions banner */}
                {addNodeMode && (
                  <div className="absolute top-16 left-4 right-4 z-20 bg-[#307de8] text-white text-xs font-bold py-3 px-5 rounded-lg shadow-2xl flex items-center justify-between border border-white/20 animate-pulse">
                    <div className="flex items-center gap-2.5">
                      <MapPin size={16} className="text-[#00f5d4] shrink-0" />
                      <span>SIMULATOR COMMITTED: Click anywhere on the city map graphic to generate a mock target node.</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAddNodeMode(false);
                      }}
                      className="bg-black/30 hover:bg-black/55 text-white font-black px-3 py-1 rounded text-[9px] uppercase tracking-wider"
                    >
                      Disable
                    </button>
                  </div>
                )}

                {/* Zoom Controls overlays */}
                <div className="absolute top-4 right-4 z-10 flex flex-col gap-1.5">
                  <button
                    onClick={() => setZoom(Math.min(zoom + 1, 18))}
                    className="size-10 rounded-lg bg-[#1c2026]/95 hover:bg-[#307de8] text-white flex items-center justify-center border border-[#3c4553] hover:border-[#307de8] shadow-lg transition-all"
                    title="Zoom In"
                  >
                    <span className="text-lg font-black font-sans">+</span>
                  </button>
                  <button
                    onClick={() => setZoom(Math.max(zoom - 1, 10))}
                    className="size-10 rounded-lg bg-[#1c2026]/95 hover:bg-[#307de8] text-white flex items-center justify-center border border-[#3c4553] hover:border-[#307de8] shadow-lg transition-all"
                    title="Zoom Out"
                  >
                    <span className="text-lg font-black font-sans">-</span>
                  </button>
                  <button
                    onClick={() => setZoom(14)}
                    className="size-10 rounded-lg bg-[#1c2026]/95 hover:bg-[#307de8] text-white flex items-center justify-center border border-[#3c4553] hover:border-[#307de8] shadow-lg transition-all mt-1.5"
                    title="Recenter Feed Coordinates"
                  >
                    <Compass size={16} />
                  </button>
                </div>

                {/* Glowing Center Target Pin */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
                  <div className="relative flex items-center justify-center">
                    <div className="absolute w-28 h-28 bg-[#307de8]/15 rounded-full animate-ping"></div>
                    <div className="absolute w-14 h-14 bg-[#307de8]/30 rounded-full border border-[#307de8]/60 blur-xs animate-pulse"></div>
                    <div className="w-5 h-5 bg-white rounded-full border-2 border-[#307de8] shadow-2xl flex items-center justify-center">
                      <span className="w-2 h-2 bg-[#307de8] rounded-full"></span>
                    </div>
                  </div>
                </div>

                {/* Overlaid Hover Tooltip (Targeted directly to dynamic hover client percentage points, with exact spatial zoom scaling tracking, fully animated with motion/react) */}
                <AnimatePresence>
                  {hoveredRegion && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: 10, x: "-50%" }}
                      animate={{ opacity: 1, scale: 1, y: 0, x: "-50%" }}
                      exit={{ opacity: 0, scale: 0.9, y: 10, x: "-50%" }}
                      transition={{ type: "spring", stiffness: 350, damping: 25 }}
                      className="absolute z-30 pointer-events-none bg-[#14181f]/95 backdrop-blur-md p-4 rounded-lg shadow-2xl border w-64 flex flex-col gap-2.5"
                      style={{
                        left: `${50 + (hoveredRegion.xRel - 50) * (1 + (zoom - 14) * 0.12)}%`,
                        top: (() => {
                          const visualY = 50 + (hoveredRegion.yRel - 50) * (1 + (zoom - 14) * 0.12);
                          return `${visualY > 55 ? visualY - 34 : visualY + 8}%`;
                        })(),
                        borderColor:
                          hoveredRegion.saturationMonths < 10
                            ? "#ff3b5c"
                            : hoveredRegion.saturationMonths <= 18
                            ? "#ffd23f"
                            : "#00f5d4",
                        boxShadow: `0 15px 30px -5px rgba(0, 0, 0, 0.6), 0 0 16px -2px ${
                          hoveredRegion.saturationMonths < 10
                            ? "rgba(255, 59, 92, 0.45)"
                            : hoveredRegion.saturationMonths <= 18
                            ? "rgba(255, 210, 63, 0.45)"
                            : "rgba(0, 245, 212, 0.45)"
                        }`,
                      }}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="text-white font-extrabold text-xs uppercase tracking-tight truncate max-w-[150px]">
                          {hoveredRegion.name}
                        </h4>
                        <span
                          className="px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider whitespace-nowrap border"
                          style={{
                            backgroundColor:
                              hoveredRegion.saturationMonths < 10
                                ? "rgba(255, 59, 92, 0.12)"
                                : hoveredRegion.saturationMonths <= 18
                                ? "rgba(255, 210, 63, 0.12)"
                                : "rgba(0, 245, 212, 0.12)",
                            color:
                              hoveredRegion.saturationMonths < 10
                                ? "#ff3b5c"
                                : hoveredRegion.saturationMonths <= 18
                                ? "#ffd23f"
                                : "#00f5d4",
                            borderColor:
                              hoveredRegion.saturationMonths < 10
                                ? "rgba(255, 59, 92, 0.3)"
                                : hoveredRegion.saturationMonths <= 18
                                ? "rgba(255, 210, 63, 0.3)"
                                : "rgba(0, 245, 212, 0.3)",
                          }}
                        >
                          {hoveredRegion.saturationMonths < 10
                            ? "CRITICAL"
                            : hoveredRegion.saturationMonths <= 18
                            ? "OPTIMAL"
                            : "GROWTH"}
                        </span>
                      </div>

                      <div className="border-t border-[#292f38] pt-2 flex flex-col gap-1.5 text-xs">
                        <div className="flex justify-between items-center bg-white/5 px-2 py-1 rounded">
                          <span className="text-gray-400 text-[9px] uppercase font-bold flex items-center gap-1">
                            <Activity size={10} className="text-gray-400" />
                            Horizon Limit
                          </span>
                          <span className="text-white font-mono font-bold">{hoveredRegion.saturationMonths} Months</span>
                        </div>

                        <div className="flex justify-between items-center bg-white/5 px-2 py-1 rounded">
                          <span className="text-gray-400 text-[9px] uppercase font-bold flex items-center gap-1">
                            <Sliders size={10} className="text-gray-400" />
                            Opportunity index
                          </span>
                          <span className="text-[#00c284] font-mono font-bold">{hoveredRegion.opportunityRating}/100</span>
                        </div>

                        <div className="flex justify-between items-center bg-white/5 px-2 py-1 rounded">
                          <span className="text-gray-400 text-[9px] uppercase font-bold flex items-center gap-1">
                            <TrendingUp size={10} className="text-[#00f5d4]" />
                            Yield Projection
                          </span>
                          <span className="text-[#00c284] font-mono font-bold">
                            {(() => {
                              const numericYield = parseFloat(activeLoc.yieldProjection.replace(/[^\d.]/g, "")) || 15.0;
                              // Scale slightly by opportunity rating relative to average 85
                              const subRegionYield = (numericYield * (hoveredRegion.opportunityRating / 85)).toFixed(1);
                              return `+${subRegionYield}% Est.`;
                            })()}
                          </span>
                        </div>

                        {/* Dynamic Growth Indicator Badge */}
                        <div className="flex justify-between items-center bg-white/5 px-2 py-1 rounded">
                          <span className="text-gray-400 text-[9px] uppercase font-bold flex items-center gap-1">
                            <Sparkles size={10} className="text-purple-400" />
                            Growth Momentum
                          </span>
                          <span className={`font-mono font-bold text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded border flex items-center gap-1 ${
                            hoveredRegion.growthTrend === "surging"
                              ? "bg-emerald-500/10 text-[#00c284] border-emerald-500/20"
                              : hoveredRegion.growthTrend === "high"
                                ? "bg-teal-500/10 text-[#00f5d4] border-teal-500/20"
                                : hoveredRegion.growthTrend === "stable"
                                  ? "bg-blue-500/10 text-[#abc7ff] border-[#abc7ff]/20"
                                  : hoveredRegion.growthTrend === "cooling"
                                    ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                    : "bg-red-500/10 text-red-400 border-red-500/20"
                          }`}>
                            <span>{hoveredRegion.growthTrend}</span>
                            <span>(+{hoveredRegion.growthRate}%)</span>
                          </span>
                        </div>

                        <div className="flex justify-between items-center bg-white/5 px-2 py-1 rounded">
                          <span className="text-gray-400 text-[9px] uppercase font-bold flex items-center gap-1">
                            <Cpu size={10} className="text-purple-400" />
                            Barrier level
                          </span>
                          <span className="text-white font-semibold text-[10px] truncate max-w-[120px]" title={activeLoc.barrierToEntry}>
                            {(() => {
                              const isCritical = hoveredRegion.saturationMonths < 10;
                              const isSaturated = hoveredRegion.competitorCount > 18;
                              if (isCritical) return "Immediate Cap";
                              if (isSaturated) return "High Competition";
                              return activeLoc.barrierToEntry.split(" / ")[0];
                            })()}
                          </span>
                        </div>

                        <div className="flex justify-between items-center bg-white/5 px-2 py-1 rounded">
                          <span className="text-gray-400 text-[9px] uppercase font-bold flex items-center gap-1">
                            <Layers size={10} className="text-gray-400" />
                            Competitor Brands
                          </span>
                          <span className="text-white font-mono font-bold">{hoveredRegion.competitorCount} Units</span>
                        </div>

                        <div className="text-[10px] text-gray-400 leading-normal pt-1.5 flex items-start gap-1 border-t border-[#292f38]/60 mt-0.5">
                          <Info size={11} className="text-[#307de8] mt-0.5 shrink-0" />
                          <span className="italic leading-normal">"{hoveredRegion.demographicsInfo}"</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Simulation Modal Configurator absolute over Map canvas context */}
                {addNodeModalOpen && newNodeCoords && (
                  <div
                    className="absolute inset-0 bg-[#0c0e12]/85 backdrop-blur-md z-30 flex items-center justify-center p-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="bg-[#1c2026] border border-[#292f38] p-5 rounded-xl w-full max-w-sm shadow-2xl flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-200 text-left">
                      <div className="border-b border-[#292f38] pb-2.5">
                        <h4 className="text-white text-sm font-black tracking-tight uppercase flex items-center gap-2">
                          <MapPin size={16} className="text-[#307de8]" />
                          Inject Simulation Region Node
                        </h4>
                        <p className="text-[#9da9b8] text-[9px] mt-1 font-mono tracking-wide">
                          TELEMETRY PIN SEC_KEY: [HRel: {newNodeCoords.xRel.toFixed(1)}%, VRel: {newNodeCoords.yRel.toFixed(1)}%]
                        </p>
                      </div>

                      <div className="flex flex-col gap-3 text-xs text-white">
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Region Corridor Name</label>
                          <input
                            type="text"
                            className="bg-[#292f38] border border-[#3c4553] p-2 rounded text-white focus:outline-none focus:border-[#307de8] text-xs font-bold"
                            placeholder="e.g. West SOHO Creative Lane"
                            value={simName}
                            onChange={(e) => setSimName(e.target.value)}
                          />
                        </div>

                        <div className="flex flex-col gap-1 bg-[#14181f] p-2.5 rounded border border-[#292f38]">
                          <div className="flex justify-between items-center mb-1">
                            <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Saturation Horizon Timing</label>
                            <span className="text-[#ffd23f] font-mono font-bold">{simMonths} Months</span>
                          </div>
                          <input
                            type="range"
                            min="3"
                            max="36"
                            step="1"
                            className="w-full accent-[#307de8] cursor-pointer"
                            value={simMonths}
                            onChange={(e) => setSimMonths(parseInt(e.target.value))}
                          />
                          <div className="flex justify-between text-[8px] text-gray-500 font-mono mt-1 select-none">
                            <span>3M (Severe)</span>
                            <span>18M (Medium)</span>
                            <span>36M (Prolonged)</span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1 bg-[#14181f] p-2.5 rounded border border-[#292f38]">
                          <div className="flex justify-between items-center mb-1">
                            <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Opportunity rating</label>
                            <span className="text-[#00c284] font-mono font-bold">{simOpportunity}%</span>
                          </div>
                          <input
                            type="range"
                            min="10"
                            max="100"
                            step="1"
                            className="w-full accent-[#307de8] cursor-pointer"
                            value={simOpportunity}
                            onChange={(e) => setSimOpportunity(parseInt(e.target.value))}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Competitor Count</label>
                            <input
                              type="number"
                              min="0"
                              max="99"
                              className="bg-[#292f38] border border-[#3c4553] p-1.5 rounded text-white focus:outline-none focus:border-[#307de8] text-xs font-bold font-mono"
                              value={simCompetitors}
                              onChange={(e) => setSimCompetitors(parseInt(e.target.value) || 0)}
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] text-[#9da9b8] uppercase font-black tracking-wider">Corridor Demographics</label>
                            <input
                              type="text"
                              className="bg-[#292f38] border border-[#3c4553] p-1.5 rounded text-white focus:outline-none text-xs font-bold"
                              placeholder="e.g. Theater districts & commuters"
                              value={simDemographics}
                              onChange={(e) => setSimDemographics(e.target.value)}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 justify-end text-[10px] mt-1.5 border-t border-[#292f38] pt-3.5">
                        <button
                          type="button"
                          onClick={() => {
                            setAddNodeModalOpen(false);
                            setNewNodeCoords(null);
                            setAddNodeMode(false);
                            setSimName("");
                          }}
                          className="px-4 py-2 bg-[#292f38] hover:bg-[#3c4553] text-[#9da9b8] font-bold rounded uppercase transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const name = simName.trim() || `Grid Sector ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${Math.floor(Math.random() * 90 + 10)}`;
                            addCustomSubRegion({
                              name,
                              xRel: newNodeCoords.xRel,
                              yRel: newNodeCoords.yRel,
                              saturationMonths: simMonths,
                              opportunityRating: simOpportunity,
                              competitorCount: simCompetitors,
                              demographicsInfo: simDemographics.trim() || "Local epicurean foot traffic"
                            });
                            setSimName("");
                            setSimMonths(12);
                            setSimOpportunity(85);
                            setSimCompetitors(5);
                            setSimDemographics("Affluent lifestyle seekers");
                            setAddNodeModalOpen(false);
                            setNewNodeCoords(null);
                            setAddNodeMode(false);
                            triggerFlashNotification(`SUCCESS: Registered simulated node "${name}" inside digital telemetry arrays.`);
                          }}
                          className="px-4.5 py-2.5 bg-[#307de8] hover:bg-white hover:text-black text-white font-black rounded uppercase transition-all duration-300 shadow-md"
                        >
                          Inject Node
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Overlaid Executive Glass Panel (aligned absolute right matching layout) */}
                <div className="absolute right-4 bottom-4 z-20 max-w-sm w-full md:w-[350px] pointer-events-auto select-none">
                  <div className="bg-[#1c2026]/95 backdrop-blur-md p-5 rounded-xl border border-white/10 shadow-2xl flex flex-col gap-4 relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-24 h-24 bg-[#307de8]/12 blur-2xl rounded-full"></div>
                    <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-[#307de8]/8 blur-2xl rounded-full"></div>

                    <header className="relative">
                      <div className="bg-[#307de8]/20 text-[#abc7ff] border border-[#307de8]/30 px-2.5 py-0.5 text-[8px] font-black uppercase tracking-widest rounded inline-block mb-2 font-mono">
                        Sector Analysis Locked
                      </div>
                      <h2 className="text-white text-lg font-black tracking-tight leading-tight uppercase">
                        Strategic Telemetry Summary
                      </h2>
                    </header>

                    <div className="grid grid-cols-2 gap-2.5 relative text-xs">
                      <div className="bg-white/5 p-2 rounded border border-white/5">
                        <p className="text-gray-400 text-[8px] font-bold uppercase tracking-wider mb-0.5 font-mono">
                          Market Window
                        </p>
                        <p className="text-white font-black">{activeLoc.marketWindow}</p>
                      </div>
                      <div className="bg-white/5 p-2 rounded border border-white/5">
                        <p className="text-gray-400 text-[8px] font-bold uppercase tracking-wider mb-0.5 font-mono">
                          System Recommendation
                        </p>
                        <p className="text-white font-black truncate">{activeLoc.recommendation}</p>
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-3 flex flex-col gap-1 relative">
                      <p className="text-gray-400 text-[9px] font-black uppercase tracking-wider font-mono">
                        Executive Summary
                      </p>
                      <p className="text-white/90 text-xs leading-relaxed font-semibold">
                        {activeLoc.summaryText}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleAcquire}
                      className="w-full bg-white hover:bg-[#307de8] hover:text-white text-black font-black text-xs py-3 rounded-lg uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 mt-1.5 shadow-lg relative z-10"
                    >
                      <span>Execute Priority Lease Lock</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>

              </div>

            </div>

            {/* Bottom Coordinate Indicator Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-4">
              
              <div className="bg-[#1c2026] p-4 border border-[#292f38] rounded-xl flex items-center gap-4 shadow-md">
                <div className="size-11 bg-white/5 border border-white/10 text-white flex items-center justify-center rounded-lg shadow-sm">
                  <MapPin size={18} className="text-[#307de8]" />
                </div>
                <div>
                  <p className="text-[#9da9b8] text-[9px] font-black uppercase tracking-wider font-mono">Telemetry Coordinates</p>
                  <p className="text-white font-bold text-xs mt-0.5">{activeLoc.coordinates}</p>
                </div>
              </div>

              <div className="bg-[#1c2026] p-4 border border-[#292f38] rounded-xl flex items-center gap-4 shadow-md">
                <div className="size-11 bg-white/5 border border-white/10 text-white flex items-center justify-center rounded-lg shadow-sm">
                  <TrendingUp size={18} className="text-[#00f5d4]" />
                </div>
                <div>
                  <p className="text-[#9da9b8] text-[9px] font-black uppercase tracking-wider font-mono">Yield Projections</p>
                  <p className="text-[#00c284] font-black text-xs mt-0.5">{activeLoc.yieldProjection}</p>
                </div>
              </div>

              <div className="bg-[#1c2026] p-4 border border-[#292f38] rounded-xl flex items-center gap-4 shadow-md">
                <div className="size-11 bg-white/5 border border-white/10 text-white flex items-center justify-center rounded-lg shadow-sm">
                  <Globe size={18} className="text-[#ffd23f]" />
                </div>
                <div>
                  <p className="text-[#9da9b8] text-[9px] font-black uppercase tracking-wider font-mono">Target Reachable Niche</p>
                  <p className="text-white font-bold text-xs mt-0.5">{activeLoc.demographics}</p>
                </div>
              </div>

              <div className="bg-[#1c2026] p-4 border border-[#292f38] rounded-xl flex items-center gap-4 shadow-md">
                <div className="size-11 bg-white/5 border border-white/10 text-white flex items-center justify-center rounded-lg shadow-sm">
                  <Cpu size={18} className="text-purple-400" />
                </div>
                <div>
                  <p className="text-[#9da9b8] text-[9px] font-black uppercase tracking-wider font-mono">Major Barrier to Entry</p>
                  <p className="text-white font-bold text-xs mt-0.5 truncate max-w-[150px] md:max-w-none">{activeLoc.barrierToEntry}</p>
                </div>
              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* CUSTOM TERRITORY REGISTRY FORM MODAL */}
      {addCityModalOpen && (
        <div className="fixed inset-0 bg-[#0c0e12]/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddCitySubmit}
            className="bg-[#1c2026] border border-[#292f38] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col p-6 gap-6 text-left animate-in fade-in zoom-in-95 duration-200"
          >
            <div className="flex justify-between items-start border-b border-[#292f38] pb-4 select-none">
              <div>
                <span className="text-[#307de8] text-[9px] font-black uppercase tracking-widest font-mono flex items-center gap-1">
                  <Sparkles size={11} className="animate-pulse" />
                  BCA Custom Location Registry
                </span>
                <h3 className="text-white text-xl font-black uppercase tracking-tight mt-1">
                  Register Custom Territory Slot
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAddCityModalOpen(false)}
                className="p-1 text-gray-400 hover:text-white transition-colors"
              >
                <span className="material-symbols-outlined font-bold">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-white">
              
              {/* Field 1: Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-[#9da9b8] uppercase font-black tracking-wider flex items-center gap-1.5 select-none">
                  <MapPin size={12} className="text-[#307de8]" />
                  Territory Name
                </label>
                <input
                  type="text"
                  required
                  className="bg-[#14181f] border border-[#292f38] p-2.5 rounded-lg text-white focus:outline-none focus:border-[#307de8] text-xs font-bold"
                  placeholder="Chicago, IL (Loop Core)"
                  value={newCityName}
                  onChange={(e) => setNewCityName(e.target.value)}
                />
              </div>

              {/* Field 2: Sector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-[#9da9b8] uppercase font-black tracking-wider flex items-center gap-1.5 select-none">
                  <Globe size={12} className="text-[#307de8]" />
                  Continent Sector
                </label>
                <select
                  className="bg-[#14181f] border border-[#292f38] p-2.5 rounded-lg text-white focus:outline-none focus:border-[#307de8] text-xs font-bold cursor-pointer"
                  value={newCityContinent}
                  onChange={(e) => setNewCityContinent(e.target.value as any)}
                >
                  <option value="North America">North America</option>
                  <option value="Europe">Europe</option>
                  <option value="Asia-Pacific">Asia-Pacific</option>
                </select>
              </div>

              {/* Field 3: Coordinates */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-[#9da9b8] uppercase font-black tracking-wider flex items-center gap-1.5 select-none">
                  <Compass size={12} className="text-[#307de8]" />
                  Satellite Coordinates
                </label>
                <input
                  type="text"
                  required
                  className="bg-[#14181f] border border-[#292f38] p-2.5 rounded-lg text-white focus:outline-none focus:border-[#307de8] text-xs font-mono font-bold"
                  placeholder="e.g. 41.8781° N, 87.6298° W"
                  value={newCityCoordinates}
                  onChange={(e) => setNewCityCoordinates(e.target.value)}
                />
              </div>

              {/* Field 4: Density */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center select-none">
                  <label className="text-[10px] text-[#9da9b8] uppercase font-black tracking-wider flex items-center gap-1.5">
                    <Activity size={12} className="text-[#00f5d4]" />
                    Occupancy Density (%)
                  </label>
                  <span className="text-[#00f5d4] font-bold font-mono">{newCityDensity.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="100"
                  step="0.5"
                  className="w-full accent-[#00f5d4] cursor-pointer bg-[#14181f] h-2.5 rounded-lg border border-[#292f38]"
                  value={newCityDensity}
                  onChange={(e) => setNewCityDensity(parseFloat(e.target.value))}
                />
              </div>

              {/* Field 5: Proximity */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-[#9da9b8] uppercase font-black tracking-wider flex items-center gap-1.5 select-none">
                  <Sliders size={12} className="text-[#307de8]" />
                  Competitor Proximity
                </label>
                <input
                  type="text"
                  required
                  className="bg-[#14181f] border border-[#292f38] p-2.5 rounded-lg text-white focus:outline-none focus:border-[#307de8] text-xs font-bold"
                  placeholder="e.g. 0.8km"
                  value={newCityProximity}
                  onChange={(e) => setNewCityProximity(e.target.value)}
                />
              </div>

              {/* Field 6: Yield */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-[#9da9b8] uppercase font-black tracking-wider flex items-center gap-1.5 select-none">
                  <TrendingUp size={12} className="text-[#00f5d4]" />
                  Yield Projection Rate
                </label>
                <input
                  type="text"
                  required
                  className="bg-[#14181f] border border-[#292f38] p-2.5 rounded-lg text-white focus:outline-none focus:border-[#307de8] text-xs font-bold text-[#00c284]"
                  placeholder="e.g. +15.4% Estimated"
                  value={newCityYield}
                  onChange={(e) => setNewCityYield(e.target.value)}
                />
              </div>

              {/* Field 7: Reachable */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-[#9da9b8] uppercase font-black tracking-wider flex items-center gap-1.5 select-none">
                  <Globe size={12} className="text-[#ffd23f]" />
                  Target Reachable Niche
                </label>
                <input
                  type="text"
                  required
                  className="bg-[#14181f] border border-[#292f38] p-2.5 rounded-lg text-white focus:outline-none focus:border-[#307de8] text-xs font-bold"
                  placeholder="e.g. 2.1M Reachable"
                  value={newCityDemographics}
                  onChange={(e) => setNewCityDemographics(e.target.value)}
                />
              </div>

              {/* Field 8: Barrier */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-[#9da9b8] uppercase font-black tracking-wider flex items-center gap-1.5 select-none">
                  <Cpu size={12} className="text-purple-400" />
                  Barrier To Entry Level
                </label>
                <input
                  type="text"
                  required
                  className="bg-[#14181f] border border-[#292f38] p-2.5 rounded-lg text-white focus:outline-none focus:border-[#307de8] text-xs font-bold"
                  placeholder="e.g. Zoning Board Review"
                  value={newCityBarrier}
                  onChange={(e) => setNewCityBarrier(e.target.value)}
                />
              </div>

              {/* Field 9: Market Window */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-[#9da9b8] uppercase font-black tracking-wider flex items-center gap-1.5 select-none">
                  <Sliders size={12} className="text-[#307de8]" />
                  Market Window Horizon
                </label>
                <input
                  type="text"
                  required
                  className="bg-[#14181f] border border-[#292f38] p-2.5 rounded-lg text-white focus:outline-none focus:border-[#307de8] text-xs font-bold"
                  placeholder="e.g. 12-18 Months"
                  value={newCityMarketWindow}
                  onChange={(e) => setNewCityMarketWindow(e.target.value)}
                />
              </div>

              {/* Field 10: Recommendation */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-[#9da9b8] uppercase font-black tracking-wider flex items-center gap-1.5 select-none">
                  <CheckCircle2 size={12} className="text-[#307de8]" />
                  System Recommendation
                </label>
                <input
                  type="text"
                  required
                  className="bg-[#14181f] border border-[#292f38] p-2.5 rounded-lg text-white focus:outline-none focus:border-[#307de8] text-xs font-bold"
                  placeholder="e.g. High Priority Acquisition"
                  value={newCityRecommendation}
                  onChange={(e) => setNewCityRecommendation(e.target.value)}
                />
              </div>

              {/* Field 11: Summary */}
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label className="text-[10px] text-[#9da9b8] uppercase font-black tracking-wider flex items-center gap-1.5 select-none">
                  <Info size={12} className="text-[#307de8]" />
                  Executive Summary Overview
                </label>
                <textarea
                  required
                  rows={2}
                  className="bg-[#14181f] border border-[#292f38] p-2.5 rounded-lg text-white focus:outline-none focus:border-[#307de8] text-xs font-medium leading-relaxed resize-none"
                  placeholder="Provide an overview of tactical density, municipal barriers, and strategic sequencing milestones..."
                  value={newCitySummary}
                  onChange={(e) => setNewCitySummary(e.target.value)}
                />
              </div>

              {/* Field 12: Blueprint Map Image selection */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-[10px] text-[#9da9b8] uppercase font-black tracking-wider flex items-center gap-1.5 select-none">
                  <Map size={12} className="text-[#307de8]" />
                  Select Core Map Blueprint Style
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <label className={`flex flex-col items-center gap-2 p-3 bg-[#14181f] border rounded-lg cursor-pointer transition-all ${
                    newCityBlueprint === "/assets/images/london_tactical_map_1779906715378.png"
                      ? "border-[#307de8] text-[#307de8]"
                      : "border-[#292f38] text-[#9da9b8] hover:border-gray-500"
                  }`}>
                    <input
                      type="radio"
                      name="blueprint"
                      className="hidden"
                      checked={newCityBlueprint === "/assets/images/london_tactical_map_1779906715378.png"}
                      onChange={() => setNewCityBlueprint("/assets/images/london_tactical_map_1779906715378.png")}
                    />
                    <div className="h-10 w-full bg-[#1c2026]/80 rounded border border-white/5 flex items-center justify-center font-mono text-[9px] font-black uppercase text-[#307de8]">Cobalt Matrix</div>
                    <span className="text-[9px] font-black uppercase tracking-wider">Sleek Cobalt</span>
                  </label>

                  <label className={`flex flex-col items-center gap-2 p-3 bg-[#14181f] border rounded-lg cursor-pointer transition-all ${
                    newCityBlueprint === "/assets/images/tokyo_tactical_map_1779906734609.png"
                      ? "border-[#307de8] text-[#307de8]"
                      : "border-[#292f38] text-[#9da9b8] hover:border-gray-500"
                  }`}>
                    <input
                      type="radio"
                      name="blueprint"
                      className="hidden"
                      checked={newCityBlueprint === "/assets/images/tokyo_tactical_map_1779906734609.png"}
                      onChange={() => setNewCityBlueprint("/assets/images/tokyo_tactical_map_1779906734609.png")}
                    />
                    <div className="h-10 w-full bg-[#1c2026]/80 rounded border border-white/5 flex items-center justify-center font-mono text-[9px] font-black uppercase text-pink-400">Shibuya Neon</div>
                    <span className="text-[9px] font-black uppercase tracking-wider">Cyber Shibuya</span>
                  </label>

                  <label className={`flex flex-col items-center gap-2 p-3 bg-[#14181f] border rounded-lg cursor-pointer transition-all ${
                    newCityBlueprint === "/assets/images/paris_tactical_map_1779906749589.png"
                      ? "border-[#307de8] text-[#307de8]"
                      : "border-[#292f38] text-[#9da9b8] hover:border-gray-500"
                  }`}>
                    <input
                      type="radio"
                      name="blueprint"
                      className="hidden"
                      checked={newCityBlueprint === "/assets/images/paris_tactical_map_1779906749589.png"}
                      onChange={() => setNewCityBlueprint("/assets/images/paris_tactical_map_1779906749589.png")}
                    />
                    <div className="h-10 w-full bg-[#1c2026]/80 rounded border border-white/5 flex items-center justify-center font-mono text-[9px] font-black uppercase text-cyan-400">Radial Sector</div>
                    <span className="text-[9px] font-black uppercase tracking-wider">Radial Paris</span>
                  </label>
                </div>
              </div>

            </div>

            <div className="flex gap-2.5 justify-end border-t border-[#292f38] pt-4 text-[10px] select-none">
              <button
                type="button"
                onClick={() => setAddCityModalOpen(false)}
                className="px-4.5 py-2.5 bg-[#292f38] hover:bg-[#3c4553] text-[#9da9b8] hover:text-white font-bold rounded-lg uppercase tracking-wider transition-colors"
              >
                Cancel Selection
              </button>
              <button
                type="submit"
                className="px-5 py-3 bg-[#307de8] hover:bg-white hover:text-black text-white font-black rounded-lg uppercase tracking-wider transition-all duration-300 shadow-md"
              >
                Assemble Territory Intel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
