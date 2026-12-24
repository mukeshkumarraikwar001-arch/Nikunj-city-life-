// Pure data & spatial math for the NIKUNJ CITY Infinite Open World Update:
// - 52 huge cities (20 existing + 32 new mega cities including giants larger than main city)
// - Strict Main City coin exclusion & Highway-only coin routes outside city limits
// - Massive highway network & roadside Petrol Pumps / Restaurants / Transport Depots
// - Shopkeeper Mission System (8 mission types across all shops/hotels/showrooms/malls/garages)
// - ₹ Rupee reward tiers: ₹1L / ₹2L / ₹5L / ₹10L / ₹20L
// - ₹ Rupee business opportunities (shops, hotels, showrooms, transport, houses & skyscrapers)

import { GRAND_RIVER, type NewCityDef } from './transportSystemLogic';
import { ALL_TWENTY_CITIES } from './empireWorldLogic';

export const INFINITE_WORLD_BOUNDS = 2400;

/** Main City core boundary — NO road coins ever spawn inside this box! */
export const MAIN_CITY_LIMITS = {
  minX: -140,
  maxX: 140,
  minZ: -140,
  maxZ: 140,
};

export interface MegaCityDef extends NewCityDef {
  isMegaCity?: boolean;
  hasLake?: boolean;
  hasStadium?: boolean;
  hasFactory?: boolean;
  skylineHeightScale?: number;
}

export interface HighwayCoinRoute {
  id: string;
  name: string;
  regionType: 'highway' | 'mountain' | 'village' | 'countryside';
  points: Array<{ x: number; z: number }>;
  coinSpacing: number;
  yOffset?: number;
}

export interface RoadsideStationDef {
  id: string;
  name: string;
  kind: 'petrol_pump' | 'restaurant' | 'transport_depot';
  x: number;
  z: number;
  rotationY: number;
  accentHex: string;
}

export type ShopMissionType =
  | 'truck_goods'
  | 'bus_passengers'
  | 'car_showroom'
  | 'jcb_construction'
  | 'intercity_package'
  | 'airport_taxi'
  | 'highway_longhaul'
  | 'special_business';

export type MissionDifficulty = 'easy' | 'medium' | 'hard' | 'special' | 'international';

export const DIFFICULTY_REWARDS_INR: Record<MissionDifficulty, number> = {
  easy: 100_000,          // ₹1,00,000
  medium: 200_000,        // ₹2,00,000
  hard: 500_000,          // ₹5,00,000
  special: 1_000_000,     // ₹10,00,000
  international: 2_000_000, // ₹20,00,000
};

export const DIFFICULTY_LABELS: Record<MissionDifficulty, { label: string; color: string }> = {
  easy: { label: 'Easy', color: '#4ade80' },
  medium: { label: 'Medium', color: '#38bdf8' },
  hard: { label: 'Hard', color: '#f97316' },
  special: { label: 'Special', color: '#c084fc' },
  international: { label: 'International', color: '#facc15' },
};

export const MISSION_TYPE_LABELS: Record<ShopMissionType, string> = {
  truck_goods: 'Truck Delivery',
  bus_passengers: 'Bus Passenger Run',
  car_showroom: 'Showroom Car Delivery',
  jcb_construction: 'JCB Construction Work',
  intercity_package: 'Intercity Package',
  airport_taxi: 'Airport Customer Drop',
  highway_longhaul: 'Highway Long-Haul',
  special_business: 'Special Business Deal',
};

export interface ShopkeeperDef {
  id: string;
  name: string;
  role: string;
  buildingName: string;
  buildingKind: 'shop' | 'hotel' | 'restaurant' | 'showroom' | 'garage' | 'mall' | 'airport' | 'construction' | 'transport';
  x: number;
  z: number;
  shirtColor: number;
  accentHex: string;
}

export interface ShopMissionDef {
  id: string;
  shopkeeperId: string;
  title: string;
  description: string;
  type: ShopMissionType;
  difficulty: MissionDifficulty;
  rewardInr: number;
  recommendedVehicle: 'truck' | 'bus' | 'car' | 'jcb' | 'plane' | 'bicycle';
  targetName: string;
  targetX: number;
  targetZ: number;
  timeLimitSec: number;
}

export interface MissionHistoryEntry {
  id: string;
  missionId: string;
  title: string;
  type: ShopMissionType;
  difficulty: MissionDifficulty;
  rewardInr: number;
  completedAt: number;
}

