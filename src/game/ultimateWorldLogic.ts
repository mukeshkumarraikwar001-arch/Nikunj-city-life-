// Pure data & logic for NIKUNJ CITY Ultimate Online Multiplayer World:
// - 10 Luxury Restaurants, Resorts, Rooftop Dining & Wedding Hotels
// - 10 Purchasable Houses / Mansions / Penthouses / Farmhouses + Furniture Decor
// - 12 Extreme Vehicles (Monster Truck, Tank, G-Wagon, Lambo, Ferrari, Rolls-Royce, etc.)
// - Entertainment & Virtual-Money-Only Casino Mini-Games (NO real-money gambling)
// - 104 Structured Missions across 14 categories
// - Business Employee Scaling & Safety-Filtered Multiplayer Social Tools

export interface DiningVenueDef {
  id: string;
  name: string;
  kind: '5-Star Hotel' | 'Indian Restaurant' | 'International' | 'Rooftop' | 'Cafe' | 'Dhaba' | 'Beach Resort' | 'Pool Hotel' | 'Wedding Hotel';
  waiterName: string;
  x: number;
  z: number;
  buyPriceInr: number;
  accentHex: string;
  menu: Array<{ id: string; item: string; priceInr: number; hpRestore: number }>;
}

export const DINING_HOTELS_CATALOG: DiningVenueDef[] = [
  {
    id: 'venue_horizon_5star',
    name: 'Grand Horizon 5-Star Hotel',
    kind: '5-Star Hotel',
    waiterName: 'Arvind',
    x: -38,
    z: 20,
    buyPriceInr: 4_500_000,
    accentHex: '#e879f9',
    menu: [
      { id: 'm_h1', item: 'Royal Dinner Buffet', priceInr: 3_500, hpRestore: 100 },
      { id: 'm_h2', item: 'Executive Breakfast', priceInr: 1_200, hpRestore: 60 },
      { id: 'm_h3', item: 'Signature Mocktail Tower', priceInr: 950, hpRestore: 40 },
    ],
  },
  {
    id: 'venue_maharaja_indian',
    name: 'Maharaja Palace Indian Kitchen',
    kind: 'Indian Restaurant',
    waiterName: 'Rajesh',
    x: -24,
    z: -36,
    buyPriceInr: 1_800_000,
    accentHex: '#fb923c',
    menu: [
      { id: 'm_i1', item: 'Royal Maharaja Thali', priceInr: 850, hpRestore: 100 },
      { id: 'm_i2', item: 'Hyderabadi Dum Biryani', priceInr: 550, hpRestore: 75 },
      { id: 'm_i3', item: 'Butter Paneer & Garlic Naan', priceInr: 480, hpRestore: 70 },
    ],
  },
  {
    id: 'venue_skyline_rooftop',
    name: 'Cloud 240 Rooftop Lounge',
    kind: 'Rooftop',
    waiterName: 'Simran',
    x: 205,
    z: -116,
    buyPriceInr: 5_200_000,
    accentHex: '#38bdf8',
    menu: [
      { id: 'm_r1', item: 'Truffle Sky Pasta', priceInr: 2_100, hpRestore: 90 },
      { id: 'm_r2', item: 'Grilled Platter for Two', priceInr: 2_900, hpRestore: 100 },
    ],
  },
  {
    id: 'venue_global_bistro',
    name: 'Global Spice International Bistro',
    kind: 'International',
    waiterName: 'Lucas',
    x: 52,
    z: -24,
    buyPriceInr: 2_400_000,
    accentHex: '#4ade80',
    menu: [
      { id: 'm_g1', item: 'Tokyo Ramen Bowl', priceInr: 950, hpRestore: 80 },
      { id: 'm_g2', item: 'Wood-Fired Margherita', priceInr: 780, hpRestore: 75 },
    ],
  },
  {
    id: 'venue_highway_dhaba',
    name: 'Royal NH-1000 Highway Dhaba',
    kind: 'Dhaba',
    waiterName: 'Pappu Bhaiya',
    x: 640,
    z: 706,
    buyPriceInr: 900_000,
    accentHex: '#facc15',
    menu: [
      { id: 'm_d1', item: 'Desi Ghee Aloo Paratha', priceInr: 220, hpRestore: 85 },
      { id: 'm_d2', item: 'Kulhad Masala Chai', priceInr: 60, hpRestore: 35 },
    ],
  },
  {
    id: 'venue_brew_cafe',
    name: 'Velocity Coffee & Fast Food',
    kind: 'Cafe',
    waiterName: 'Kabir',
    x: 20,
    z: -20,
    buyPriceInr: 750_000,
    accentHex: '#fbbf24',
    menu: [
      { id: 'm_c1', item: 'Cold Caramel Brew', priceInr: 280, hpRestore: 45 },
      { id: 'm_c2', item: 'Loaded Cheese Burger', priceInr: 420, hpRestore: 80 },
    ],
  },
  {
    id: 'venue_beach_resort',
    name: 'Azure Coast Beach Resort',
    kind: 'Beach Resort',
    waiterName: 'Nisha',
    x: 235,
    z: 185,
    buyPriceInr: 6_500_000,
    accentHex: '#2dd4bf',
    menu: [
      { id: 'm_b1', item: 'Coastal Coconut Mocktail', priceInr: 550, hpRestore: 55 },
      { id: 'm_b2', item: 'Ocean Breeze Feast', priceInr: 3_200, hpRestore: 100 },
    ],
  },
  {
    id: 'venue_pool_hotel',
    name: 'Infinity Pool Oasis Hotel',
    kind: 'Pool Hotel',
    waiterName: 'Devika',
    x: 165,
    z: -215,
    buyPriceInr: 7_200_000,
    accentHex: '#60a5fa',
    menu: [
      { id: 'm_p1', item: 'Poolside Fruit Platter', priceInr: 890, hpRestore: 75 },
      { id: 'm_p2', item: 'Cabana Luxury Brunch', priceInr: 4_100, hpRestore: 100 },
    ],
  },
  {
    id: 'venue_wedding_palace',
    name: 'Shahi Royal Wedding Hotel',
    kind: 'Wedding Hotel',
    waiterName: 'Pandit Sharma',
    x: -145,
    z: 215,
    buyPriceInr: 9_800_000,
    accentHex: '#f472b6',
    menu: [
      { id: 'm_w1', item: 'Grand Banquet Thali', priceInr: 2_500, hpRestore: 100 },
      { id: 'm_w2', item: 'Kesar Jalebi & Rabri', priceInr: 450, hpRestore: 50 },
    ],
  },
];

