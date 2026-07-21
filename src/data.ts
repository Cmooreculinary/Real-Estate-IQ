import { LocationIntel, IntelligenceModule, HospitalityGroup, RestaurantConcept, TimelineGate, WorkstreamItem } from "./types";

export const DEFAULT_LOCATIONS: LocationIntel[] = [
  {
    city: "Austin, TX (SFC Downtown)",
    coordinates: "30.2672° N, 97.7431° W",
    latLng: { lat: 30.2672, lng: -97.7431 },
    density: 42.8,
    proximity: "1.4km",
    yieldProjection: "+14.2% Estimated",
    demographics: "1.2M Reachable",
    barrierToEntry: "High Regulatory",
    snapshotText: "Population Density: High | Median Income: $95,000 | Dining Density: Moderate",
    marketWindow: "18-24 Months",
    recommendation: "Early Deployment",
    summaryText: "The selected Austin region shows a unique pre-threshold opportunity. National competitors are currently 24 months from activation. Recommend locking site commitments to secure prime real estate before market saturation.",
    mapImage: "/assets/images/austin_map_1779908582834.png",
    continent: "North America",
    subRegions: [
      {
        id: "aus-1",
        name: "Downtown Core (Rainey St Node)",
        xRel: 35,
        yRel: 42,
        saturationMonths: 18,
        opportunityRating: 85,
        competitorCount: 12,
        demographicsInfo: "Tech-driven young professionals"
      },
      {
        id: "aus-2",
        name: "East Austin Creative Corridor",
        xRel: 68,
        yRel: 38,
        saturationMonths: 12,
        opportunityRating: 92,
        competitorCount: 8,
        demographicsInfo: "Artsy / High spending millennials"
      },
      {
        id: "aus-3",
        name: "South Congress Retail Hub",
        xRel: 46,
        yRel: 72,
        saturationMonths: 24,
        opportunityRating: 78,
        competitorCount: 15,
        demographicsInfo: "High-volume tourists & local shoppers"
      },
      {
        id: "aus-4",
        name: "West Lake Hills Suburban Crest",
        xRel: 22,
        yRel: 58,
        saturationMonths: 8,
        opportunityRating: 60,
        competitorCount: 4,
        demographicsInfo: "Hyper-affluent multi-generational families"
      },
      {
        id: "aus-5",
        name: "Domain Northside Sector",
        xRel: 78,
        yRel: 18,
        saturationMonths: 15,
        opportunityRating: 88,
        competitorCount: 19,
        demographicsInfo: "Secondary downtown corporate center"
      }
    ]
  },
  {
    city: "New York, NY (Manhattan Core)",
    coordinates: "40.7128° N, 74.0060° W",
    latLng: { lat: 40.7128, lng: -74.0060 },
    density: 88.5,
    proximity: "0.4km",
    yieldProjection: "+19.8% Estimated",
    demographics: "8.4M Reachable",
    barrierToEntry: "Extremely Dynamic",
    snapshotText: "Population Density: Extreme | Median Income: $120,000 | Dining Density: Saturated",
    marketWindow: "6-12 Months",
    recommendation: "High Priority Acquisition",
    summaryText: "High traffic Manhattan core zone with rapid food turnover potential. Primary barrier is hyper-competitive commercial lease bids and meticulous town code reviews. Premium cocktail lounges show all-time high yields.",
    mapImage: "/assets/images/new_york_map_1779908606791.png",
    continent: "North America",
    subRegions: [
      {
        id: "ny-1",
        name: "Manhattan Flatiron Node",
        xRel: 32,
        yRel: 38,
        saturationMonths: 6,
        opportunityRating: 96,
        competitorCount: 28,
        demographicsInfo: "Hyper-dense corporate breakfast & evening crowd"
      },
      {
        id: "ny-2",
        name: "Williamsburg Waterfront",
        xRel: 76,
        yRel: 52,
        saturationMonths: 15,
        opportunityRating: 89,
        competitorCount: 18,
        demographicsInfo: "Trendsetting affluent weekend destination"
      },
      {
        id: "ny-3",
        name: "Soho Retail High-Street",
        xRel: 44,
        yRel: 64,
        saturationMonths: 9,
        opportunityRating: 91,
        competitorCount: 24,
        demographicsInfo: "Premium retail foot-traffic, global spend"
      },
      {
        id: "ny-4",
        name: "West Village Historic District",
        xRel: 24,
        yRel: 48,
        saturationMonths: 11,
        opportunityRating: 85,
        competitorCount: 12,
        demographicsInfo: "Boutique / High brand prestige seekers"
      },
      {
        id: "ny-5",
        name: "Financial District Core",
        xRel: 38,
        yRel: 82,
        saturationMonths: 18,
        opportunityRating: 80,
        competitorCount: 22,
        demographicsInfo: "Corporate lunch peaks, high capacity"
      }
    ]
  },
  {
    city: "Hoboken, NJ (Waterfront District)",
    coordinates: "40.7452° N, 74.0300° W",
    latLng: { lat: 40.7452, lng: -74.0300 },
    density: 64.2,
    proximity: "1.1km",
    yieldProjection: "+16.5% Estimated",
    demographics: "450K Reachable",
    barrierToEntry: "Moderate / Residential Focus",
    snapshotText: "Population Density: Very High | Median Income: $140,000 | Dining Density: Moderate",
    marketWindow: "12-18 Months",
    recommendation: "Sustained Growth Capture",
    summaryText: "Wealthy residential commuter core with sparse boutique dining formats. Ideal for luxury casual seating formats targeting corporate telecommuters. Local code focuses heavily on water runoffs and exterior visual consistency.",
    mapImage: "/assets/images/hoboken_map_1779908623701.png",
    continent: "North America",
    subRegions: [
      {
        id: "hob-1",
        name: "Waterfront PATH District",
        xRel: 46,
        yRel: 32,
        saturationMonths: 12,
        opportunityRating: 87,
        competitorCount: 14,
        demographicsInfo: "NYC Commuters, young single households"
      },
      {
        id: "hob-2",
        name: "Washington Street Retail Row",
        xRel: 32,
        yRel: 62,
        saturationMonths: 9,
        opportunityRating: 90,
        competitorCount: 20,
        demographicsInfo: "High-street retail, heavy dinner traffic"
      },
      {
        id: "hob-3",
        name: "Uptown Parks Residential Zone",
        xRel: 58,
        yRel: 22,
        saturationMonths: 14,
        opportunityRating: 76,
        competitorCount: 7,
        demographicsInfo: "Wealthy families, gourmet casual preferences"
      },
      {
        id: "hob-4",
        name: "Southwest Redevelopment Sector",
        xRel: 24,
        yRel: 72,
        saturationMonths: 20,
        opportunityRating: 85,
        competitorCount: 5,
        demographicsInfo: "Emerging node, high growth real estate"
      },
      {
        id: "hob-5",
        name: "Monroe Center Artisanal Block",
        xRel: 72,
        yRel: 68,
        saturationMonths: 18,
        opportunityRating: 82,
        competitorCount: 9,
        demographicsInfo: "Creative studios, weekend boutique boutique"
      }
    ]
  },
  {
    city: "London, UK (SOHO Node)",
    coordinates: "51.5130° N, 0.1362° W",
    latLng: { lat: 51.5130, lng: -0.1362 },
    density: 74.8,
    proximity: "0.6km",
    yieldProjection: "+18.4% Estimated",
    demographics: "3.2M Reachable",
    barrierToEntry: "Extremely Restricted Conservation Lanes",
    snapshotText: "Population Density: High | Median Income: £85,000 | Dining Density: High",
    marketWindow: "12-18 Months",
    recommendation: "Early Entry Advised",
    summaryText: "Central London SOHO zone. High-density commercial and boutique retail foot traffic. The key friction points are hyper-strict heritage architecture preservation rules and licensing approvals for evening cocktail service.",
    mapImage: "/assets/images/london_map_1779908638434.png",
    continent: "Europe",
    subRegions: [
      {
        id: "lon-1",
        name: "Wardour Street Restaurant Strip",
        xRel: 38,
        yRel: 46,
        saturationMonths: 8,
        opportunityRating: 94,
        competitorCount: 22,
        demographicsInfo: "West End theatergoers & media agency creatives"
      },
      {
        id: "lon-2",
        name: "Carnaby Quarter Core",
        xRel: 22,
        yRel: 34,
        saturationMonths: 14,
        opportunityRating: 88,
        competitorCount: 16,
        demographicsInfo: "High-end fashion retail tourists & youth shoppers"
      },
      {
        id: "lon-3",
        name: "Golden Square Corporate Sector",
        xRel: 55,
        yRel: 30,
        saturationMonths: 20,
        opportunityRating: 72,
        competitorCount: 11,
        demographicsInfo: "Hedge fund managers, boutique design executives"
      },
      {
        id: "lon-4",
        name: "Fitzrovia Creative Frontier",
        xRel: 72,
        yRel: 18,
        saturationMonths: 11,
        opportunityRating: 85,
        competitorCount: 9,
        demographicsInfo: "Tech hub employees, students, young professionals"
      },
      {
        id: "lon-5",
        name: "Covent Garden Market Arcades",
        xRel: 65,
        yRel: 74,
        saturationMonths: 4,
        opportunityRating: 97,
        competitorCount: 31,
        demographicsInfo: "Peak tourist density with heavy all-day dining demand"
      }
    ]
  },
  {
    city: "Paris, France (Le Marais Hub)",
    coordinates: "48.8580° N, 2.3620° E",
    latLng: { lat: 48.8580, lng: 2.3620 },
    density: 81.2,
    proximity: "0.2km",
    yieldProjection: "+21.2% Estimated",
    demographics: "2.1M Reachable",
    barrierToEntry: "Severe Historic Zoning & Sidewalk Permit Caps",
    snapshotText: "Population Density: Extreme | Median Income: €72,000 | Dining Density: Saturated",
    marketWindow: "6-12 Months",
    recommendation: "High Urgency Pursuit",
    summaryText: "Le Marais historic corridor. Peak global tourism combined with a highly affluent resident base. Demands concepts that respect Parisian cafe traditions but introduce elevated experiential elements.",
    mapImage: "/assets/images/paris_map_1779908654925.png",
    continent: "Europe",
    subRegions: [
      {
        id: "par-1",
        name: "Place des Vosges Luxury Arcade",
        xRel: 28,
        yRel: 35,
        saturationMonths: 16,
        opportunityRating: 90,
        competitorCount: 10,
        demographicsInfo: "Hyper-wealthy international collectors & elite art patrons"
      },
      {
        id: "par-2",
        name: "Rue des Francs-Bourgeois Retail Belt",
        xRel: 58,
        yRel: 42,
        saturationMonths: 5,
        opportunityRating: 95,
        competitorCount: 20,
        demographicsInfo: "High-street fashion shoppers, heavy weekend crowds"
      },
      {
        id: "par-3",
        name: "Old Marais Artisanal Block",
        xRel: 45,
        yRel: 68,
        saturationMonths: 9,
        opportunityRating: 89,
        competitorCount: 14,
        demographicsInfo: "Boutique lovers, design pilgrims, premium culinary spenders"
      }
    ]
  },
  {
    city: "Tokyo, Japan (Shibuya Sector)",
    coordinates: "35.6580° N, 139.7016° E",
    latLng: { lat: 35.6580, lng: 139.7016 },
    density: 94.6,
    proximity: "0.1km",
    yieldProjection: "+24.5% Estimated",
    demographics: "14.2M Reachable",
    barrierToEntry: "High Ground Rent & Multi-level Vertical Seeding",
    snapshotText: "Population Density: Critical Peak | Median Income: ¥9,500,000 | Dining Density: Saturated",
    marketWindow: "3-6 Months",
    recommendation: "Pre-emptive Lease Lock",
    summaryText: "Shibuya core crossing. Unparalleled pedestrian density. Prime locations require vertical deployment (Levels 2-6) since first-floor retail is highly scarce. Highlight focus is late-night dining and sensory micro-bars.",
    mapImage: "/assets/images/tokyo_map_1779908674933.png",
    continent: "Asia-Pacific",
    subRegions: [
      {
        id: "tok-1",
        name: "Shibuya Crossing Center",
        xRel: 42,
        yRel: 38,
        saturationMonths: 3,
        opportunityRating: 99,
        competitorCount: 45,
        demographicsInfo: "Global tourist focal point, extreme young consumer density"
      },
      {
        id: "tok-2",
        name: "Dogenzaka Entertainment Alley",
        xRel: 24,
        yRel: 64,
        saturationMonths: 7,
        opportunityRating: 92,
        competitorCount: 38,
        demographicsInfo: "Late-night dining, nightlife, izakaya seekers"
      },
      {
        id: "tok-3",
        name: "Harajuku Creative Transit Node",
        xRel: 68,
        yRel: 18,
        saturationMonths: 14,
        opportunityRating: 86,
        competitorCount: 22,
        demographicsInfo: "Trend-driven youth, experiential food concept early adopters"
      }
    ]
  },
  {
    city: "Singapore (Marina Bay Node)",
    coordinates: "1.2878° N, 103.8666° E",
    latLng: { lat: 1.2878, lng: 103.8666 },
    density: 89.1,
    proximity: "0.3km",
    yieldProjection: "+22.8% Estimated",
    demographics: "5.6M Reachable",
    barrierToEntry: "Hyper-Controlled Corporate Multi-Units",
    snapshotText: "Population Density: Extreme | Median Income: S$130,000 | Dining Density: High",
    marketWindow: "6-12 Months",
    recommendation: "Signature Mega-Concept Commit",
    summaryText: "Marina Bay financial and upscale hotel center. High corporate spending accounts. Perfect for luxury cocktail concepts and theatrical waterfront terraces.",
    mapImage: "/assets/images/singapore_map_1779908693057.png",
    continent: "Asia-Pacific",
    subRegions: [
      {
        id: "sg-1",
        name: "Shenton Way Financial Corridor",
        xRel: 34,
        yRel: 30,
        saturationMonths: 10,
        opportunityRating: 92,
        competitorCount: 18,
        demographicsInfo: "Fortune 500 corporate executives and international clients"
      },
      {
        id: "sg-2",
        name: "Bayfront Event Gardens",
        xRel: 72,
        yRel: 58,
        saturationMonths: 18,
        opportunityRating: 85,
        competitorCount: 12,
        demographicsInfo: "Convention tourists, affluent leisure weekenders"
      }
    ]
  },
  {
    city: "Berlin, Germany (Mitte Center)",
    coordinates: "52.5200° N, 13.4050° E",
    latLng: { lat: 52.5200, lng: 13.4050 },
    density: 58.3,
    proximity: "1.2km",
    yieldProjection: "+15.6% Estimated",
    demographics: "3.7M Reachable",
    barrierToEntry: "High Rent Controls",
    snapshotText: "Population Density: High | Median Income: €50,000 | Dining Density: Moderate",
    marketWindow: "12-18 Months",
    recommendation: "Early Brand Seeding",
    summaryText: "Mitte center has high hipster density and growing corporate demand. Focus on vegan-forward lunch menus and craft beer pairings.",
    mapImage: "/assets/images/hoboken_map_1779908623701.png",
    continent: "Europe",
    subRegions: [
      { id: "ber-1", name: "Alexanderplatz Transit Hub", xRel: 45, yRel: 50, saturationMonths: 14, opportunityRating: 84, competitorCount: 22, demographicsInfo: "Daily commuters and sightseers" },
      { id: "ber-2", name: "Hackescher Markt Creative Node", xRel: 60, yRel: 40, saturationMonths: 10, opportunityRating: 88, competitorCount: 15, demographicsInfo: "Design boutiques and agencies" }
    ]
  },
  {
    city: "San Francisco, CA (SOMA Hub)",
    coordinates: "37.7749° N, 122.4194° W",
    latLng: { lat: 37.7749, lng: -122.4194 },
    density: 72.4,
    proximity: "0.8km",
    yieldProjection: "+18.2% Estimated",
    demographics: "880K Reachable",
    barrierToEntry: "High Wage Mandates & Permits",
    snapshotText: "Population Density: Very High | Median Income: $145,000 | Dining Density: High",
    marketWindow: "12-24 Months",
    recommendation: "Tech Hub Placement",
    summaryText: "SOMA is a major hub for technology, offering excellent lunch trade and early-evening social dining potential.",
    mapImage: "/assets/images/austin_map_1779908582834.png",
    continent: "North America",
    subRegions: [
      { id: "sf-1", name: "Salesforce Park Node", xRel: 30, yRel: 45, saturationMonths: 12, opportunityRating: 89, competitorCount: 18, demographicsInfo: "Tech employees and business travelers" },
      { id: "sf-2", name: "Mission District Corridor", xRel: 70, yRel: 35, saturationMonths: 8, opportunityRating: 94, competitorCount: 25, demographicsInfo: "Young creatives and foodies" }
    ]
  },
  {
    city: "Sydney, Australia (CBD Circular Quay)",
    coordinates: "33.8688° S, 151.2093° E",
    latLng: { lat: -33.8688, lng: 151.2093 },
    density: 61.5,
    proximity: "0.5km",
    yieldProjection: "+16.9% Estimated",
    demographics: "5.3M Reachable",
    barrierToEntry: "Strict Liquor Licensing Limits",
    snapshotText: "Population Density: High | Median Income: A$98,000 | Dining Density: Saturated",
    marketWindow: "6-12 Months",
    recommendation: "Premium Harborfront Build",
    summaryText: "Unmatched waterfront traffic and tourist premium. Waterfront views command high margins for premium dining.",
    mapImage: "/assets/images/singapore_map_1779908693057.png",
    continent: "Asia-Pacific",
    subRegions: [
      { id: "syd-1", name: "Circular Quay Wharf", xRel: 40, yRel: 25, saturationMonths: 6, opportunityRating: 95, competitorCount: 30, demographicsInfo: "High-net-worth tourists and executive diners" },
      { id: "syd-2", name: "Surry Hills Food Precinct", xRel: 60, yRel: 70, saturationMonths: 15, opportunityRating: 91, competitorCount: 28, demographicsInfo: "Local trendsetters and craft beverage fans" }
    ]
  },
  {
    city: "Hong Kong (Central District)",
    coordinates: "22.3193° N, 114.1694° E",
    latLng: { lat: 22.3193, lng: 114.1694 },
    density: 95.1,
    proximity: "0.2km",
    yieldProjection: "+25.4% Estimated",
    demographics: "7.4M Reachable",
    barrierToEntry: "Extreme Commercial Land Rents",
    snapshotText: "Population Density: Critical | Median Income: HK$720,000 | Dining Density: Saturated",
    marketWindow: "3-6 Months",
    recommendation: "High-Prestige Vertical Venture",
    summaryText: "Central Hong Kong demands a vertical deployment. Ideal for sky-lounge cocktail bars and premium private dining clubs.",
    mapImage: "/assets/images/tokyo_map_1779908674933.png",
    continent: "Asia-Pacific",
    subRegions: [
      { id: "hk-1", name: "Lan Kwai Fong Hub", xRel: 45, yRel: 55, saturationMonths: 4, opportunityRating: 98, competitorCount: 40, demographicsInfo: "Expatriates, business leaders, and nightlife seekers" },
      { id: "hk-2", name: "SoHo Mid-Levels", xRel: 55, yRel: 45, saturationMonths: 9, opportunityRating: 90, competitorCount: 32, demographicsInfo: "Affluent residential commuters" }
    ]
  },
  {
    city: "Toronto, Canada (King West Node)",
    coordinates: "43.6532° N, 79.3832° W",
    latLng: { lat: 43.6532, lng: -79.3832 },
    density: 68.9,
    proximity: "1.0km",
    yieldProjection: "+14.8% Estimated",
    demographics: "3.0M Reachable",
    barrierToEntry: "Strict Provincial Liquor Quotas",
    snapshotText: "Population Density: High | Median Income: C$92,000 | Dining Density: Saturated",
    marketWindow: "12-18 Months",
    recommendation: "Early Winterization Design",
    summaryText: "King West is Toronto's primary entertainment and dining district, requiring heavy seasonal indoor space transition features.",
    mapImage: "/assets/images/new_york_map_1779908606791.png",
    continent: "North America",
    subRegions: [
      { id: "tor-1", name: "King West Fashion District", xRel: 35, yRel: 50, saturationMonths: 10, opportunityRating: 92, competitorCount: 22, demographicsInfo: "Affluent millennials and fashion crowds" },
      { id: "tor-2", name: "Yorkville Luxury Pocket", xRel: 65, yRel: 30, saturationMonths: 14, opportunityRating: 86, competitorCount: 15, demographicsInfo: "High-end shoppers and wealthy residents" }
    ]
  },
  {
    city: "Chicago, IL (Loop Corporate Core)",
    coordinates: "41.8781° N, 87.6298° W",
    latLng: { lat: 41.8781, lng: -87.6298 },
    density: 70.2,
    proximity: "0.9km",
    yieldProjection: "+15.9% Estimated",
    demographics: "2.7M Reachable",
    barrierToEntry: "Historic Building Renovations",
    snapshotText: "Population Density: High | Median Income: $90,000 | Dining Density: Saturated",
    marketWindow: "12-18 Months",
    recommendation: "Fulton Market Extension",
    summaryText: "Fulton Market is the absolute peak dining corridor in Chicago right now. Highly recommended for immersive dinner theater or steakhouse concepts.",
    mapImage: "/assets/images/new_york_map_1779908606791.png",
    continent: "North America",
    subRegions: [
      { id: "chi-1", name: "Fulton Market West Loop", xRel: 30, yRel: 40, saturationMonths: 12, opportunityRating: 96, competitorCount: 24, demographicsInfo: "Tech employees, foodies, and corporate spenders" },
      { id: "chi-2", name: "Michigan Ave Gold Coast", xRel: 70, yRel: 60, saturationMonths: 18, opportunityRating: 82, competitorCount: 30, demographicsInfo: "Affluent tourists and boutique shoppers" }
    ]
  },
  {
    city: "Rome, Italy (Trastevere District)",
    coordinates: "41.9028° N, 12.4964° E",
    latLng: { lat: 41.9028, lng: 12.4964 },
    density: 66.8,
    proximity: "0.4km",
    yieldProjection: "+17.5% Estimated",
    demographics: "2.8M Reachable",
    barrierToEntry: "Strict Heritage Regulations & Sidewalk Space caps",
    snapshotText: "Population Density: Very High | Median Income: €42,000 | Dining Density: Extreme",
    marketWindow: "6-12 Months",
    recommendation: "Artisanal Tavern Focus",
    summaryText: "Trastevere is Rome's primary culinary nightlife district. Needs small-footprint, atmospheric wine and cocktail cellars.",
    mapImage: "/assets/images/paris_map_1779908654925.png",
    continent: "Europe",
    subRegions: [
      { id: "rom-1", name: "Piazza Santa Maria", xRel: 38, yRel: 48, saturationMonths: 5, opportunityRating: 93, competitorCount: 35, demographicsInfo: "Tourists and local youth" },
      { id: "rom-2", name: "Testaccio Food Hub", xRel: 62, yRel: 72, saturationMonths: 11, opportunityRating: 87, competitorCount: 20, demographicsInfo: "Authentic Roman food purists" }
    ]
  },
  {
    city: "Los Angeles, CA (Arts District)",
    coordinates: "34.0522° N, 118.2437° W",
    latLng: { lat: 34.0522, lng: -118.2437 },
    density: 55.4,
    proximity: "1.5km",
    yieldProjection: "+16.2% Estimated",
    demographics: "3.9M Reachable",
    barrierToEntry: "Seismic & Heavy Parking Regulations",
    snapshotText: "Population Density: Moderate-High | Median Income: $88,000 | Dining Density: Moderate",
    marketWindow: "12-24 Months",
    recommendation: "Outdoor Multi-Patio Concept",
    summaryText: "Los Angeles requires indoor-outdoor fluid layouts. Arts District offers warehouse conversions with beautiful open spaces.",
    mapImage: "/assets/images/austin_map_1779908582834.png",
    continent: "North America",
    subRegions: [
      { id: "la-1", name: "Arts District Warehouse Node", xRel: 42, yRel: 52, saturationMonths: 14, opportunityRating: 91, competitorCount: 16, demographicsInfo: "Artistic directors, film creatives, and tech workers" },
      { id: "la-2", name: "Abbot Kinney Venice Sector", xRel: 78, yRel: 28, saturationMonths: 10, opportunityRating: 89, competitorCount: 19, demographicsInfo: "High-income beachgoers and designers" }
    ]
  },
  {
    city: "Boston, MA (Back Bay Node)",
    coordinates: "42.3601° N, 71.0589° W",
    latLng: { lat: 42.3601, lng: -71.0589 },
    density: 69.4,
    proximity: "0.7km",
    yieldProjection: "+14.5% Estimated",
    demographics: "675K Reachable",
    barrierToEntry: "Historic Commission Overhaul Codes",
    snapshotText: "Population Density: High | Median Income: $105,000 | Dining Density: High",
    marketWindow: "12-18 Months",
    recommendation: "Academia-Friendly Luxury Lounge",
    summaryText: "Back Bay provides highly affluent student and finance crowds. Demands robust winter seating comfort and upscale bistro structures.",
    mapImage: "/assets/images/new_york_map_1779908606791.png",
    continent: "North America",
    subRegions: [
      { id: "bos-1", name: "Newbury Street High-Street", xRel: 30, yRel: 40, saturationMonths: 9, opportunityRating: 90, competitorCount: 22, demographicsInfo: "Wealthy shoppers, university students, and tourists" },
      { id: "bos-2", name: "Seaport District Innovation Hub", xRel: 70, yRel: 60, saturationMonths: 15, opportunityRating: 94, competitorCount: 18, demographicsInfo: "Tech innovators and venture capital teams" }
    ]
  },
  {
    city: "Seattle, WA (Capitol Hill Sector)",
    coordinates: "47.6062° N, 122.3321° W",
    latLng: { lat: 47.6062, lng: -122.3321 },
    density: 62.1,
    proximity: "1.1km",
    yieldProjection: "+13.9% Estimated",
    demographics: "740K Reachable",
    barrierToEntry: "Strict Green Building Certifications",
    snapshotText: "Population Density: High | Median Income: $110,000 | Dining Density: Moderate-High",
    marketWindow: "12-18 Months",
    recommendation: "Cozy All-Weather Gastropub",
    summaryText: "Capitol Hill Seattle features highly loyal, local neighborhood foot-traffic. Great for craft coffee, comfort dining, and ambient craft distilleries.",
    mapImage: "/assets/images/austin_map_1779908582834.png",
    continent: "North America",
    subRegions: [
      { id: "sea-1", name: "Broadway Tech Hub Core", xRel: 45, yRel: 35, saturationMonths: 12, opportunityRating: 88, competitorCount: 17, demographicsInfo: "Software engineers and creative musicians" },
      { id: "sea-2", name: "Pike Place Water-View Tier", xRel: 55, yRel: 65, saturationMonths: 6, opportunityRating: 91, competitorCount: 26, demographicsInfo: "Heavy daytime and holiday tourist surges" }
    ]
  },
  {
    city: "Miami, FL (Brickell District)",
    coordinates: "25.7617° N, 80.1918° W",
    latLng: { lat: 25.7617, lng: -80.1918 },
    density: 66.2,
    proximity: "0.6km",
    yieldProjection: "+20.5% Estimated",
    demographics: "470K Reachable",
    barrierToEntry: "Heavy Hurricane Building Compliance",
    snapshotText: "Population Density: Very High | Median Income: $95,000 | Dining Density: Saturated",
    marketWindow: "6-12 Months",
    recommendation: "Rooftop Beach Club Venue",
    summaryText: "Brickell commands spectacular financial class diners. High late-night beverage ratios. Highly recommended for upscale pool club and lounge hybrid models.",
    mapImage: "/assets/images/austin_map_1779908582834.png",
    continent: "North America",
    subRegions: [
      { id: "mia-1", name: "Brickell Financial High-Rises", xRel: 35, yRel: 45, saturationMonths: 8, opportunityRating: 95, competitorCount: 25, demographicsInfo: "LATAM wealth management clients and local brokers" },
      { id: "mia-2", name: "Wynwood Arts Yard", xRel: 65, yRel: 55, saturationMonths: 14, opportunityRating: 89, competitorCount: 20, demographicsInfo: "Art collectors and trendsetters" }
    ]
  },
  {
    city: "Barcelona, Spain (El Born Node)",
    coordinates: "41.3851° N, 2.1734° E",
    latLng: { lat: 41.3851, lng: 2.1734 },
    density: 78.4,
    proximity: "0.3km",
    yieldProjection: "+18.9% Estimated",
    demographics: "1.6M Reachable",
    barrierToEntry: "Highly Limited Tourism Licenses",
    snapshotText: "Population Density: Extreme | Median Income: €36,000 | Dining Density: Saturated",
    marketWindow: "6-12 Months",
    recommendation: "Tapas Fusion Cellar",
    summaryText: "El Born offers fantastic historical brick structures. Excellent for pairing authentic local ingredients with international cocktail culture.",
    mapImage: "/assets/images/paris_map_1779908654925.png",
    continent: "Europe",
    subRegions: [
      { id: "bcn-1", name: "Born Historical Alleys", xRel: 40, yRel: 50, saturationMonths: 9, opportunityRating: 92, competitorCount: 22, demographicsInfo: "International design tourists and hip locals" },
      { id: "bcn-2", name: "Eixample Modernist Avenues", xRel: 60, yRel: 30, saturationMonths: 12, opportunityRating: 88, competitorCount: 18, demographicsInfo: "High-income locals and shopping crowds" }
    ]
  },
  {
    city: "Munich, Germany (Altstadt Hub)",
    coordinates: "48.1351° N, 11.5820° E",
    latLng: { lat: 48.1351, lng: 11.5820 },
    density: 64.9,
    proximity: "0.9km",
    yieldProjection: "+15.1% Estimated",
    demographics: "1.5M Reachable",
    barrierToEntry: "Strict Noise Curfew Regulations",
    snapshotText: "Population Density: High | Median Income: €64,000 | Dining Density: Moderate",
    marketWindow: "12-18 Months",
    recommendation: "Elevated Bavarian Gastronomy",
    summaryText: "Altstadt Munich caters to heavy corporate and upscale luxury shopping markets. Best suited for high-end modern steakhouse or updated alpine concepts.",
    mapImage: "/assets/images/paris_map_1779908654925.png",
    continent: "Europe",
    subRegions: [
      { id: "mun-1", name: "Marienplatz Core Corridor", xRel: 45, yRel: 35, saturationMonths: 15, opportunityRating: 86, competitorCount: 16, demographicsInfo: "Tourists and central financial office staff" },
      { id: "mun-2", name: "Glockenbachviertel Nightlife Grid", xRel: 55, yRel: 65, saturationMonths: 10, opportunityRating: 91, competitorCount: 14, demographicsInfo: "High-income hipster single households" }
    ]
  },
  {
    city: "Melbourne, Australia (Fitzroy Sector)",
    coordinates: "37.8136° S, 144.9631° E",
    latLng: { lat: -37.8136, lng: 144.9631 },
    density: 63.8,
    proximity: "1.2km",
    yieldProjection: "+16.1% Estimated",
    demographics: "5.0M Reachable",
    barrierToEntry: "Severe Specialty Coffee Standards",
    snapshotText: "Population Density: High | Median Income: A$92,000 | Dining Density: High",
    marketWindow: "12-18 Months",
    recommendation: "High-Concept Brunch & Bar",
    summaryText: "Fitzroy represents the pinnacle of global café culture. Requires hyper-creative coffee programs paired with late-night natural wine offerings.",
    mapImage: "/assets/images/singapore_map_1779908693057.png",
    continent: "Asia-Pacific",
    subRegions: [
      { id: "mel-1", name: "Brunswick Street Hub", xRel: 30, yRel: 50, saturationMonths: 11, opportunityRating: 90, competitorCount: 25, demographicsInfo: "Artists, writers, students, and brunch fanatics" },
      { id: "mel-2", name: "CBD Laneway Pockets", xRel: 70, yRel: 50, saturationMonths: 8, opportunityRating: 93, competitorCount: 32, demographicsInfo: "Office employees seeking specialty lunch and cocktails" }
    ]
  },
  {
    city: "Seoul, South Korea (Gangnam Node)",
    coordinates: "37.5665° N, 126.9780° E",
    latLng: { lat: 37.5665, lng: 126.9780 },
    density: 92.4,
    proximity: "0.2km",
    yieldProjection: "+23.1% Estimated",
    demographics: "9.7M Reachable",
    barrierToEntry: "High Brand Premium Marketing Costs",
    snapshotText: "Population Density: Extreme | Median Income: ₩65,000,000 | Dining Density: Saturated",
    marketWindow: "3-6 Months",
    recommendation: "Futuristic Experiential Lounge",
    summaryText: "Gangnam demands visually stunning, highly shareable interior spaces and futuristic, tech-driven food delivery presentation.",
    mapImage: "/assets/images/tokyo_map_1779908674933.png",
    continent: "Asia-Pacific",
    subRegions: [
      { id: "seo-1", name: "Gangnam Station Retail Strip", xRel: 40, yRel: 60, saturationMonths: 6, opportunityRating: 97, competitorCount: 38, demographicsInfo: "Corporate employees, students, and fashion trend followers" },
      { id: "seo-2", name: "Itaewon Global Food District", xRel: 60, yRel: 40, saturationMonths: 12, opportunityRating: 88, competitorCount: 24, demographicsInfo: "Expatriates and international culinary explorers" }
    ]
  },
  {
    city: "Vancouver, Canada (Gastown District)",
    coordinates: "49.2827° N, 123.1207° W",
    latLng: { lat: 49.2827, lng: -123.1207 },
    density: 61.2,
    proximity: "1.4km",
    yieldProjection: "+14.1% Estimated",
    demographics: "675K Reachable",
    barrierToEntry: "Strict Heritage Facade Laws",
    snapshotText: "Population Density: High | Median Income: C$85,000 | Dining Density: Moderate-High",
    marketWindow: "12-18 Months",
    recommendation: "Organic Pacific Bistro",
    summaryText: "Gastown is ideal for sustainable, ocean-friendly, farm-to-table seafood menus targeting environmentally conscious urban professionals.",
    mapImage: "/assets/images/new_york_map_1779908606791.png",
    continent: "North America",
    subRegions: [
      { id: "van-1", name: "Gastown Historic Cobblestones", xRel: 35, yRel: 45, saturationMonths: 14, opportunityRating: 87, competitorCount: 16, demographicsInfo: "Tech office employees and global design tourists" },
      { id: "van-2", name: "Yaletown Waterfront Patios", xRel: 65, yRel: 55, saturationMonths: 9, opportunityRating: 91, competitorCount: 19, demographicsInfo: "Affluent residential apartment owners" }
    ]
  },
  {
    city: "Dublin, Ireland (Temple Bar Hub)",
    coordinates: "53.3498° N, 6.2603° W",
    latLng: { lat: 53.3498, lng: -6.2603 },
    density: 59.8,
    proximity: "0.8km",
    yieldProjection: "+15.2% Estimated",
    demographics: "1.2M Reachable",
    barrierToEntry: "Highly Limited Late-Night Permits",
    snapshotText: "Population Density: High | Median Income: €54,000 | Dining Density: High",
    marketWindow: "12-18 Months",
    recommendation: "Modern Irish Gastro-Forge",
    summaryText: "Temple Bar enjoys massive tourist numbers. Concepts should blend classic Irish storytelling with premium modern spirits.",
    mapImage: "/assets/images/hoboken_map_1779908623701.png",
    continent: "Europe",
    subRegions: [
      { id: "dub-1", name: "Temple Bar Pub Node", xRel: 42, yRel: 38, saturationMonths: 7, opportunityRating: 92, competitorCount: 28, demographicsInfo: "Global tourists and weekend leisure spenders" },
      { id: "dub-2", name: "Silicon Docks Corporate Tier", xRel: 58, yRel: 62, saturationMonths: 15, opportunityRating: 89, competitorCount: 12, demographicsInfo: "Multinational tech professionals and workers" }
    ]
  },
  {
    city: "Amsterdam, Netherlands (Jordaan Node)",
    coordinates: "52.3676° N, 4.9041° E",
    latLng: { lat: 52.3676, lng: 4.9041 },
    density: 76.5,
    proximity: "0.5km",
    yieldProjection: "+17.1% Estimated",
    demographics: "820K Reachable",
    barrierToEntry: "Strict Canal Loading Zone Controls",
    snapshotText: "Population Density: Very High | Median Income: €58,000 | Dining Density: Saturated",
    marketWindow: "6-12 Months",
    recommendation: "Boutique Canal-Side Bistro",
    summaryText: "Jordaan represents a beautifully historic residential sector. Focus on organic farm sourcing, intimate candlelight tables, and botanical cocktails.",
    mapImage: "/assets/images/paris_map_1779908654925.png",
    continent: "Europe",
    subRegions: [
      { id: "ams-1", name: "Nine Streets Shopping Grid", xRel: 38, yRel: 45, saturationMonths: 10, opportunityRating: 91, competitorCount: 20, demographicsInfo: "Boutique shoppers and international tourists" },
      { id: "ams-2", name: "De Pijp Lively Courtyards", xRel: 62, yRel: 55, saturationMonths: 14, opportunityRating: 86, competitorCount: 22, demographicsInfo: "Students, expats, and culinary trendsetters" }
    ]
  },
  {
    city: "Bangkok, Thailand (Sukhumvit Sector)",
    coordinates: "13.7563° N, 100.5018° E",
    latLng: { lat: 13.7563, lng: 100.5018 },
    density: 88.2,
    proximity: "0.4km",
    yieldProjection: "+21.9% Estimated",
    demographics: "10.5M Reachable",
    barrierToEntry: "Complex Import Customs Licensing",
    snapshotText: "Population Density: Critical | Median Income: ฿750,000 | Dining Density: High",
    marketWindow: "6-12 Months",
    recommendation: "High-Altitude Rooftop Oasis",
    summaryText: "Bangkok commands world-famous rooftop dining. Stunning elevated designs with beautiful sky decks yield premium tourist margins.",
    mapImage: "/assets/images/tokyo_map_1779908674933.png",
    continent: "Asia-Pacific",
    subRegions: [
      { id: "bkk-1", name: "Thonglor Creative Alley", xRel: 45, yRel: 42, saturationMonths: 8, opportunityRating: 94, competitorCount: 30, demographicsInfo: "High-society locals and expatriate business leaders" },
      { id: "bkk-2", name: "Siam Shopping Atrium Tier", xRel: 55, yRel: 58, saturationMonths: 11, opportunityRating: 88, competitorCount: 34, demographicsInfo: "Daily retail shoppers and family tourists" }
    ]
  },
  {
    city: "Milan, Italy (Brera District)",
    coordinates: "45.4642° N, 9.1900° E",
    latLng: { lat: 45.4642, lng: 9.1900 },
    density: 74.2,
    proximity: "0.6km",
    yieldProjection: "+19.1% Estimated",
    demographics: "1.4M Reachable",
    barrierToEntry: "High Design & Architectural Audits",
    snapshotText: "Population Density: Very High | Median Income: €55,000 | Dining Density: High",
    marketWindow: "6-12 Months",
    recommendation: "Fashion-Week Cocktail Atelier",
    summaryText: "Milan demands extreme visual aesthetics. Brera alleys are perfect for fashion-forward aperitivo lounges and elite tasting tables.",
    mapImage: "/assets/images/paris_map_1779908654925.png",
    continent: "Europe",
    subRegions: [
      { id: "mil-1", name: "Brera Design Alleys", xRel: 35, yRel: 45, saturationMonths: 9, opportunityRating: 93, competitorCount: 18, demographicsInfo: "Design pilgrims and high-fashion luxury leaders" },
      { id: "mil-2", name: "Navigli Canal Party Strip", xRel: 65, yRel: 55, saturationMonths: 12, opportunityRating: 85, competitorCount: 26, demographicsInfo: "Late-night student and nightlife crowds" }
    ]
  }
];

