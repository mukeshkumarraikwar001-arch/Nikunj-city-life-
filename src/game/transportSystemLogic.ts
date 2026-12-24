// Pure, decoupled geometry, layout, collision, bridge, rail & business logic
// for 10 New Planned Cities, Grand Long Suspension Bridge, Long Railway Station & Transport Nagar

export interface Vec2 {
  x: number;
  z: number;
}

export interface AabbBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

export type CityTheme =
  | 'transport'
  | 'residential'
  | 'mandi'
  | 'textile'
  | 'tech'
  | 'steel'
  | 'port'
  | 'garden'
  | 'diamond'
  | 'township';

export interface NewCityDef {
  id: string;
  index: number; // 1..10
  name: string;
  hindiName: string;
  theme: CityTheme;
  centerX: number;
  centerZ: number;
  width: number;
  depth: number;
  accentColor: number;
  signHex: string;
  hasDepot?: boolean;
  marketRatio: number; // fraction of blocks that are market rows vs house rows
}

export interface LineBuildingSpec {
  id: string;
  cityId: string;
  name: string;
  kind: 'market' | 'house' | 'warehouse' | 'office';
  x: number; // center X
  z: number; // center Z
  w: number;
  d: number;
  h: number;
  facingDir: 1 | -1; // +1 faces +Z, -1 faces -Z
  rowIndex: number;
  colorHex: number;
  accentHex: number;
}

export interface TruckRouteDef {
  id: string;
  name: string;
  waypoints: Vec2[];
  speed: number;
  cabColor: number;
  trailerColor: number;
  variant: 'box' | 'flatbed' | 'tanker';
}

export interface TransportDockDef {
  id: string;
  name: string;
  shortName: string;
  x: number;
  z: number;
  district: 'depot' | 'market' | 'houses' | 'rail' | 'old_city';
}

export interface CargoContractDef {
  id: string;
  title: string;
  cargo: string;
  pickupId: string;
  dropoffId: string;
  basePayout: number;
  urgencyBonus: number;
  timeLimitSec: number;
}

export interface FleetTruckDef {
  id: string;
  name: string;
  cost: number;
  incomePerTick: number; // coins every 12s
  description: string;
}

export interface TruckUpgradeDef {
  id: 'engine' | 'cargo';
  name: string;
  costPerLevel: number;
  maxLevel: number;
  description: string;
}

export interface TransportBusinessState {
  activeJobId: string | null;
  jobStage: 'idle' | 'to_pickup' | 'to_dropoff';
  jobTimeLeft: number;
  ownedFleetIds: string[];
  engineLevel: number;
  cargoLevel: number;
  deliveriesCompleted: number;
  totalEarned: number;
  roadFatalities: number;
}

export interface TruckObbState {
  x: number;
  z: number;
  yaw: number; // radians, +Z local forward
  halfWidth: number;
  halfLength: number;
  speed: number; // signed m/s along forward vector
}

export interface HumanCollisionResult {
  collided: boolean;
  lethal: boolean;
  pushX: number; // corrected world X strictly outside the truck hull
  pushZ: number; // corrected world Z strictly outside the truck hull
  knockVx: number;
  knockVy: number;
  knockVz: number;
  impactSpeed: number;
  hitFromFront: boolean;
}

export const EXPANDED_WORLD_BOUNDS = 1150;

// Grand River running North-South separating Old City / Dubai from the 10 New Cities
export const GRAND_RIVER = {
  centerX: 395,
  width: 86,
  minX: 352,
  maxX: 438,
  minZ: -950,
  maxZ: 950,
};

// Grand Long Suspension Bridge spanning across the river straight on Main Boulevard (z = 0)
export const GRAND_BRIDGE = {
  startX: 315,
  endX: 475,
  length: 160,
  centerZ: 0,
  width: 22,
  halfWidth: 11,
  deckPeakY: 7.5,
  pylonXs: [358, 432] as const,
};

// Long Grand Railway Station & Mainline running parallel right next to the road bridge (z = -42)
export const LONG_RAILWAY = {
  lineZ: -42,
  trackStartX: 165,
  trackEndX: 1095,
  bridgeStartX: 332,
  bridgeEndX: 458,
  stationStartX: 500,
  stationEndX: 760,
  stationLength: 260,
  stationWidth: 36,
};