export interface PropertyDef {
  id: string;
  name: string;
  kind: 'Small House' | 'Luxury Villa' | 'Massive Mansion' | 'Apartment' | 'Penthouse' | 'Skyscraper Flat' | 'Farmhouse' | 'Beach House' | 'Commercial';
  priceInr: number;
  garageSlots: number;
  x: number;
  z: number;
  description: string;
  accentHex: string;
}

export const PROPERTIES_CATALOG: PropertyDef[] = [
  { id: 'prop_starter_home', name: 'Oak Lane Starter House', kind: 'Small House', priceInr: 250_000, garageSlots: 1, x: -78, z: 54, description: 'Cozy pitched-roof home with driveway', accentHex: '#4ade80' },
  { id: 'prop_metro_apt', name: 'Central Plaza Apartment', kind: 'Apartment', priceInr: 650_000, garageSlots: 1, x: 48, z: 56, description: 'Modern downtown balcony residence', accentHex: '#38bdf8' },
  { id: 'prop_farmhouse', name: 'Emerald Valley Farmhouse', kind: 'Farmhouse', priceInr: 1_200_000, garageSlots: 4, x: -245, z: 115, description: 'Wide open lawn for trucks & bikes', accentHex: '#84cc16' },
  { id: 'prop_luxury_villa', name: 'Golden Crest Luxury Villa', kind: 'Luxury Villa', priceInr: 2_800_000, garageSlots: 3, x: 145, z: 68, description: 'Pool courtyard & gated veranda', accentHex: '#facc15' },
  { id: 'prop_beach_house', name: 'Sunset Wave Beach House', kind: 'Beach House', priceInr: 3_400_000, garageSlots: 2, x: 255, z: 195, description: 'Direct waterfront terrace near Goa Coast', accentHex: '#2dd4bf' },
  { id: 'prop_penthouse', name: 'Horizon Sky Penthouse', kind: 'Penthouse', priceInr: 5_500_000, garageSlots: 4, x: -115, z: -85, description: '360° glass skyline deck & private lift', accentHex: '#e879f9' },
  { id: 'prop_skyscraper_flat', name: 'NIKUNJ Tower Floor 58', kind: 'Skyscraper Flat', priceInr: 8_900_000, garageSlots: 6, x: 205, z: -116, description: 'Ultra-prestigious residence inside the 240m tower', accentHex: '#f0b43c' },
  { id: 'prop_mansion', name: 'Crown Hill Massive Mansion', kind: 'Massive Mansion', priceInr: 12_500_000, garageSlots: 8, x: 520, z: -380, description: 'Private helipad garden & 8-car showroom garage', accentHex: '#f472b6' },
  { id: 'prop_commercial', name: 'Apex Trade Commercial Plaza', kind: 'Commercial', priceInr: 9_500_000, garageSlots: 6, x: 120, z: -42, description: 'Income-generating multi-floor office complex', accentHex: '#60a5fa' },
];