export const INTEL_MODULES: IntelligenceModule[] = [
  {
    id: "market-snapshot",
    title: "Market Snapshot",
    description: "Overview of key market metrics, including population demographics, income levels, and consumer spending on dining out.",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuD31He6g6cLvTutE25OR6m4nOHIETR1Hb-h0TK_WCxjpYEdWuWIMiicUJD1jq1qbGTjvM5Sbtq_xHxDvXPLSiJE6DWYP6QuZvcqxoOhQk9pF2JdkBsYpYTObfasbwcLuEfy6FASEoLAyIS5kbXKryF-WeMuv2ZHfCBCyYUsrdJk0pTOPAadeph5IJV3NQvnHx5Arg007v5JL324Bp4B63PiufEGJr1FtO3UcI-rzu-9FjwjwiaIfCJBjIJDmWaC6v3KL2opmoXISgM",
    detailedTitle: "Deep-Dive Population & Demographic Snapshot",
    highlightText: "Population Density: High | Median Income: $60,000 - $80,000 | Dining Density: Moderate",
    metrics: [
      { label: "Target Demographics Reach", value: "1.2 Million Residents" },
      { label: "Average Household Size", value: "2.4 residents" },
      { label: "Dining Out Budget Allocations", value: "$420/month average" },
      { label: "Young Professional Concentration", value: "44.2% of local sector" }
    ],
    breakdown: [
      "Urban singles prioritize eating out 4.5x more than national sub-urb metrics.",
      "High dining spend elasticity completely offsets high lease indices.",
      "Lunch traffic spikes account for 34% of local food & beverage revenues near central commercial high-rises."
    ]
  },
  {
    id: "competitive-landscape",
    title: "Competitive Landscape",
    description: "Analysis of existing foodservice establishments, including market share, customer reviews, and pricing strategies.",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBcENLcxDSSv2hhi_6cdO32gf7Q5ypF62SJKgRr6_PD0rGPqpXUitS2FUp27ers4nIM5wM1Sb4Z9Te7XS5dICH0qoQaRLts17WVH_uS13vsZfjoMsFeTqtpHDTKWCoY1WNMpgXUqsHJcmaaiNnPrU8cmmlzUC53WaG5kTtu-sCouXSQ1yFEheNiII7Kj1VEyzEK2nqGfgVfSTdNOGRKcyaM3Bm2FkwfHct2l7BIEpMl406biAT_IbYfaVoWvh-gYZB3_Xz0vcW_Hus",
    detailedTitle: "Strategic Competitor Concentration Audit",
    highlightText: "Competitor clustering around transit nodes is 2.4x national average.",
    metrics: [
      { label: "Direct Competitor Count", value: "28 active brands" },
      { label: "Market Lead Share", value: "Stephen Starr Partners (22.5%)" },
      { label: "Premium Price Capture", value: "$42.50 median entree pricing" },
      { label: "Fast Casual Footprint", value: "65% of local food square footage" }
    ],
    breakdown: [
      "Direct spatial overlap detected in premium casual, but luxury chef-driven segments remain completely wide open.",
      "Average competitor ratings are high (4.2 stars on digital boards), representing a loftier quality standard.",
      "Delivery zone intersections trigger highly intensive marketing wars during weekend dinner spikes."
    ]
  },
  {
    id: "cuisine-saturation",
    title: "Cuisine Saturation",
    description: "Assessment of the prevalence of different cuisine types, identifying underserved niches and potential opportunities.",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuC1i89J2hjzgHAA-RWlh_Cxsb7wiVMyEI5zecU1XX8yjuHPSe-OjEX2YZpEXOujecc1VKAfbDoHzR1fO0WurFPfl6FXFpkG0F_tXsKPlNuvGza6EvCxAIESomx3UONR0a7WY_SKuXhxm5ZxRvNQGheHARTPbiD3EeZ_fyXTVgsKdDxQNmf0qDjKb_Ks7GOxBQhWdK-hVAT0FseqUotj6dMJVjK9vICv_3H3bUcp2Of2woRD1ZypvIlc9L_NT6esLGGL1_zcBTEaOqo",
    detailedTitle: "Gastronomic Cuisine Saturation Spectrum",
    highlightText: "Traditional Italian and Asian-fusion are saturated; Craft Beer and Farm-to-Table are underserved.",
    metrics: [
      { label: "Italian Cuisine Market Share", value: "38.2% Saturated" },
      { label: "Asian Fusion Footprint", value: "24.1% Saturated" },
      { label: "Eco-Conscious Source Share", value: "Under 6% (Critical Niche)" },
      { label: "Premium Beverage Capture", value: "Highly Positive Trend" }
    ],
    breakdown: [
      "Consumer surveys report critical fatigue with generic franchised dining options.",
      "A massive culinary void exists for small-plate, pairing-focused organic dining models.",
      "Mature organic delivery pathways reduce supply chain procurement overheads by 15%."
    ]
  },
  {
    id: "pre-threshold-analysis",
    title: "Pre-Threshold Market Analysis",
    description: "Evaluation of market potential based on factors like foot traffic, visibility, and proximity to complementary businesses.",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBBu-4XKoWrEVNCT0GHZncpx_YmZ_jiYfhBumJk28hvzPNS9LLh54l3yT0Q7y_qAf6QZTz-mu1fnBNfClM0YSWXjEEQcYWljYt4CJpDN_T7FN3Jmc1y9ty0IZHcne9kFLolQZs6rNJ5gIc7hu7OdNsUhJxaMT55cX8vC9U6TSKpMuHYX18kDjZkLa6MfJ6kJNBLpFBMUq5gUtXIZn7EVTGj5Et0lKc8vwoeBThXJEPmn3grnyTM_qh4zT42EB8yeOkyYUlOFXfJTa4",
    detailedTitle: "Vantage Foot Traffic and Area Pre-Threshold Model",
    highlightText: "This market is currently below national chain activation thresholds. Nationals are not present yet due to insufficient market size or demographic alignment. Expect a 12-18 month window before saturation.",
    metrics: [
      { label: "Daily Walkway Pedestrians", value: "14,500 walkers average" },
      { label: "Street Frontage visibility", value: "Grade A Rating" },
      { label: "Complementary Retail ratio", value: "4.5 to 1" },
      { label: "Saturation Horizon Timing", value: "12 - 18 Months" }
    ],
    breakdown: [
      "Outstanding opportunity to lock premium locations before national commercial real estate agents drive values up.",
      "Immediate proximity to boutique sweat-studios and high-end residences provides infinite natural client draw.",
      "Favorable entry position drives leases 30% lower than prime commercial sectors."
    ]
  },
  {
    id: "real-estate-intelligence",
    title: "Real Estate Intelligence",
    description: "Insights into commercial real estate availability, rental rates, and lease terms, aiding in site selection.",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuD_KaLluPSHMulkUtgRuADxJQtolruJcD0R9XlqPJZtiaBzC8FMLsCvtAn6H3nP9LmzznfO13BZD5y5Z6vueYazBKl3QdIUreCHpj-hCjzbqKygcSN4yHWrtSbih8lQTPxsziFg5LZDdL_UFJ10N9nkq6yATY0tj2-NebeY619TcpfqPT6KZipFH5tUAYbeqMPTsvb0LixsskU7llaGx6U9wb7GSETkAididhj4QC8ANQJtaPUoEVNNKAaKN91Sdw2NVMByeZa3NpY",
    detailedTitle: "Site Sourcing & Commercial Zoning Registry",
    highlightText: "Restaurant shells with active water lines, grease hoods, and active ventilation represent under 4% vacancy.",
    metrics: [
      { label: "Average Lease Cost Range", value: "$48 - $58/sq ft (Triple Net)" },
      { label: "Registered Turnkey Shells", value: "3 Properties Active" },
      { label: "Tenant Improvement Allowances", value: "$45/sq ft cap" },
      { label: "Commercial Zoning Level", value: "Class A Restaurant Permitted" }
    ],
    breakdown: [
      "Property 1: 144 Water Street. 3,200 sq ft shell, active street patio. 1200-watt electrical panel active.",
      "Property 2: 89 Hudson Avenue. 4,500 sq ft, high vaulted ceilings. Structurally cleared for high-capacity ventilation hoods."
    ]
  },
  {
    id: "strategic-summary",
    title: "Strategic Opportunity Summary",
    description: "Consolidated report summarizing key findings and recommending strategic actions for foodservice operators.",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAxu5tN92oU8vJkw-op2s4HoOjTAu8-qy3oFJC_fQOJ3xZkC0dnvhVCX8Dpsqwe29nYRqZL4v1Ig7-3tUMN5Zd62vr1HLCRjSI5dMEht1O9IHnIFbDoUOn2JqdWnSfjx4v1hOrqPHMA-urTRDuDB9nycry-fYsmJYOtKFkA5UXDnLqMm3S3ppMdGymvD4u3gIj0QA6auWItMgEko00lkZDtR8uNpVQtQvJNGHTwSAxnQuHgpMP-38c6yypxji6BdkznbtpAdjlb91c",
    detailedTitle: "Investment Action Proposal & Summary Board",
    highlightText: "Prime positioning recommends immediate acquisition and phased development to claim priority market rights.",
    metrics: [
      { label: "Target Seating Capacity", value: "150-Seat Casual Chic Layout" },
      { label: "Procurement Capital Requirement", value: "$1.5 Million Total" },
      { label: "Estimated Target Payback", value: "22 Months post-launch" },
      { label: "Urgency Multiplier Index", value: "9.2 / 10 Scale" }
    ],
    breakdown: [
      "Initiate core lease drafting for key properties within current pricing cycle.",
      "Advance R&D menu profiles within 90 days to ensure alignment with active distribution chains.",
      "Open immediate pilot recruitment boards targeting regional chef academies."
    ]
  }
];