export const CONNECTOR_HIGHWAY_Z = 0;
export const CONNECTOR_START_X = 165;
export const CONNECTOR_END_X = 1100;

export const NEW_CITY_BOUNDS = {
  minX: 495,
  maxX: 1085,
  minZ: -485,
  maxZ: 405,
  centerX: 790,
  centerZ: -40,
};

/**
 * The 10 Planned New Cities across the Grand Bridge — strictly line-wise markets & houses.
 */
export const TEN_NEW_CITIES: NewCityDef[] = [
  {
    id: 'city_1_transport',
    index: 1,
    name: 'Transport Nagar',
    hindiName: 'ट्रांसपोर्ट नगर',
    theme: 'transport',
    centerX: 585,
    centerZ: -150,
    width: 150,
    depth: 126,
    accentColor: 0xf4b41a,
    signHex: '#f4b41a',
    hasDepot: true,
    marketRatio: 0.75,
  },
  {
    id: 'city_2_colony',
    index: 2,
    name: 'Model Colony',
    hindiName: 'मॉडल कॉलोनी',
    theme: 'residential',
    centerX: 585,
    centerZ: 105,
    width: 150,
    depth: 126,
    accentColor: 0x3b8f64,
    signHex: '#4ade80',
    marketRatio: 0.25,
  },
  {
    id: 'city_3_mandi',
    index: 3,
    name: 'Kisan Mandi City',
    hindiName: 'किसान मंडी',
    theme: 'mandi',
    centerX: 790,
    centerZ: -150,
    width: 150,
    depth: 126,
    accentColor: 0xd96b27,
    signHex: '#fb923c',
    marketRatio: 0.75,
  },
  {
    id: 'city_4_textile',
    index: 4,
    name: 'Textile Nagar',
    hindiName: 'टेक्सटाइल नगर',
    theme: 'textile',
    centerX: 790,
    centerZ: 105,
    width: 150,
    depth: 126,
    accentColor: 0xb84664,
    signHex: '#f472b6',
    marketRatio: 0.5,
  },
  {
    id: 'city_5_tech',
    index: 5,
    name: 'Tech Plaza City',
    hindiName: 'टेक प्लाज़ा',
    theme: 'tech',
    centerX: 995,
    centerZ: -150,
    width: 150,
    depth: 126,
    accentColor: 0x2c78a8,
    signHex: '#38bdf8',
    marketRatio: 0.5,
  },
  {
    id: 'city_6_steel',
    index: 6,
    name: 'Steel Works City',
    hindiName: 'स्टील सिटी',
    theme: 'steel',
    centerX: 995,
    centerZ: 105,
    width: 150,
    depth: 126,
    accentColor: 0x64748b,
    signHex: '#cbd5e1',
    marketRatio: 0.5,
  },
  {
    id: 'city_7_northport',
    index: 7,
    name: 'Northport Hub',
    hindiName: 'नॉर्थपोर्ट हब',
    theme: 'port',
    centerX: 585,
    centerZ: -400,
    width: 150,
    depth: 126,
    accentColor: 0x0ea5e9,
    signHex: '#7dd3fc',
    marketRatio: 0.75,
  },
  {
    id: 'city_8_greenpark',
    index: 8,
    name: 'Green Park City',
    hindiName: 'ग्रीन पार्क',
    theme: 'garden',
    centerX: 790,
    centerZ: -400,
    width: 150,
    depth: 126,
    accentColor: 0x4b8756,
    signHex: '#86efac',
    marketRatio: 0.25,
  },
  {
    id: 'city_9_diamond',
    index: 9,
    name: 'Diamond Bazaar',
    hindiName: 'डायमंड बाज़ार',
    theme: 'diamond',
    centerX: 995,
    centerZ: -400,
    width: 150,
    depth: 126,
    accentColor: 0x8b5cf6,
    signHex: '#c4b5fd',
    marketRatio: 0.75,
  },
  {
    id: 'city_10_sunrise',
    index: 10,
    name: 'Sunrise Township',
    hindiName: 'सनराइज टाउनशिप',
    theme: 'township',
    centerX: 790,
    centerZ: 320,
    width: 150,
    depth: 126,
    accentColor: 0xeab308,
    signHex: '#fde047',
    marketRatio: 0.25,
  },
];