export const DECOR_ITEMS_CATALOG = [
  { id: 'decor_sofa', name: 'Royal Velvet Sofa Set', priceInr: 45_000 },
  { id: 'decor_tv', name: '98" Cinema OLED Wall', priceInr: 120_000 },
  { id: 'decor_pool_table', name: 'Championship Billiards Table', priceInr: 68_000 },
  { id: 'decor_chandelier', name: 'Crystal Palace Chandelier', priceInr: 95_000 },
  { id: 'decor_aquarium', name: 'Panoramic Coral Aquarium', priceInr: 140_000 },
  { id: 'decor_arcade', name: 'Retro Racing Arcade Pod', priceInr: 85_000 },
];

export interface ExtremeVehicleDef {
  id: string;
  name: string;
  category: 'Monster' | 'Supercar' | 'Luxury SUV' | 'Bike' | 'Heavy' | 'Army' | 'Air';
  cheatCode: number;
  topSpeedKmh: number;
  accentHex: string;
}

export const EXTREME_VEHICLES_CATALOG: ExtremeVehicleDef[] = [
  { id: 'veh_monster', name: 'Titan 6x6 Monster Truck', category: 'Monster', cheatCode: 88, topSpeedKmh: 165, accentHex: '#f97316' },
  { id: 'veh_gwagon', name: 'Mercedes-Benz G-Wagon', category: 'Luxury SUV', cheatCode: 40, topSpeedKmh: 210, accentHex: '#e2e8f0' },
  { id: 'veh_lambo', name: 'Lamborghini V12 Coupe', category: 'Supercar', cheatCode: 30, topSpeedKmh: 345, accentHex: '#facc15' },
  { id: 'veh_ferrari', name: 'Ferrari Monza Spider', category: 'Supercar', cheatCode: 32, topSpeedKmh: 340, accentHex: '#ef4444' },
  { id: 'veh_rolls', name: 'Rolls-Royce Phantom', category: 'Luxury SUV', cheatCode: 34, topSpeedKmh: 250, accentHex: '#c084fc' },
  { id: 'veh_bmw', name: 'BMW M-Series GT', category: 'Supercar', cheatCode: 35, topSpeedKmh: 310, accentHex: '#38bdf8' },
  { id: 'veh_superbike', name: 'Hayabusa 1300R Superbike', category: 'Bike', cheatCode: 55, topSpeedKmh: 315, accentHex: '#4ade80' },
  { id: 'veh_truck', name: 'Heavy Cargo Freight Truck', category: 'Heavy', cheatCode: 77, topSpeedKmh: 135, accentHex: '#f59e0b' },
  { id: 'veh_jcb', name: 'JCB 3DX Excavator', category: 'Heavy', cheatCode: 66, topSpeedKmh: 65, accentHex: '#eab308' },
  { id: 'veh_bus', name: 'Metro Express Coach Bus', category: 'Heavy', cheatCode: 60, topSpeedKmh: 120, accentHex: '#2dd4bf' },
  { id: 'veh_tank', name: 'Ironclad Battle Tank (Fictional)', category: 'Army', cheatCode: 99, topSpeedKmh: 95, accentHex: '#84cc16' },
  { id: 'veh_heli', name: 'Skyhawk Military Helicopter', category: 'Air', cheatCode: 85, topSpeedKmh: 260, accentHex: '#60a5fa' },
];