export const HOSPITALITY_GROUPS: HospitalityGroup[] = [
  {
    id: "lettuce-entertain",
    name: "Lettuce Entertain You Enterprises",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBK7irL3jGHDgap6WoLu1YpIBbKrIc9h6WiBxysR_kcU9uQLAI30h5l8OrqypIAvO8OfxyoFFNcL9HVLcFgp0pryVGDpZT72Vp8-D8kxsyJQ3H6uc3tCWBrUB9tn71FXap9wQObyUwFlCSaZG606NqRkwvEfawQ60bzBHzlchY5yLulqDbHR_K01lA6Qwn5kNnyqqWzqINhFV2CKz8Cq_BBvkrOFxD47cAoRHkMnMj--KLn3zncq9suqy2173Q_X3L4GlDGygKuh5Y",
    discipline: "Diverse portfolio with distinct brand identities.",
    menuRestraint: "Varied menus tailored to each specific themed location.",
    expansionSequencing: "Strategic market entry with pre-planned, phased rollouts.",
    costControls: "Centralized regional purchasing and deep operational efficiency matrices.",
    avoided: "Over-expansion in saturated consumer markets."
  },
  {
    id: "ushg",
    name: "Union Square Hospitality Group",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuD9Bw8yI0BLwT0TgfzOWk372IEMcn7ErNHdA8J5d8LG1pY3Vd61-X9xVsg974jS8oM2okhqPZDDJG3J5vbzidO6zbVH14BDoU2chfVnw0R__KPzvddclKxnhVZ7nhGbcjfIZVeTpGl3sdpqGf2crsbc-Vm9k9VQkE0I0N8-KUmHRgpEl_ycHYDQM3WqiryMub2YhLJG-GALq1GViSbZzw4sKe1gYec-yeVDO1JDLA0WIs1eSlGxwx4r3MH4WqBCD95rL3W68ffBHcA",
    discipline: "Meticulous focus on extreme customer hospitality and close-knit community engagement.",
    menuRestraint: "Seasonal, ever-changing, and locally sourced sustainable ingredients.",
    expansionSequencing: "Highly measured, cautious growth keeping high quality index scores.",
    costControls: "Continuous labor routing audits and premium ingredient supply metrics.",
    avoided: "Compromising premium service standards in pursuit of hyper-speed expansion."
  },
  {
    id: "stephen-starr",
    name: "Stephen Starr Associates",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDs5CDhzMLd-Lnkj6oqmT4kvi3fjQu80TzpD88sxIpSMtDjCSSGTTbM7k3hbx8LI7Sl9p1SPp17EkL_sT5X5znKppR72wrqTFG6LIV-QqQ3tzdpHH0uSG404rUrR3DxAPqgAKe9YOTZDK0epDttLDxF-V41DZi3Ja0RBx1hGwZwEW5-7RHSQEYaRKbRBP3x_Z-HIs2nff04G7IME3UF9GHnEnAdM6SaZmH0lkaqTolJCi3JuMERJ8uwM3OOfDTJqRIEkw-6RWyE0pI",
    discipline: "Highly theatrical, high-end fine dining that prioritizes immersive, unique atmosphere.",
    menuRestraint: "Innovative, modern, refined menus created in sync with celebrity head chefs.",
    expansionSequencing: "Highly selective metropolitan areas featuring top-grade visual real estate.",
    costControls: "Strict focus on high-margin beverage programs and elite service premium margins.",
    avoided: "Diluting the luxury status of flagship brands into mass-market concepts."
  },
  {
    id: "hillstone",
    name: "Hillstone Restaurant Group",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCUHj3GL3hI-udyD7dIDgCPwX7epWz2fDDI8Rfhu9sm3uDQd4fn8qNECf0ZYgly_azARVBBXul5E9Q8E7wP87CkKQJuteWHXEpRjP9h02p236VpUtbYogUOI7Z6nIhlI5y6wXGNs2hxVpcq4qmlhh45lAgLdjhSTMymttBJUlmKHIKvJ2pGBqBQy8dZW6cj_Dhlmi5cgM54OGHXmkcMfiiNpz4hXe0PSY6xWrWQxKxQwmRzPVDXJoqDwROo9KS1P9L_24VQsZ6fIpY",
    discipline: "Unwavering menu consistency and upscale-casual premier dining.",
    menuRestraint: "Classic, signature American cuisine with focus on exact preparation formulas.",
    expansionSequencing: "Controlled, slow execution focused solely on top-percentile household wealth rings.",
    costControls: "Extreme proprietary workflow systems and near-zero manager turnover metrics.",
    avoided: "Deviating from the core comfort identity or expanding via external franchised capital."
  },
  {
    id: "crafted-hosp",
    name: "Crafted Hospitality",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDW9CZGMLLxonVQKJMnlybjc20LitjEDDdHHBa1DR1ufwQsLFYO5JHSP58QRtm_2xlfHCvloduFwtX-hx10dJr5c5shHqXkW2jGLGjPZjHGB5FjHnQC7_MogmHtpEmHIHRkqLGlZjI9X1RFo0YGgcbgltQfQkguxplf1O3kHwXdjWJErSwhgRvINDwHVukGxWqxufbtiSU7y_gjaIR378c8V5d83I5Ma1dLj7_fMqJ95RFAuMQoudvW17h0T9HWwZr7AiisKuF8qls",
    discipline: "Chef-driven artisanal menus with emphasis on deep flavor profiles and direct farm channels.",
    menuRestraint: "Rigid agricultural seasonal alignment; no reliance on out-of-season imports.",
    expansionSequencing: "Bespoke hotel collaborations and signature standalone culinary landmarks.",
    costControls: "Direct farm purchasing contracts minimizing intermediary supply margins.",
    avoided: "Sacrificing standard kitchen working salaries or degrading raw ingredients."
  }
];