export const TRANSPORT_DOCKS: TransportDockDef[] = [
  { id: 'depot_main', name: 'Transport Nagar Main Yard', shortName: 'Depot', x: 585, z: -222, district: 'depot' },
  { id: 'long_rail', name: 'Long Railway Junction Cargo', shortName: 'Rail Hub', x: 630, z: -12, district: 'rail' },
  { id: 'market_mandi', name: 'Kisan Mandi Wholesale Dock', shortName: 'Mandi', x: 790, z: -90, district: 'market' },
  { id: 'tech_plaza', name: 'Tech Plaza Freight Bay', shortName: 'Tech Plaza', x: 995, z: -90, district: 'market' },
  { id: 'model_colony', name: 'Model Colony Supply Stop', shortName: 'Colony', x: 585, z: 42, district: 'houses' },
  { id: 'steel_works', name: 'Steel Works Loading Gate', shortName: 'Steel City', x: 995, z: 42, district: 'market' },
  { id: 'northport', name: 'Northport Container Dock', shortName: 'Northport', x: 585, z: -332, district: 'depot' },
  { id: 'sunrise', name: 'Sunrise Township Bazaar', shortName: 'Sunrise', x: 790, z: 252, district: 'houses' },
  { id: 'old_airport', name: 'Old City · Airport Gate', shortName: 'Airport', x: 138, z: 0, district: 'old_city' },
  { id: 'old_mall', name: 'Old City · Royal Mall', shortName: 'Royal Mall', x: 18, z: 158, district: 'old_city' },
];

export const CARGO_CONTRACTS: CargoContractDef[] = [
  {
    id: 'grain_mandi',
    title: 'Grain Sacks Run',
    cargo: '20T Wheat & Rice',
    pickupId: 'depot_main',
    dropoffId: 'market_mandi',
    basePayout: 40,
    urgencyBonus: 20,
    timeLimitSec: 65,
  },
  {
    id: 'rail_express',
    title: 'Long Railway Freight',
    cargo: '24T Rail Containers',
    pickupId: 'depot_main',
    dropoffId: 'long_rail',
    basePayout: 55,
    urgencyBonus: 25,
    timeLimitSec: 70,
  },
  {
    id: 'tech_delivery',
    title: 'Tech Plaza Electronics',
    cargo: '14T Computers & TVs',
    pickupId: 'long_rail',
    dropoffId: 'tech_plaza',
    basePayout: 75,
    urgencyBonus: 30,
    timeLimitSec: 85,
  },
  {
    id: 'steel_haul',
    title: 'Steel Works Heavy Haul',
    cargo: '30T Steel Beams',
    pickupId: 'steel_works',
    dropoffId: 'northport',
    basePayout: 105,
    urgencyBonus: 40,
    timeLimitSec: 115,
  },
  {
    id: 'sunrise_colony',
    title: 'Sunrise Township Load',
    cargo: '18T Tiles & Cement',
    pickupId: 'depot_main',
    dropoffId: 'sunrise',
    basePayout: 95,
    urgencyBonus: 35,
    timeLimitSec: 110,
  },
  {
    id: 'bridge_airport',
    title: 'Grand Bridge Airport Express',
    cargo: '25T Export Cargo',
    pickupId: 'long_rail',
    dropoffId: 'old_airport',
    basePayout: 130,
    urgencyBonus: 55,
    timeLimitSec: 120,
  },
];

export const FLEET_TRUCKS: FleetTruckDef[] = [
  { id: 'fleet_tata_1', name: 'Highway Hauler #1', cost: 40, incomePerTick: 10, description: 'Transport Nagar ↔ Mandi' },
  { id: 'fleet_ashok_2', name: 'Rail Freight Semi #2', cost: 80, incomePerTick: 18, description: 'Long Railway Station run' },
  { id: 'fleet_tanker_3', name: 'Diesel Tanker #3', cost: 130, incomePerTick: 30, description: 'Grand Bridge fuel route' },
  { id: 'fleet_mega_4', name: '10-City Express #4', cost: 195, incomePerTick: 48, description: 'All 10 cities distribution' },
  { id: 'fleet_empire_5', name: 'Mega Fleet Syndicate #5', cost: 290, incomePerTick: 75, description: 'National cargo empire' },
];