export const ENTERTAINMENT_DISTRICT = {
  centerX: 165,
  centerZ: -215,
  venues: [
    { name: 'Grand Star Casino (Virtual Only)', kind: 'Virtual Card & Spin Lounge', desc: 'Play with fictional virtual ₹ only — zero real money.' },
    { name: 'Pulse Neon Nightclub', kind: 'Music Hall', desc: 'DJ stage, dance floor & strobe light show' },
    { name: 'IMAX Skyline Cinema', kind: 'Theatre', desc: 'Blockbuster movie premiere lounge' },
    { name: 'Velocity Gaming Lounge', kind: 'Esports Hub', desc: 'Racing pods & multiplayer party screens' },
  ],
};

export const MONSTER_ARENA = {
  centerX: -225,
  centerZ: 245,
  radius: 58,
};

export interface CatalogMissionDef {
  id: string;
  number: number;
  category:
    | 'Restaurant'
    | 'Hotel'
    | 'Property'
    | 'Monster Truck'
    | 'Showroom'
    | 'Airport'
    | 'Truck Cargo'
    | 'Police'
    | 'Army Rescue'
    | 'Gangster Story'
    | 'Racing'
    | 'Business'
    | 'Multiplayer'
    | 'Exploration';
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Special' | 'International';
  rewardInr: number;
  targetX: number;
  targetZ: number;
  targetName: string;
}

const MISSION_CATEGORIES: Array<{
  cat: CatalogMissionDef['category'];
  prefix: string;
  targets: Array<{ name: string; x: number; z: number }>;
}> = [
  { cat: 'Restaurant', prefix: 'Hot Express Delivery', targets: [{ name: 'Maharaja Palace', x: -24, z: -36 }, { name: 'Cloud 240 Rooftop', x: 205, z: -116 }] },
  { cat: 'Hotel', prefix: 'VIP Guest Shuttle', targets: [{ name: 'Grand Horizon Hotel', x: -38, z: 20 }, { name: 'Azure Beach Resort', x: 235, z: 185 }] },
  { cat: 'Property', prefix: 'Estate Tour & Inspection', targets: [{ name: 'Golden Crest Villa', x: 145, z: 68 }, { name: 'Crown Hill Mansion', x: 520, z: -380 }] },
  { cat: 'Monster Truck', prefix: 'Crusher Stunt Run', targets: [{ name: 'Monster Truck Arena', x: -225, z: 245 }] },
  { cat: 'Showroom', prefix: 'Luxury Supercar Transfer', targets: [{ name: 'Super Car Showroom', x: 222, z: 24 }, { name: 'East Mega Auto Plaza', x: 1005, z: 472 }] },
  { cat: 'Airport', prefix: 'International Flight Dispatch', targets: [{ name: 'Airport Terminal', x: 76, z: -38 }] },
  { cat: 'Truck Cargo', prefix: 'Heavy Freight Haul', targets: [{ name: 'Transport Nagar HQ', x: 545, z: -155 }, { name: 'Royal Highway Dhaba', x: 640, z: 706 }] },
  { cat: 'Police', prefix: 'Patrol Investigation', targets: [{ name: 'Police Headquarters', x: -175, z: -135 }, { name: 'Central Prison Gate', x: -365, z: 145 }] },
  { cat: 'Army Rescue', prefix: 'Frontier Relief Airlift', targets: [{ name: 'Defence Airbase', x: -355, z: -345 }, { name: 'Cloud Peak Gate', x: 310, z: -610 }] },
  { cat: 'Gangster Story', prefix: 'Rival Turf Intel Run', targets: [{ name: 'North Mountain Tunnel', x: 0, z: -410 }, { name: 'West Mountain Tunnel', x: -275, z: -35 }] },
  { cat: 'Racing', prefix: 'Midnight Bridge Sprint', targets: [{ name: 'Golden Suspension Bridge', x: 395, z: -95 }, { name: 'South Expressway Bridge', x: 395, z: 330 }] },
  { cat: 'Business', prefix: 'Empire Franchise Audit', targets: [{ name: 'Nikunj Mega Mall', x: 36, z: 22 }, { name: 'Shahi Wedding Hotel', x: -145, z: 215 }] },
  { cat: 'Multiplayer', prefix: 'Crew Convoy Challenge', targets: [{ name: 'Football Stadium', x: 580, z: 268 }, { name: 'Grand Star Casino Plaza', x: 165, z: -215 }] },
  { cat: 'Exploration', prefix: '52-City Horizon Recon', targets: [{ name: 'Bharat Metro', x: -1550, z: -1120 }, { name: 'Nova Infinity City', x: 1520, z: 1680 }] },
];