export interface RupeeBusinessDef {
  id: string;
  name: string;
  category: 'shop' | 'hotel' | 'showroom' | 'transport' | 'fleet' | 'realestate' | 'mall' | 'airport';
  costInr: number;
  incomePerTickInr: number;
  description: string;
  accentHex: string;
  x: number;
  z: number;
}

/** Format numbers cleanly in Indian numbering system: e.g. ₹1,00,000, ₹20,00,000 */
export function formatINR(amount: number): string {
  const n = Math.max(0, Math.round(amount));
  const str = String(n);
  if (str.length <= 3) return `₹${str}`;
  const lastThree = str.slice(-3);
  const rest = str.slice(0, -3);
  const formattedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `₹${formattedRest},${lastThree}`;
}

/**
 * 32 Brand-New Huge Cities (Cities 21 to 52) — creating 52 TOTAL non-overlapping cities!
 * Placed in an outer ring around [-2100..2100] strictly outside existing Cities 1–20 and River.
 */
const OUTER_CITY_TEMPLATES: Array<{
  name: string;
  hindi: string;
  theme: NewCityDef['theme'];
  color: number;
  hex: string;
  isMega?: boolean;
}> = [
  { name: 'Bharat Metro', hindi: 'भारत मेट्रो', theme: 'tech', color: 0x0ea5e9, hex: '#38bdf8', isMega: true },
  { name: 'Surya Nagari', hindi: 'सूर्य नगरी', theme: 'township', color: 0xf59e0b, hex: '#fbbf24' },
  { name: 'Vayu City', hindi: 'वायु सिटी', theme: 'tech', color: 0x06b6d4, hex: '#22d3ee', isMega: true },
  { name: 'Deccan Heights', hindi: 'डेक्कन हाइट्स', theme: 'diamond', color: 0x8b5cf6, hex: '#a78bfa' },
  { name: 'Indus Harbor', hindi: 'इंडस हार्बर', theme: 'port', color: 0x0284c7, hex: '#38bdf8', isMega: true },
  { name: 'Kaveri Gardens', hindi: 'कावेरी गार्डन', theme: 'garden', color: 0x16a34a, hex: '#4ade80' },
  { name: 'Aravalli Ridge', hindi: 'अरावली रिज', theme: 'steel', color: 0x64748b, hex: '#cbd5e1' },
  { name: 'Narmada Plaza', hindi: 'नर्मदा प्लाजा', theme: 'textile', color: 0xec4899, hex: '#f472b6', isMega: true },
  { name: 'Maharajganj Hub', hindi: 'महाराजगंज', theme: 'mandi', color: 0xf97316, hex: '#fb923c' },
  { name: 'Kashi Grand', hindi: 'काशी ग्रैंड', theme: 'township', color: 0xeab308, hex: '#fde047' },
  { name: 'Ganga Valley', hindi: 'गंगा वैली', theme: 'garden', color: 0x10b981, hex: '#34d399', isMega: true },
  { name: 'Yamuna Towers', hindi: 'यमुना टावर्स', theme: 'tech', color: 0x3b82f6, hex: '#60a5fa' },
  { name: 'Lotus Bay', hindi: 'लोटस बे', theme: 'port', color: 0x14b8a6, hex: '#2dd4bf' },
  { name: 'Saffron City', hindi: 'सैफ्रन सिटी', theme: 'mandi', color: 0xea580c, hex: '#fb923c', isMega: true },
  { name: 'Starlight Metro', hindi: 'स्टारलाइट मेट्रो', theme: 'diamond', color: 0x9333ea, hex: '#c084fc', isMega: true },
  { name: 'Titan Industrial', hindi: 'टाइटन इंडस्ट्रियल', theme: 'steel', color: 0x475569, hex: '#94a3b8' },
  { name: 'Pearl Harbour', hindi: 'पर्ल हार्बर', theme: 'port', color: 0x0891b2, hex: '#22d3ee' },
  { name: 'Sapphire District', hindi: 'सैफायर डिस्ट्रिक्ट', theme: 'tech', color: 0x2563eb, hex: '#60a5fa', isMega: true },
  { name: 'Coral Township', hindi: 'कोरल टाउनशिप', theme: 'textile', color: 0xf43f5e, hex: '#fb7185' },
  { name: 'Orchid Valley', hindi: 'ऑर्किड वैली', theme: 'garden', color: 0x22c55e, hex: '#4ade80' },
  { name: 'Zenith Capital', hindi: 'जेनिथ कैपिटल', theme: 'diamond', color: 0x7c3aed, hex: '#a78bfa', isMega: true },
  { name: 'Ruby Junction', hindi: 'रूबी जंक्शन', theme: 'mandi', color: 0xdc2626, hex: '#f87171' },
  { name: 'Shakti Nagar', hindi: 'शक्ति नगर', theme: 'steel', color: 0x52525b, hex: '#d4d4d8' },
  { name: 'Vikas Puri', hindi: 'विकास पुरी', theme: 'township', color: 0xca8a04, hex: '#facc15' },
  { name: 'Skyline Central', hindi: 'स्काईलाइन सेंट्रल', theme: 'tech', color: 0x0369a1, hex: '#38bdf8', isMega: true },
  { name: 'Monsoon Bay', hindi: 'मॉनसून बे', theme: 'port', color: 0x0f766e, hex: '#2dd4bf' },
  { name: 'Silver Oaks', hindi: 'सिल्वर ओक्स', theme: 'garden', color: 0x15803d, hex: '#4ade80' },
  { name: 'Phoenix Arena City', hindi: 'फीनिक्स सिटी', theme: 'textile', color: 0xe11d48, hex: '#fb7185', isMega: true },
  { name: 'Amber Express', hindi: 'एम्बर एक्सप्रेस', theme: 'mandi', color: 0xd97706, hex: '#fbbf24' },
  { name: 'Aurora Spire', hindi: 'अरोरा स्पायर', theme: 'diamond', color: 0x6d28d9, hex: '#c084fc', isMega: true },
  { name: 'Frontier Forge', hindi: 'फ्रंटियर फोर्ज', theme: 'steel', color: 0x334155, hex: '#94a3b8' },
  { name: 'Nova Infinity City', hindi: 'नोवा इन्फिनिटी', theme: 'tech', color: 0x0284c7, hex: '#7dd3fc', isMega: true },
];