export const TRUCK_UPGRADES: TruckUpgradeDef[] = [
  { id: 'engine', name: 'Turbo Diesel Engine', costPerLevel: 45, maxLevel: 4, description: '+12% truck top speed per level' },
  { id: 'cargo', name: 'Heavy Trailer Bay', costPerLevel: 55, maxLevel: 4, description: '+25% delivery payout per level' },
];

export const MARKET_NAMES = [
  'KISAN MANDI',
  'SUPER MART',
  'CLOTH HOUSE',
  'HARDWARE',
  'SPICE BAZAAR',
  'ELECTRONICS',
  'AUTO PARTS',
  'GRAIN STORE',
  'MEDICAL SHOP',
  'BAKERY HUB',
  'FURNITURE',
  'WHOLESALE',
];

const THEME_WALL_PALETTE: Record<CityTheme, number[]> = {
  transport: [0xe6a62e, 0xc25438, 0x3b6ea5],
  residential: [0xeadbc8, 0xdde6ea, 0xeddcc9],
  mandi: [0xd96b27, 0xe8b448, 0x4c8c57],
  textile: [0xb84664, 0xd65a8a, 0x7c5199],
  tech: [0x2c78a8, 0x4c8ab8, 0x38bdf8],
  steel: [0x5b6b7a, 0x475569, 0x7c8a98],
  port: [0x0e7490, 0x2c78a8, 0x3b8f64],
  garden: [0xe6ebd8, 0xdce8dc, 0xf2e6d0],
  diamond: [0x6d28d9, 0x9333ea, 0x4338ca],
  township: [0xf2e2c4, 0xe8d5c4, 0xede6d6],
};

const HOUSE_COLORS = [0xf2e6d0, 0xead7c3, 0xdde6ea, 0xeddcc9, 0xe5e9dc, 0xf0dcd6];

/**
 * Exact smooth vertical elevation of the Grand Long Suspension Bridge deck.
 * Returns null if (x, z) is outside the bridge roadway footprint.
 */
export function sampleBridgeHeight(x: number, z: number): number | null {
  if (
    x < GRAND_BRIDGE.startX ||
    x > GRAND_BRIDGE.endX ||
    Math.abs(z - GRAND_BRIDGE.centerZ) > GRAND_BRIDGE.halfWidth
  ) {
    return null;
  }
  const u = (x - GRAND_BRIDGE.startX) / GRAND_BRIDGE.length; // 0..1
  // Smooth raised arch using sine squared profile for gentle ramp approaches
  const s = Math.sin(u * Math.PI);
  return 0.15 + s * s * GRAND_BRIDGE.deckPeakY;
}

/**
 * Generates neat, strictly line-wise (row-ordered, non-overlapping) markets and houses
 * for ALL 10 planned new cities plus Transport Nagar warehouses.
 */