export const ULTIMATE_MISSIONS_100: CatalogMissionDef[] = (() => {
  const list: CatalogMissionDef[] = [];
  const difficulties: CatalogMissionDef['difficulty'][] = ['Easy', 'Medium', 'Hard', 'Special', 'International'];
  const rewards = [100_000, 200_000, 500_000, 1_000_000, 2_000_000];
  let n = 1;
  while (list.length < 105) {
    const group = MISSION_CATEGORIES[(n - 1) % MISSION_CATEGORIES.length];
    const target = group.targets[(n - 1) % group.targets.length];
    const dIdx = Math.min(4, Math.floor((n - 1) / 21));
    list.push({
      id: `ult_m_${n}`,
      number: n,
      category: group.cat,
      title: `${group.prefix} #${Math.ceil(n / MISSION_CATEGORIES.length)}`,
      difficulty: difficulties[dIdx],
      rewardInr: rewards[dIdx],
      targetX: target.x,
      targetZ: target.z,
      targetName: target.name,
    });
    n++;
  }
  return list;
})();

// Pure virtual-money-only mini-game resolver (no real-money gambling)
export function resolveVirtualCasinoSpin(
  betInr: number,
  game: 'lucky_wheel' | 'virtual_poker' | 'dice_duel',
  seed: number
): { deltaInr: number; outcomeLabel: string; won: boolean } {
  const safeBet = Math.max(100, Math.min(100_000, Math.floor(betInr)));
  const r = Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1;
  if (game === 'lucky_wheel') {
    if (r > 0.88) return { deltaInr: safeBet * 3, outcomeLabel: 'Jackpot Gold Segment (4×)!', won: true };
    if (r > 0.56) return { deltaInr: safeBet, outcomeLabel: 'Emerald Segment (2×)!', won: true };
    return { deltaInr: -safeBet, outcomeLabel: 'House Spin — Try Again', won: false };
  }
  if (game === 'virtual_poker') {
    if (r > 0.85) return { deltaInr: safeBet * 2, outcomeLabel: 'Royal Flush Hand (3×)!', won: true };
    if (r > 0.5) return { deltaInr: safeBet, outcomeLabel: 'Three of a Kind (2×)!', won: true };
    return { deltaInr: -safeBet, outcomeLabel: 'High Card — Folded', won: false };
  }
  // dice_duel
  if (r > 0.52) return { deltaInr: safeBet, outcomeLabel: 'Double Six Win (2×)!', won: true };
  return { deltaInr: -safeBet, outcomeLabel: 'Lower Roll — Try Again', won: false };
}

// Simple chat safety filter for online multiplayer messages
const BLOCKED_WORDS = ['badword', 'scam', 'hack', 'spam'];
export function sanitizeChatMessage(raw: string): string {
  let text = raw.trim().slice(0, 120);
  for (const w of BLOCKED_WORDS) {
    text = text.replace(new RegExp(w, 'gi'), '***');
  }
  return text;
}