export const DEFAULT_CONCEPT: RestaurantConcept = {
  name: "The Urban Table",
  type: "Casual Dining",
  cuisine: "Modern American",
  targetMarket: "Urban Professionals",
  location: "Downtown Core",
  size: "150 Seats",
  budget: "$1.5M",
  timeline: "12 Months"
};

export const DEFAULT_TIMELINE_GATES: TimelineGate[] = [
  {
    id: "market-concept-lock",
    title: "Market & Concept Lock",
    gateType: "Hard Gate",
    progress: 100,
    monthLabel: "Month 1 Hard Gate",
    detailedStatus: "Completed",
    isCompleted: true,
    startMonth: 0.0,
    durationMonths: 1.0
  },
  {
    id: "menu-financial-arch",
    title: "Menu & Financial Architecture",
    gateType: "Hard Gate",
    progress: 100,
    monthLabel: "Month 2 Hard Gate",
    detailedStatus: "Completed",
    isCompleted: true,
    startMonth: 1.0,
    durationMonths: 1.0
  },
  {
    id: "site-design-commitments",
    title: "Site & Design Commitments",
    gateType: "Hard Gate",
    progress: 80,
    monthLabel: "Month 3 Hard Gate",
    detailedStatus: "In Progress",
    isCompleted: false,
    startMonth: 2.0,
    durationMonths: 1.5
  },
  {
    id: "rd-menu-push",
    title: "R&D Menu Push",
    gateType: "Hard Gate",
    progress: 50,
    monthLabel: "Month 3 Hard Gate - Critical Push",
    detailedStatus: "Recipe stabilization & costing finalization",
    isCompleted: false,
    isCritical: true,
    criticalLabel: "MONTH 3 CRITICAL",
    startMonth: 2.5,
    durationMonths: 1.0
  },
  {
    id: "purveyor-milestone",
    title: "Purveyor Milestone",
    gateType: "Soft Gate",
    progress: 10,
    monthLabel: "Month 4 Soft Gate",
    detailedStatus: "Strategic sourcing activation",
    isCompleted: false,
    startMonth: 3.0,
    durationMonths: 1.5
  },
  {
    id: "staffing-training",
    title: "Staffing & Training Activation",
    gateType: "Hard Gate",
    progress: 0,
    monthLabel: "Month 5 Hard Gate",
    detailedStatus: "Upcoming",
    isCompleted: false,
    startMonth: 4.0,
    durationMonths: 1.5
  },
  {
    id: "marketing-pre-opening",
    title: "Marketing & Pre-Opening",
    gateType: "Hard Gate",
    progress: 0,
    monthLabel: "Month 5.5 Hard Gate",
    detailedStatus: "Upcoming",
    isCompleted: false,
    startMonth: 4.5,
    durationMonths: 1.5
  },
  {
    id: "opening-stabilization",
    title: "Opening & Stabilization",
    gateType: "Hard Gate",
    progress: 0,
    monthLabel: "Month 6 Hard Gate",
    detailedStatus: "Upcoming",
    isCompleted: false,
    startMonth: 5.5,
    durationMonths: 0.5
  }
];