export function buildAllTenCitiesLayout(): LineBuildingSpec[] {
  const specs: LineBuildingSpec[] = [];
  let globalIdx = 0;

  for (const city of TEN_NEW_CITIES) {
    const cx = city.centerX;
    const cz = city.centerZ;
    const palette = THEME_WALL_PALETTE[city.theme];

    // Inside each 150x126 city block:
    // Central cross-street along z = cz (width 14 => north band [cz-54 .. cz-12], south band [cz+12 .. cz+54])
    // Central vertical lane along x = cx (width 12 => left blocks [cx-66 .. cx-10], right blocks [cx+10 .. cx+66])
    const subBandsZ: Array<{ z: number; facing: 1 | -1; isMarket: boolean }> = [
      { z: cz - 44, facing: -1, isMarket: city.marketRatio >= 0.5 },
      { z: cz - 20, facing: 1, isMarket: city.marketRatio >= 0.25 },
      { z: cz + 20, facing: -1, isMarket: city.marketRatio >= 0.75 },
      { z: cz + 44, facing: 1, isMarket: false },
    ];
    const colRangesX: Array<[number, number]> = [
      [cx - 64, cx - 12], // 52m wide => 3 buildings in a neat straight line!
      [cx + 12, cx + 64], // 52m wide => 3 buildings in a neat straight line!
    ];

    subBandsZ.forEach((band, rowIdx) => {
      colRangesX.forEach(([x0, x1]) => {
        const count = 3;
        const gap = 2.6;
        const w = (x1 - x0 - gap * (count - 1)) / count; // ~15.6m each
        for (let s = 0; s < count; s++) {
          const bx = x0 + w / 2 + s * (w + gap);
          const isMarket = band.isMarket;
          const h = isMarket
            ? city.theme === 'tech' || city.theme === 'diamond'
              ? 12.5 + ((globalIdx + s) % 3) * 3.0
              : 7.5 + ((globalIdx + s) % 2) * 2.2
            : 6.5 + ((globalIdx + rowIdx) % 2) * 2.8;
          const colorHex = isMarket
            ? palette[(globalIdx + s) % palette.length]
            : HOUSE_COLORS[(globalIdx + s) % HOUSE_COLORS.length];

          specs.push({
            id: `${city.id}_${rowIdx}_${globalIdx}`,
            cityId: city.id,
            name: isMarket
              ? MARKET_NAMES[globalIdx % MARKET_NAMES.length]
              : `${city.name} H-${globalIdx + 1}`,
            kind: isMarket ? 'market' : 'house',
            x: Number(bx.toFixed(2)),
            z: band.z,
            w: Number(w.toFixed(2)),
            d: 14,
            h,
            facingDir: band.facing,
            rowIndex: rowIdx,
            colorHex,
            accentHex: city.accentColor,
          });
          globalIdx++;
        }
      });
    });
  }

  // Dedicated Transport Nagar Warehouses / Godowns right north of City 1 (z = -258, x = 515..655)
  const warehouseXs = [530, 585, 640];
  warehouseXs.forEach((wx, idx) => {
    specs.push({
      id: `depot_godown_${idx}`,
      cityId: 'city_1_transport',
      name: `GODOWN ${idx + 1}`,
      kind: 'warehouse',
      x: wx,
      z: -260,
      w: 44,
      d: 22,
      h: 12,
      facingDir: 1,
      rowIndex: -1,
      colorHex: idx % 2 === 0 ? 0x455a6c : 0x566a78,
      accentHex: 0xf4b41a,
    });
  });

  // Transport HQ Building
  specs.push({
    id: 'transport_hq',
    cityId: 'city_1_transport',
    name: 'TRANSPORT HQ',
    kind: 'office',
    x: 492,
    z: -222,
    w: 16,
    d: 14,
    h: 14,
    facingDir: 1,
    rowIndex: -2,
    colorHex: 0x1d4e89,
    accentHex: 0xffd24a,
  });

  return specs;
}

/**
 * Continuous AI transport truck routes covering ALL 10 new cities, Transport Nagar,
 * the Long Railway Station cargo road, AND crossing the Grand Long Suspension Bridge!
 */