// Clean outer slots around all existing content (minX=-520..1220, minZ=-640..680)
const OUTER_SLOTS: Array<[number, number]> = [
  // North Express Row (z = -1120) — 8 cities
  [-1550, -1120], [-1150, -1120], [-750, -1120], [-250, -1120],
  [130, -1120], [720, -1120], [1160, -1120], [1600, -1120],
  // Far North Row (z = -1680) — 6 cities
  [-1300, -1680], [-780, -1680], [-220, -1680], [760, -1680], [1280, -1680], [1800, -1680],
  // East Outer Express Column (x = 1660) — 4 cities
  [1660, -560], [1660, -40], [1660, 480], [1660, 1020],
  // West Outer Express Column (x = -1180) — 4 cities
  [-1180, -560], [-1180, -40], [-1180, 480], [-1180, 1020],
  // South Express Row (z = 1140) — 6 cities
  [-1620, 1140], [-720, 1140], [-180, 1140], [180, 1140], [760, 1140], [1200, 1140],
  // Far South Row (z = 1680) — 4 cities
  [-980, 1680], [-200, 1680], [820, 1680], [1520, 1680],
];

export const MEGA_32_EXTRA_CITIES: MegaCityDef[] = OUTER_CITY_TEMPLATES.map((tpl, idx) => {
  const [centerX, centerZ] = OUTER_SLOTS[idx];
  const isMega = Boolean(tpl.isMega);
  return {
    id: `city_${21 + idx}_${tpl.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
    index: 21 + idx,
    name: tpl.name,
    hindiName: tpl.hindi,
    theme: tpl.theme,
    centerX,
    centerZ,
    width: isMega ? 210 : 168,
    depth: isMega ? 172 : 142,
    accentColor: tpl.color,
    signHex: tpl.hex,
    marketRatio: isMega ? 0.65 : 0.5,
    isMegaCity: isMega,
    hasLake: idx % 3 === 0,
    hasStadium: idx % 4 === 0,
    hasFactory: tpl.theme === 'steel' || idx % 5 === 2,
    skylineHeightScale: isMega ? 1.55 : 1.0,
  };
});

export const ALL_FIFTY_TWO_CITIES: MegaCityDef[] = [
  ...ALL_TWENTY_CITIES.map((c) => ({ ...c, isMegaCity: false, skylineHeightScale: 1.0 })),
  ...MEGA_32_EXTRA_CITIES,
];

/** Returns true strictly inside the original Main City limits (zero road coins allowed!). */
export function isInsideMainCity(x: number, z: number): boolean {
  return (
    x >= MAIN_CITY_LIMITS.minX &&
    x <= MAIN_CITY_LIMITS.maxX &&
    z >= MAIN_CITY_LIMITS.minZ &&
    z <= MAIN_CITY_LIMITS.maxZ
  );
}

/** Returns true if point falls inside Main City OR any of the 52 city pads (with small margin). */
export function isInsideAnyCityLimits(x: number, z: number, margin = 12): boolean {
  if (
    x >= MAIN_CITY_LIMITS.minX - margin &&
    x <= MAIN_CITY_LIMITS.maxX + margin &&
    z >= MAIN_CITY_LIMITS.minZ - margin &&
    z <= MAIN_CITY_LIMITS.maxZ + margin
  ) {
    return true;
  }
  for (const c of ALL_FIFTY_TWO_CITIES) {
    if (
      Math.abs(x - c.centerX) <= c.width / 2 + margin &&
      Math.abs(z - c.centerZ) <= c.depth / 2 + margin
    ) {
      return true;
    }
  }
  return false;
}

/**
 * 6 Dedicated Highway / Mountain / Village / Countryside Coin Collection Routes.
 * Guaranteed strictly outside Main City and every city pad!
 */
export const HIGHWAY_COIN_ROUTES: HighwayCoinRoute[] = [
  {
    id: 'hwy_south_express',
    name: 'NH-1000 South Express Coin Strip',
    regionType: 'highway',
    points: [
      { x: -420, z: 680 },
      { x: 1120, z: 680 },
    ],
    coinSpacing: 52,
  },
  {
    id: 'hwy_north_express',
    name: 'NH-1000 North Ridge Highway',
    regionType: 'highway',
    points: [
      { x: -420, z: -640 },
      { x: 1120, z: -640 },
    ],
    coinSpacing: 56,
  },
  {
    id: 'mountain_silver_pass',
    name: 'Silver Mountain Switchback Pass',
    regionType: 'mountain',
    points: [
      { x: -860, z: -320 },
      { x: -720, z: 120 },
      { x: -880, z: 640 },
    ],
    coinSpacing: 48,
  },
  {
    id: 'village_loop_route',
    name: 'Countryside Village Loop Trail',
    regionType: 'village',
    points: [
      { x: -620, z: 900 },
      { x: 240, z: 900 },
      { x: 1080, z: 900 },
    ],
    coinSpacing: 60,
  },
  {
    id: 'outer_east_mega',
    name: 'Outer Megacity East Expressway',
    regionType: 'highway',
    points: [
      { x: 1420, z: -900 },
      { x: 1420, z: 900 },
    ],
    coinSpacing: 64,
  },
  {
    id: 'outer_west_desert',
    name: 'Western Countryside & Desert Highway',
    regionType: 'countryside',
    points: [
      { x: -1480, z: -850 },
      { x: -1480, z: 850 },
    ],
    coinSpacing: 68,
  },
];

export interface GeneratedHighwayCoin {
  x: number;
  y: number;
  z: number;
  routeId: string;
}

/**
 * Generates collectible coin positions ONLY on highways, mountains, villages & countryside
 * strictly outside ALL city boundaries.
 */
export function buildHighwayCoinSpawns(): GeneratedHighwayCoin[] {
  const result: GeneratedHighwayCoin[] = [];
  for (const route of HIGHWAY_COIN_ROUTES) {
    for (let i = 0; i < route.points.length - 1; i++) {
      const a = route.points[i];
      const b = route.points[i + 1];
      const dist = Math.hypot(b.x - a.x, b.z - a.z);
      const steps = Math.max(2, Math.floor(dist / route.coinSpacing));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = a.x + (b.x - a.x) * t;
        const z = a.z + (b.z - a.z) * t;
        // Skip river crossing center & skip ANY city pad / main city!
        if (x > GRAND_RIVER.minX - 6 && x < GRAND_RIVER.maxX + 6) continue;
        if (isInsideAnyCityLimits(x, z, 14)) continue;
        result.push({
          x,
          y: route.yOffset ?? 1.45,
          z,
          routeId: route.id,
        });
      }
    }
  }
  // High-altitude Sky Coin Ring strictly outside the Main City core (for Airplanes!)
  const skyRadius = 260;
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const x = Math.cos(ang) * skyRadius;
    const z = Math.sin(ang) * skyRadius;
    if (!isInsideMainCity(x, z)) {
      result.push({
        x,
        y: 36 + (i % 3) * 14,
        z,
        routeId: 'aerial_outer_ring',
      });
    }
  }
  return result;
}

/** Roadside Petrol Pumps, Highway Restaurants (Dhabas), and Transport Depots */
export const ROADSIDE_STATIONS: RoadsideStationDef[] = [
  { id: 'rs_pump_1', name: 'NH-1000 Bharat Petrol Pump', kind: 'petrol_pump', x: -120, z: 706, rotationY: 0, accentHex: '#22c55e' },
  { id: 'rs_dhaba_1', name: 'Royal Highway Dhaba', kind: 'restaurant', x: 640, z: 706, rotationY: 0, accentHex: '#f97316' },
  { id: 'rs_pump_2', name: 'Expressway Fuel Station', kind: 'petrol_pump', x: 940, z: 706, rotationY: 0, accentHex: '#38bdf8' },
  { id: 'rs_depot_1', name: 'Mega Freight Service Bay', kind: 'transport_depot', x: 1450, z: -180, rotationY: Math.PI / 2, accentHex: '#eab308' },
  { id: 'rs_pump_3', name: 'North Ridge Fuel Plaza', kind: 'petrol_pump', x: 180, z: -666, rotationY: Math.PI, accentHex: '#22c55e' },
  { id: 'rs_dhaba_2', name: 'Alpine View Restaurant', kind: 'restaurant', x: -320, z: -666, rotationY: Math.PI, accentHex: '#fb7185' },
  { id: 'rs_pump_4', name: 'Outer West Highway Pump', kind: 'petrol_pump', x: -1450, z: 220, rotationY: -Math.PI / 2, accentHex: '#38bdf8' },
  { id: 'rs_depot_2', name: 'South Village Logistics', kind: 'transport_depot', x: 240, z: 930, rotationY: 0, accentHex: '#f59e0b' },
];

/**
 * 12 Interactive Shopkeeper NPCs across shops, hotels, restaurants, showrooms,
 * garages, shopping malls, airport, construction yard & transport hub!
 */
export const SHOPKEEPER_NPCS: ShopkeeperDef[] = [
  { id: 'sk_main_mall', name: 'Rohan Mehta', role: 'Mall Manager', buildingName: 'Nikunj Grand Mall', buildingKind: 'mall', x: 36, z: 22, shirtColor: 0x3b82f6, accentHex: '#60a5fa' },
  { id: 'sk_hotel_royal', name: 'Priya Sharma', role: 'Hotel Director', buildingName: 'Grand Horizon Hotel', buildingKind: 'hotel', x: -38, z: 20, shirtColor: 0xec4899, accentHex: '#f472b6' },
  { id: 'sk_spice_rest', name: 'Vikram Singh', role: 'Head Chef & Owner', buildingName: 'Spice Route Restaurant', buildingKind: 'restaurant', x: -24, z: -36, shirtColor: 0xf97316, accentHex: '#fb923c' },
  { id: 'sk_super_showroom', name: 'Arjun Kapoor', role: 'Showroom Dealer', buildingName: 'Nikunj Super Car Showroom', buildingKind: 'showroom', x: 222, z: 24, shirtColor: 0xeab308, accentHex: '#fde047' },
  { id: 'sk_bike_showroom', name: 'Karan Patel', role: 'Auto & Bike Dealer', buildingName: 'Bikes & Bicycles Showroom', buildingKind: 'showroom', x: 292, z: 24, shirtColor: 0x22c55e, accentHex: '#4ade80' },
  { id: 'sk_garage_pro', name: 'Imran Khan', role: 'Master Mechanic', buildingName: 'Highway Pro Garage', buildingKind: 'garage', x: 76, z: 24, shirtColor: 0x64748b, accentHex: '#cbd5e1' },
  { id: 'sk_transport_boss', name: 'Suresh Yadav', role: 'Fleet Dispatch Boss', buildingName: 'Transport Nagar HQ', buildingKind: 'transport', x: 545, z: -155, shirtColor: 0xd97706, accentHex: '#fbbf24' },
  { id: 'sk_airport_desk', name: 'Ananya Verma', role: 'Airport Operations', buildingName: 'International Airport Terminal', buildingKind: 'airport', x: 76, z: -38, shirtColor: 0x0ea5e9, accentHex: '#38bdf8' },
  { id: 'sk_construct_eng', name: 'Rajesh Kumar', role: 'Site Engineer', buildingName: 'Nikunj Construction Yard', buildingKind: 'construction', x: 168, z: 16, shirtColor: 0xfacc15, accentHex: '#facc15' },
  { id: 'sk_nikunj_tower', name: 'Dev Malhotra', role: 'Tower Executive', buildingName: 'NIKUNJ CITY Tower HQ', buildingKind: 'mall', x: 205, z: -116, shirtColor: 0x7c3aed, accentHex: '#c084fc' },
  { id: 'sk_bus_hub', name: 'Manoj Tiwari', role: 'Bus Stand Master', buildingName: 'Central Bus Terminal', buildingKind: 'transport', x: 190, z: 20, shirtColor: 0x06b6d4, accentHex: '#22d3ee' },
  { id: 'sk_east_plaza', name: 'Neha Joshi', role: 'Plaza Director', buildingName: 'East City Mega Auto Plaza', buildingKind: 'showroom', x: 1005, z: 472, shirtColor: 0xe11d48, accentHex: '#fb7185' },
];

/**
 * 16 Rich Shopkeeper Missions covering ALL 8 requested mission types & ALL 5 exact ₹ reward tiers!
 */
export const SHOPKEEPER_MISSIONS: ShopMissionDef[] = [
  // Easy (₹1,00,000)
  {
    id: 'sm_grocery_run',
    shopkeeperId: 'sk_main_mall',
    title: 'Mall Supply Drop',
    description: 'Deliver fresh goods box to Grand Horizon Hotel entrance.',
    type: 'truck_goods',
    difficulty: 'easy',
    rewardInr: DIFFICULTY_REWARDS_INR.easy,
    recommendedVehicle: 'truck',
    targetName: 'Grand Horizon Hotel',
    targetX: -38,
    targetZ: 20,
    timeLimitSec: 180,
  },
  {
    id: 'sm_airport_drop',
    shopkeeperId: 'sk_hotel_royal',
    title: 'VIP Airport Taxi Drop',
    description: 'Drive a hotel guest comfortably to the Airport Terminal.',
    type: 'airport_taxi',
    difficulty: 'easy',
    rewardInr: DIFFICULTY_REWARDS_INR.easy,
    recommendedVehicle: 'car',
    targetName: 'International Airport Terminal',
    targetX: 76,
    targetZ: -38,
    timeLimitSec: 180,
  },
  {
    id: 'sm_restaurant_pkg',
    shopkeeperId: 'sk_spice_rest',
    title: 'Express Catering Pack',
    description: 'Deliver catering boxes to Highway Pro Garage staff.',
    type: 'intercity_package',
    difficulty: 'easy',
    rewardInr: DIFFICULTY_REWARDS_INR.easy,
    recommendedVehicle: 'bicycle',
    targetName: 'Highway Pro Garage',
    targetX: 76,
    targetZ: 24,
    timeLimitSec: 180,
  },
  {
    id: 'sm_bike_transfer',
    shopkeeperId: 'sk_bike_showroom',
    title: 'Showroom Cycle Transfer',
    description: 'Deliver display bike to Nikunj Grand Mall plaza.',
    type: 'car_showroom',
    difficulty: 'easy',
    rewardInr: DIFFICULTY_REWARDS_INR.easy,
    recommendedVehicle: 'bicycle',
    targetName: 'Nikunj Grand Mall',
    targetX: 36,
    targetZ: 22,
    timeLimitSec: 180,
  },
  // Medium (₹2,00,000)
  {
    id: 'sm_bus_commute',
    shopkeeperId: 'sk_bus_hub',
    title: 'City Express Bus Route',
    description: 'Transport passengers safely to Nikunj Football Stadium.',
    type: 'bus_passengers',
    difficulty: 'medium',
    rewardInr: DIFFICULTY_REWARDS_INR.medium,
    recommendedVehicle: 'bus',
    targetName: 'Nikunj Football Stadium',
    targetX: 580,
    targetZ: 268,
    timeLimitSec: 240,
  },
  {
    id: 'sm_jcb_foundation',
    shopkeeperId: 'sk_construct_eng',
    title: 'JCB Road Excavation',
    description: 'Take the JCB to Metro West City construction site.',
    type: 'jcb_construction',
    difficulty: 'medium',
    rewardInr: DIFFICULTY_REWARDS_INR.medium,
    recommendedVehicle: 'jcb',
    targetName: 'Metro West City Site',
    targetX: -200,
    targetZ: 185,
    timeLimitSec: 260,
  },
  {
    id: 'sm_car_delivery_1',
    shopkeeperId: 'sk_super_showroom',
    title: 'Luxury Supercar Delivery',
    description: 'Deliver a fresh supercar to NIKUNJ CITY Tower VIP lobby.',
    type: 'car_showroom',
    difficulty: 'medium',
    rewardInr: DIFFICULTY_REWARDS_INR.medium,
    recommendedVehicle: 'car',
    targetName: 'NIKUNJ CITY Tower',
    targetX: 205,
    targetZ: -116,
    timeLimitSec: 210,
  },
  {
    id: 'sm_garage_parts',
    shopkeeperId: 'sk_garage_pro',
    title: 'Heavy Engine Parts Run',
    description: 'Transport spare truck engines to Transport Nagar HQ.',
    type: 'truck_goods',
    difficulty: 'medium',
    rewardInr: DIFFICULTY_REWARDS_INR.medium,
    recommendedVehicle: 'truck',
    targetName: 'Transport Nagar HQ',
    targetX: 545,
    targetZ: -155,
    timeLimitSec: 240,
  },
  // Hard (₹5,00,000)
  {
    id: 'sm_hwy_steel',
    shopkeeperId: 'sk_transport_boss',
    title: 'NH-1000 Steel Highway Haul',
    description: 'Drive heavy freight across the river bridge to East Mega Plaza.',
    type: 'highway_longhaul',
    difficulty: 'hard',
    rewardInr: DIFFICULTY_REWARDS_INR.hard,
    recommendedVehicle: 'truck',
    targetName: 'East City Mega Auto Plaza',
    targetX: 1005,
    targetZ: 472,
    timeLimitSec: 320,
  },
  {
    id: 'sm_intercity_bus',
    shopkeeperId: 'sk_bus_hub',
    title: 'Intercity Tourist Coach',
    description: 'Drive passengers from downtown to Grand Cricket Stadium.',
    type: 'bus_passengers',
    difficulty: 'hard',
    rewardInr: DIFFICULTY_REWARDS_INR.hard,
    recommendedVehicle: 'bus',
    targetName: 'Grand Cricket Stadium',
    targetX: 1005,
    targetZ: 270,
    timeLimitSec: 320,
  },
  {
    id: 'sm_jcb_highway',
    shopkeeperId: 'sk_construct_eng',
    title: 'Highway Flyover Build',
    description: 'Deliver heavy excavation machinery to NH-1000 South Pump.',
    type: 'jcb_construction',
    difficulty: 'hard',
    rewardInr: DIFFICULTY_REWARDS_INR.hard,
    recommendedVehicle: 'jcb',
    targetName: 'NH-1000 Petrol Pump',
    targetX: -120,
    targetZ: 706,
    timeLimitSec: 300,
  },
  {
    id: 'sm_east_cars',
    shopkeeperId: 'sk_east_plaza',
    title: 'Auto Plaza Fleet Swap',
    description: 'Bring a flagship car from East Plaza to Super Car Showroom.',
    type: 'car_showroom',
    difficulty: 'hard',
    rewardInr: DIFFICULTY_REWARDS_INR.hard,
    recommendedVehicle: 'car',
    targetName: 'Nikunj Super Car Showroom',
    targetX: 222,
    targetZ: 24,
    timeLimitSec: 300,
  },
  // Special (₹10,00,000)
  {
    id: 'sm_tower_special',
    shopkeeperId: 'sk_nikunj_tower',
    title: 'Corporate Empire Contract',
    description: 'Deliver executive investment documents to Bharat Metro HQ.',
    type: 'special_business',
    difficulty: 'special',
    rewardInr: DIFFICULTY_REWARDS_INR.special,
    recommendedVehicle: 'car',
    targetName: 'Bharat Metro (Mega City)',
    targetX: -1550,
    targetZ: -1120,
    timeLimitSec: 420,
  },
  {
    id: 'sm_outer_freight',
    shopkeeperId: 'sk_transport_boss',
    title: 'Mega Highway Convoy',
    description: 'Complete a special long-haul delivery to Starlight Metro.',
    type: 'highway_longhaul',
    difficulty: 'special',
    rewardInr: DIFFICULTY_REWARDS_INR.special,
    recommendedVehicle: 'truck',
    targetName: 'Starlight Metro',
    targetX: 1660,
    targetZ: -560,
    timeLimitSec: 420,
  },
  // International (₹20,00,000)
  {
    id: 'sm_intl_airport',
    shopkeeperId: 'sk_airport_desk',
    title: 'International Cargo Charter',
    description: 'Fly or transport diplomatic cargo to Jade Pass Border Post.',
    type: 'special_business',
    difficulty: 'international',
    rewardInr: DIFFICULTY_REWARDS_INR.international,
    recommendedVehicle: 'plane',
    targetName: 'Jade Pass Border Post',
    targetX: 1120,
    targetZ: -585,
    timeLimitSec: 480,
  },
  {
    id: 'sm_intl_summit',
    shopkeeperId: 'sk_nikunj_tower',
    title: 'Global Nova Summit Deal',
    description: 'Deliver the mega-deal charter across the world to Nova Infinity City.',
    type: 'intercity_package',
    difficulty: 'international',
    rewardInr: DIFFICULTY_REWARDS_INR.international,
    recommendedVehicle: 'plane',
    targetName: 'Nova Infinity City',
    targetX: 1520,
    targetZ: 1680,
    timeLimitSec: 540,
  },
];

/** Business Empire purchasable using ₹ Rupees earned from missions! */
export const RUPEE_BUSINESSES: RupeeBusinessDef[] = [
  { id: 'rb_retail_shop', name: 'Corner Retail Shop', category: 'shop', costInr: 100_000, incomePerTickInr: 12_000, description: 'Steady daily retail cash flow in Main City', accentHex: '#4ade80', x: 36, z: 22 },
  { id: 'rb_highway_dhaba', name: 'Royal Highway Dhaba', category: 'shop', costInr: 200_000, incomePerTickInr: 26_000, description: 'Busy NH-1000 restaurant serving truckers', accentHex: '#fb923c', x: 640, z: 706 },
  { id: 'rb_city_hotel', name: 'Grand Horizon Hotel', category: 'hotel', costInr: 500_000, incomePerTickInr: 68_000, description: 'Luxury 5-star hotel & banquet suites', accentHex: '#f472b6', x: -38, z: 20 },
  { id: 'rb_car_showroom', name: 'Super Car Showroom', category: 'showroom', costInr: 1_000_000, incomePerTickInr: 135_000, description: 'Sells G-Wagons, Lamborghinis & Ferraris', accentHex: '#fde047', x: 222, z: 24 },
  { id: 'rb_transport_co', name: 'Nikunj Transport Co.', category: 'transport', costInr: 1_500_000, incomePerTickInr: 210_000, description: 'Intercity freight trucks across 52 cities', accentHex: '#fbbf24', x: 545, z: -155 },
  { id: 'rb_bus_fleet', name: 'Express Bus & Truck Fleet', category: 'fleet', costInr: 2_000_000, incomePerTickInr: 290_000, description: 'Own buses & heavy trucks running nationwide', accentHex: '#38bdf8', x: 190, z: 20 },
  { id: 'rb_realestate', name: 'Skyscrapers & Housing', category: 'realestate', costInr: 4_000_000, incomePerTickInr: 560_000, description: 'Build & rent houses and mega skyscrapers', accentHex: '#c084fc', x: 205, z: -116 },
  { id: 'rb_mega_mall', name: 'International Mega Mall', category: 'mall', costInr: 8_000_000, incomePerTickInr: 1_200_000, description: 'Top retail & cinema landmark earning huge ₹', accentHex: '#2dd4bf', x: 1005, z: 472 },
];

export function detectMegaCityRegion(x: number, z: number): string | null {
  for (const c of MEGA_32_EXTRA_CITIES) {
    if (
      Math.abs(x - c.centerX) <= c.width / 2 + 12 &&
      Math.abs(z - c.centerZ) <= c.depth / 2 + 12
    ) {
      return `${c.index}. ${c.name}${c.isMegaCity ? ' (Mega City)' : ''}`;
    }
  }
  for (const s of ROADSIDE_STATIONS) {
    if (Math.hypot(x - s.x, z - s.z) < 28) {
      return s.name;
    }
  }
  return null;
}

export function verifyNoFiftyTwoCityOverlap(): boolean {
  const boxes = ALL_FIFTY_TWO_CITIES.map((c) => ({
    id: c.id,
    minX: c.centerX - c.width / 2,
    maxX: c.centerX + c.width / 2,
    minZ: c.centerZ - c.depth / 2,
    maxZ: c.centerZ + c.depth / 2,
  }));
  for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i];
    if (a.maxX > GRAND_RIVER.minX && a.minX < GRAND_RIVER.maxX) return false;
    if (
      Math.abs(a.minX) > INFINITE_WORLD_BOUNDS ||
      Math.abs(a.maxX) > INFINITE_WORLD_BOUNDS ||
      Math.abs(a.minZ) > INFINITE_WORLD_BOUNDS ||
      Math.abs(a.maxZ) > INFINITE_WORLD_BOUNDS
    ) {
      return false;
    }
    for (let j = i + 1; j < boxes.length; j++) {
      const b = boxes[j];
      const ox = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX);
      const oz = Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ);
      if (ox > 0 && oz > 0) return false;
    }
  }
  return true;
}
