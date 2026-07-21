export interface SubRegionIntel {
  id: string;
  name: string;
  xRel: number; // percentage width on map (0 to 100)
  yRel: number; // percentage height on map (0 to 100)
  saturationMonths: number; // "Saturation Horizon Timing" in number of months
  opportunityRating: number; // Opportunity scale (0 to 100)
  competitorCount: number;
  demographicsInfo: string;
  growthTrend?: "surging" | "high" | "stable" | "cooling" | "critical";
  growthRate?: number; // annual growth rate as percentage (e.g. 14.5 for +14.5%)
}

export interface LocationIntel {
  city: string;
  coordinates: string;
  latLng: { lat: number; lng: number };
  density: number;
  proximity: string;
  yieldProjection: string;
  demographics: string;
  barrierToEntry: string;
  mapImage: string;
  snapshotText: string;
  marketWindow: string;
  recommendation: string;
  summaryText: string;
  subRegions: SubRegionIntel[];
  continent: "North America" | "Europe" | "Asia-Pacific";
}

export interface IntelligenceModule {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  detailedTitle: string;
  highlightText: string;
  metrics: { label: string; value: string }[];
  breakdown: string[];
}

export interface HospitalityGroup {
  id: string;
  name: string;
  imageUrl: string;
  discipline: string;
  menuRestraint: string;
  expansionSequencing: string;
  costControls: string;
  avoided: string;
}

export interface RestaurantConcept {
  name: string;
  type: string;
  cuisine: string;
  targetMarket: string;
  location: string;
  size: string;
  budget: string;
  timeline: string;
}

export interface TimelineGate {
  id: string;
  title: string;
  gateType: string;
  progress: number; // 0 to 100
  monthLabel: string;
  detailedStatus: string;
  isCompleted: boolean;
  isCritical?: boolean;
  criticalLabel?: string;
  startMonth?: number;     // start position (e.g., 1.0 to 6.0)
  durationMonths?: number; // width in months (e.g., 0.5 to 3.0)
}

export interface WorkstreamItem {
  id: string;
  title: string;
  subtitle: string;
  highlight?: string;
  targetDate?: string;
  progress: number;
  imageUrl: string;
  actionText: string;
  isLocked: boolean;
  checklist: string[];
}

export interface ExportLogEntry {
  id: string;
  timestamp: string;
  format: "JSON" | "CSV";
  fileName: string;
  stats: {
    totalAcquisitions: number;
    lockedCities: string[];
    conceptName: string;
    currentTheme: "dark" | "light";
  };
  analysis?: string;
}