export function buildTruckRoutes(): TruckRouteDef[] {
  return [
    // Route 1: Grand Bridge Express (Old City <-> Grand Bridge <-> Central Boulevard <-> Tech City)
    {
      id: 'rt_bridge_eastwest',
      name: 'Grand Bridge Express',
      speed: 19.0,
      cabColor: 0xd93829,
      trailerColor: 0xf4f6f8,
      variant: 'box',
      waypoints: [
        { x: 170, z: -4.2 },
        { x: 1085, z: -4.2 },
        { x: 1085, z: 4.2 },
        { x: 170, z: 4.2 },
      ],
    },
    // Route 2: Grand Bridge Tanker Return Loop
    {
      id: 'rt_bridge_tanker',
      name: 'Bridge Fuel Tanker',
      speed: 17.5,
      cabColor: 0x7b3fa0,
      trailerColor: 0xdce4ed,
      variant: 'tanker',
      waypoints: [
        { x: 1085, z: 4.2 },
        { x: 170, z: 4.2 },
        { x: 170, z: -4.2 },
        { x: 1085, z: -4.2 },
      ],
    },
    // Route 3: Mid-North Cities Line (Transport Nagar <-> Mandi <-> Tech Plaza)
    {
      id: 'rt_mid_north',
      name: 'Market Freight Highway',
      speed: 15.5,
      cabColor: 0x1e5ca8,
      trailerColor: 0xf2b705,
      variant: 'box',
      waypoints: [
        { x: 492, z: -222 },
        { x: 1085, z: -222 },
        { x: 1085, z: -78 },
        { x: 492, z: -78 },
      ],
    },
    // Route 4: Mid-South Cities Loop (Model Colony <-> Textile <-> Steel Works)
    {
      id: 'rt_mid_south',
      name: 'Colony Supply Loop',
      speed: 14.5,
      cabColor: 0x2b8a57,
      trailerColor: 0xe6ecf2,
      variant: 'flatbed',
      waypoints: [
        { x: 492, z: 30 },
        { x: 1085, z: 30 },
        { x: 1085, z: 185 },
        { x: 492, z: 185 },
      ],
    },
    // Route 5: North 3-City Express (Northport <-> Green Park <-> Diamond Bazaar)
    {
      id: 'rt_north_cities',
      name: 'Northport Express',
      speed: 16.5,
      cabColor: 0xf28f16,
      trailerColor: 0x3b4858,
      variant: 'tanker',
      waypoints: [
        { x: 492, z: -475 },
        { x: 1085, z: -475 },
        { x: 1085, z: -322 },
        { x: 492, z: -322 },
      ],
    },
    // Route 6: City 10 Sunrise Township Loop
    {
      id: 'rt_sunrise_loop',
      name: 'Sunrise Township Freight',
      speed: 14.0,
      cabColor: 0xf2b705,
      trailerColor: 0xf8f9fb,
      variant: 'box',
      waypoints: [
        { x: 688, z: 185 },
        { x: 892, z: 185 },
        { x: 892, z: 398 },
        { x: 688, z: 398 },
      ],
    },
    // Route 7: West Spine North-South (Transport Nagar <-> Northport <-> Model Colony)
    {
      id: 'rt_spine_west',
      name: 'West Freight Spine',
      speed: 15.0,
      cabColor: 0xc9302c,
      trailerColor: 0xd9e1ea,
      variant: 'flatbed',
      waypoints: [
        { x: 486, z: -475 },
        { x: 486, z: 185 },
        { x: 496, z: 185 },
        { x: 496, z: -475 },
      ],
    },
    // Route 8: Center Spine (Mandi <-> Green Park <-> Textile <-> Sunrise)
    {
      id: 'rt_spine_mid',
      name: 'Central Spine Semi',
      speed: 16.0,
      cabColor: 0x1c7a85,
      trailerColor: 0xf4b41a,
      variant: 'box',
      waypoints: [
        { x: 686, z: -475 },
        { x: 686, z: 398 },
        { x: 696, z: 398 },
        { x: 696, z: -475 },
      ],
    },
    // Route 9: East Spine (Tech Plaza <-> Diamond <-> Steel Works)
    {
      id: 'rt_spine_east',
      name: 'East Heavy Hauler',
      speed: 16.5,
      cabColor: 0x3b6ea5,
      trailerColor: 0xf2f4f7,
      variant: 'box',
      waypoints: [
        { x: 890, z: -475 },
        { x: 890, z: 185 },
        { x: 900, z: 185 },
        { x: 900, z: -475 },
      ],
    },
    // Route 10: Far East Outer Ring
    {
      id: 'rt_far_east',
      name: 'Outer Ring Cargo',
      speed: 17.0,
      cabColor: 0x8f2d24,
      trailerColor: 0x9aa4b2,
      variant: 'flatbed',
      waypoints: [
        { x: 1082, z: -475 },
        { x: 1082, z: 185 },
        { x: 1092, z: 185 },
        { x: 1092, z: -475 },
      ],
    },
    // Route 11: Long Railway Station Cargo Feeder
    {
      id: 'rt_rail_feeder',
      name: 'Station Cargo Shuttle',
      speed: 13.0,
      cabColor: 0x4b5563,
      trailerColor: 0xfacc15,
      variant: 'box',
      waypoints: [
        { x: 500, z: -12 },
        { x: 765, z: -12 },
        { x: 765, z: -78 },
        { x: 500, z: -78 },
      ],
    },
    // Route 12: Internal City 1 Market Shuttle
    {
      id: 'rt_city1_market',
      name: 'Transport Nagar Local',
      speed: 12.0,
      cabColor: 0x0f766e,
      trailerColor: 0xe2e8f0,
      variant: 'flatbed',
      waypoints: [
        { x: 515, z: -150 },
        { x: 655, z: -150 },
        { x: 655, z: -78 },
        { x: 515, z: -78 },
      ],
    },
  ];
}