export const DEFAULT_WORKSTREAMS: WorkstreamItem[] = [
  {
    id: "rd-menu-push",
    title: "R&D Menu Push",
    subtitle: "R&D Menu Push",
    highlight: "Wine Selections, Craft Brew Menus",
    targetDate: "Completion Target: 3 Months",
    progress: 100,
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBfS9340ph1cYNIAVpSqRO0Dhfba82w5bTDc-emU7zUyIykVM2cr2nQqpp0sdGz5TZAxts9BXw3vLv-MUwsQAZfiTJtnoVfBZ7UbEEwYGdkMBUTRKXG_vfy8D0HbNzsAJiZCvQEGKxzW-L73Lva-CNNd_TRrcCCAvK4B4XwuDVkEku_uTCcvrTuO--URnXcYfF1IDuqbkZ7prkkq9vGN_HEJ7jMOFtPkZdwxJsL41w2p-EJtV_b8Sx1HasICQSzgCd2sPfrbKuVBc0",
    actionText: "View Framework",
    isLocked: false,
    checklist: [
      "Review regional wine distributor portfolios",
      "Draft draft craft beer menu options",
      "Calculate food cost percentages for core mains",
      "Audit allergy declarations for regulatory safety boards"
    ]
  },
  {
    id: "purveyor-bd",
    title: "Purveyor & Business Development",
    subtitle: "Purveyor & Business Development",
    highlight: "Scheduled Meetings: 12 Active",
    targetDate: "Relationship-building milestones: Tier 1 sourcing locked",
    progress: 85,
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBdiOgt82OKKM4fcz99nhcwLSoG-7O6dbIFjLOllGbr1HLHtqHzWR0T0GCl5ABF4GoxZVVg6cem6LftEHN6zcRdzrCaViFX87iB0vrXucZ78XYAOvUrGDod4V_TVSVZttTFKhk6nVyth2jqPS58kCBhQXEhKcoRsYI99oD3D_Pt28jveoyfvutyH8BisGxN9cbY8nz6iE-ILAfPqqxWnsPkfWQv_pZNcwPHo8wr3-k6-cBoQlR0MnOyHIGamiveVJIUhLlob9rVm8Y",
    actionText: "View Standards",
    isLocked: false,
    checklist: [
      "Approve contract terms with core poultry/beef partners",
      "Verify cold-chain shipment backup generators",
      "Sign volume pricing agreement for organic salad leaves",
      "Publish restaurant delivery protocol sheets for local trucks"
    ]
  },
  {
    id: "site-selection",
    title: "Site Selection",
    subtitle: "Site Selection",
    highlight: "Brokerage Tour Overviews",
    targetDate: "Target Zone: Multi-unit priority rings",
    progress: 75,
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCmBPT8E46aOuj92XxjcsONUvMuktEbzBNV06K9p8Q4-beyrKvRfXJHkfP5_EmeUuoFk92h1SQxR0aErEQbsEhlF1piv0pZS0_q4JJgGWLoKvS8KdRQIt0j6Y88FphsRnxAeO8coW0YPKPtQKVwcMgSYfrql6_e6YRyBzaS1ginudFlUYscUzPn3eRSm7RRVWyBxcklRGGV6xbDwNIqWROaYvHhNFqm2oTt_EGEBwtYyg-rTAryamyS38b3JKGHeWf3s2Rj04iQAfQ",
    actionText: "View Implementation",
    isLocked: true,
    checklist: [
      "Execute walk-through of Water Street property",
      "Conduct noise and vibration survey on the main street",
      "Examine local grease trap sizing guidelines",
      "Secure parking count ratio confirmations"
    ]
  },
  {
    id: "design-construction",
    title: "Design & Construction",
    subtitle: "Design & Construction",
    highlight: "Building Permit Stage",
    targetDate: "HVAC and primary grease trap review underway",
    progress: 50,
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDegbJHbf6rXojHubmpULB20E0rj3C5uDNWxGgIkfIsIS1XAuIqPZiqNnH15hssEHnHvMw7F-rbaxidQoNIrZRiP3pLCuxrmetAIMKStekDzShR6aKiJ2EMfTLE7oJcpMpdUvT_7xGMIP6KLBvSL9Amo_xH8wDHe-Fyr9FXQ-3DBJCWlZg92nShAZALa1dBjMblwg8nrMky-xwAX5mUef9vCCryRJPZxhlOrOd1aEQ49lqDALlmwnGqAhpxUlDAtfv94Jb1V7T6rqE",
    actionText: "View Implementation",
    isLocked: true,
    checklist: [
      "Submit plumbing blueprints to city water departments",
      "Lock raw copper pipes pricing contract",
      "Validate fire sprinkler layout coverage angles",
      "Mount main exhaust range ventilation frame"
    ]
  },
  {
    id: "pre-opening",
    title: "Pre-Opening",
    subtitle: "Pre-Opening",
    highlight: "Personnel Campaign Initiated",
    targetDate: "Staffing boards & initial digital buzz outreach",
    progress: 25,
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDat2DW-RJjmucIV0KNVqdkLwWUMhIFNIBsY_D8c-QYbL2SosauWFKnQMos8i1gF0LpBWsZ7rcDWubgmQmyhel1g4MprsyDrdWJXWWAb0XsvMOaPPfSjXVVy6CNOYoIR4gjVtoBQGiV44pXDCU9ibfYGxIywCJCO4nVzVJHQEQvIE7nt7Hh2G5RaNq7PLNHJWOeY3nf4GG-ihUKfM18W2L-slOSI9nAT0Ci641u9KdQvjxZhm8xJenTqk1JwxpjLgwSRPBWc__8rxM",
    actionText: "View Implementation",
    isLocked: false,
    checklist: [
      "Load hiring boards with cook / server roles",
      "Initialize social media handles with food photography teaser posts",
      "Calibrate computerized point-of-sale terminal servers",
      "Set up primary soft-opening VIP guest invite rosters"
    ]
  },
  {
    id: "post-opening",
    title: "Post-Opening",
    subtitle: "Post-Opening",
    highlight: "Soft-launch feedback review",
    targetDate: "Operational timing optimization",
    progress: 10,
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCw9ZUV0lWtGm3J3zuEoVxwfA7ROWAbdz6Q6nfwS86qMZcqzFv17wPxYtjpJhXl_IEcogaj-6yvSwqlA5Ohb_P_-H_9IHg5nPqBN5LG9VmgZeNgFCnTBIsFQDh0jdzPOu5oct_ARL_IjhXYugeedCyGLJYF9V3qK04KHYdNNgXVQuv_UuEDNU07rm_bh35NCb1QgZIU2zK6b_RcLc8csmZ8LAbj8BtY-yfVWrQxUyFsZhO1IHe0R1LNodhNUeVMnxQP1GGki4u5Qp8",
    actionText: "View Implementation",
    isLocked: false,
    checklist: [
      "Review dinner service turn-around analytics",
      "Re-calibrate daily delivery amounts matching seasonal peaks",
      "Execute automated review alerts on active Yelp/Google channels",
      "Organize week 2 employee feedback group discussions"
    ]
  }
];