/**
 * Advances a route cursor cleanly around closed waypoints and returns interpolated position & yaw.
 */
export function advanceRoutePoint(
  waypoints: Vec2[],
  segmentIndex: number,
  t: number,
  speed: number,
  dt: number
): { segmentIndex: number; t: number; x: number; z: number; yaw: number } {
  const n = waypoints.length;
  if (n < 2) {
    const p = waypoints[0] ?? { x: 0, z: 0 };
    return { segmentIndex: 0, t: 0, x: p.x, z: p.z, yaw: 0 };
  }

  let seg = ((segmentIndex % n) + n) % n;
  let nextT = t;
  let remDist = Math.max(0, speed * dt);

  for (let guard = 0; guard < n + 4; guard++) {
    const a = waypoints[seg];
    const b = waypoints[(seg + 1) % n];
    const len = Math.max(Math.hypot(b.x - a.x, b.z - a.z), 0.001);
    const leftOnSeg = (1 - nextT) * len;
    if (remDist <= leftOnSeg) {
      nextT += remDist / len;
      break;
    }
    remDist -= leftOnSeg;
    seg = (seg + 1) % n;
    nextT = 0;
  }

  const a = waypoints[seg];
  const b = waypoints[(seg + 1) % n];
  const x = a.x + (b.x - a.x) * nextT;
  const z = a.z + (b.z - a.z) * nextT;
  const yaw = Math.atan2(b.x - a.x, b.z - a.z);
  return { segmentIndex: seg, t: nextT, x, z, yaw };
}

/**
 * Exact Oriented Bounding Box (OBB) collision resolution between a Truck and a Human (circle).
 * Guarantees ZERO clipping/teleporting inside the truck body: pushes the human cleanly outside
 * the nearest hull face. When struck above lethalSpeed, marks lethal=true with knockback arc.
 */
export function resolveTruckHumanCollision(
  truck: TruckObbState,
  humanX: number,
  humanZ: number,
  humanRadius = 0.42,
  lethalSpeed = 4.2
): HumanCollisionResult {
  const sinY = Math.sin(truck.yaw);
  const cosY = Math.cos(truck.yaw);
  const dx = humanX - truck.x;
  const dz = humanZ - truck.z;

  // Local truck coords: +localZ = front bumper, +localX = right side
  const localX = dx * cosY - dz * sinY;
  const localZ = dx * sinY + dz * cosY;

  const limitX = truck.halfWidth + humanRadius;
  const limitZ = truck.halfLength + humanRadius;

  if (Math.abs(localX) >= limitX || Math.abs(localZ) >= limitZ) {
    return {
      collided: false,
      lethal: false,
      pushX: humanX,
      pushZ: humanZ,
      knockVx: 0,
      knockVy: 0,
      knockVz: 0,
      impactSpeed: 0,
      hitFromFront: false,
    };
  }

  const penX = limitX - Math.abs(localX);
  const penZ = limitZ - Math.abs(localZ);

  const absSpeed = Math.abs(truck.speed);
  const fwdDir = truck.speed >= 0 ? 1 : -1;
  const inFrontCorridor =
    absSpeed >= lethalSpeed &&
    localZ * fwdDir > 0 &&
    Math.abs(localX) < truck.halfWidth * 0.92;

  let resolvedLocalX = localX;
  let resolvedLocalZ = localZ;
  let hitFromFront = false;

  const clearance = 0.16;
  if (inFrontCorridor || penZ <= penX) {
    const signZ = inFrontCorridor ? fwdDir : localZ >= 0 ? 1 : -1;
    resolvedLocalZ = signZ * (limitZ + clearance);
    hitFromFront = (truck.speed >= 0 && signZ === 1) || (truck.speed < 0 && signZ === -1);
  } else {
    const signX = localX >= 0 ? 1 : -1;
    resolvedLocalX = signX * (limitX + clearance);
    hitFromFront =
      Math.abs(localZ) > truck.halfLength * 0.55 &&
      Math.sign(localZ) === fwdDir;
  }

  const pushX = truck.x + resolvedLocalX * cosY + resolvedLocalZ * sinY;
  const pushZ = truck.z - resolvedLocalX * sinY + resolvedLocalZ * cosY;

  const lethal = absSpeed >= lethalSpeed && (hitFromFront || absSpeed >= lethalSpeed * 1.45);

  const fwdWorldX = sinY * fwdDir;
  const fwdWorldZ = cosY * fwdDir;
  const sideSign = localX >= 0 ? 1 : -1;
  const rightWorldX = cosY * sideSign;
  const rightWorldZ = -sinY * sideSign;

  const throwPower = lethal ? Math.min(18, Math.max(8, absSpeed * 0.95)) : Math.max(2.5, absSpeed * 0.45);
  const sidePower = hitFromFront ? throwPower * 0.42 : throwPower * 0.78;

  return {
    collided: true,
    lethal,
    pushX,
    pushZ,
    knockVx: fwdWorldX * (hitFromFront ? throwPower : throwPower * 0.35) + rightWorldX * sidePower,
    knockVy: lethal ? Math.min(6.2, 3.0 + absSpeed * 0.16) : 0,
    knockVz: fwdWorldZ * (hitFromFront ? throwPower : throwPower * 0.35) + rightWorldZ * sidePower,
    impactSpeed: absSpeed,
    hitFromFront,
  };
}

export function createInitialTransportState(): TransportBusinessState {
  return {
    activeJobId: null,
    jobStage: 'idle',
    jobTimeLeft: 0,
    ownedFleetIds: [],
    engineLevel: 0,
    cargoLevel: 0,
    deliveriesCompleted: 0,
    totalEarned: 0,
    roadFatalities: 0,
  };
}

export function computeDeliveryPayout(contract: CargoContractDef, state: TransportBusinessState, timeLeft: number): number {
  const cargoMult = 1 + state.cargoLevel * 0.25;
  const bonus = timeLeft > contract.timeLimitSec * 0.35 ? contract.urgencyBonus : Math.round(contract.urgencyBonus * 0.35);
  return Math.round((contract.basePayout + bonus) * cargoMult);
}

export function computeFleetIncomePerTick(ownedFleetIds: string[]): number {
  let sum = 0;
  for (const id of ownedFleetIds) {
    const f = FLEET_TRUCKS.find((t) => t.id === id);
    if (f) sum += f.incomePerTick;
  }
  return sum;
}

export function detectNewCityRegion(x: number, z: number): string | null {
  if (x >= GRAND_BRIDGE.startX && x <= GRAND_BRIDGE.endX && Math.abs(z) <= 20) {
    return 'Nikunj Grand Suspension Bridge';
  }
  if (x >= LONG_RAILWAY.stationStartX && x <= LONG_RAILWAY.stationEndX && Math.abs(z - LONG_RAILWAY.lineZ) <= 26) {
    return 'Long Grand Railway Junction';
  }
  if (x >= 175 && x < GRAND_BRIDGE.startX && Math.abs(z) <= 22) {
    return 'East Express Highway';
  }
  if (x >= 485 && x <= 680 && z >= -278 && z <= -212) {
    return 'Transport Nagar · Main Depot';
  }
  for (const c of TEN_NEW_CITIES) {
    if (Math.abs(x - c.centerX) <= c.width / 2 + 8 && Math.abs(z - c.centerZ) <= c.depth / 2 + 8) {
      return `${c.index}. ${c.name}`;
    }
  }
  if (x > GRAND_RIVER.maxX && x <= 1120 && Math.abs(z) <= 500) {
    return 'East 10-City Highway Grid';
  }
  return null;
}

export function verifyNoBuildingOverlap(specs: LineBuildingSpec[]): boolean {
  for (let i = 0; i < specs.length; i++) {
    const a = specs[i];
    for (let j = i + 1; j < specs.length; j++) {
      const b = specs[j];
      const overlapX = Math.abs(a.x - b.x) < (a.w + b.w) / 2;
      const overlapZ = Math.abs(a.z - b.z) < (a.d + b.d) / 2;
      if (overlapX && overlapZ) return false;
    }
  }
  return true;
}

export function getTruckSpeedMultiplier(engineLevel: number): number {
  return 1 + Math.max(0, Math.min(4, engineLevel)) * 0.12;
}
