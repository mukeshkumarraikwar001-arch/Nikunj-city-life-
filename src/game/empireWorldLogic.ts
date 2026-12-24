// Pure data & spatial math for Cities 11-20 (total 20 cities!),
// the 240m NIKUNJ CITY skyscraper, Police HQ with rooftop helipad,
// Military Base, 4 fictional frontier borders, luxury/heavy vehicle catalog,
// fictional patrol missions, waterfall, and mountain tunnel.

import { GRAND_RIVER, TEN_NEW_CITIES, type NewCityDef } from './transportSystemLogic';
import { SHOWROOM_DEFS, STADIUM_DEFS } from './megaWorldLogic';

export interface BorderRegionDef {
  id: string;
  name: string;
  faction: string;
  inspiration: string;
  centerX: number;
  centerZ: number;
  accentHex: string;
  flagColor: number;
}

export interface PatrolMissionDef {
  id: string;
  title: string;
  regionId: string;
  description: string;
  rewardCoins: number;
  x: number;
  z: number;
}

export interface EmpireVehicleSpec {
  id: string;
  name: string;
  category: 'car' | 'bike' | 'bicycle' | 'bus' | 'truck' | 'jcb' | 'plane' | 'helicopter';
  colorHex: number;
  speedMult: number;
  cost: number;
  description: string;
}

export const NIKUNJ_TOWER = {
  name: 'NIKUNJ CITY TOWER',
  x: 205,
  z: -148,
  baseWidth: 38,
  baseDepth: 38,
  height: 240,
  bannerText: 'NIKUNJ CITY',
};

export const POLICE_HQ = {
  name: 'Nikunj Police Headquarters',
  x: -175,
  z: -165,
  width: 44,
  depth: 34,
  height: 22,
  helipadY: 22.35,
};

export const MILITARY_BASE = {
  name: 'Central Defence Airbase',
  x: -355,
  z: -390,
  width: 118,
  depth: 94,
};

export const WATERFALL_LANDMARK = {
  name: 'Silver Mist Waterfall',
  x: -390,
  z: 210,
  height: 52,
};

export const MOUNTAIN_TUNNEL = {
  name: 'Highland Highway Tunnel',
  x: -330,
  z: 680,
  length: 74,
};

/**
 * Cities 11 to 20 — completing 20 distinct, non-overlapping planned cities across the giant map!
 * Each sits cleanly outside River, Old City, Stadiums, Showrooms, and Cities 1–10.
 */
export const EXTRA_TEN_CITIES: NewCityDef[] = [
  {
    id: 'city_11_metro_west',
    index: 11,
    name: 'Metro West City',
    hindiName: 'मेट्रो वेस्ट',
    theme: 'tech',
    centerX: -200,
    centerZ: 185,
    width: 132,
    depth: 108,
    accentColor: 0x3b82f6,
    signHex: '#60a5fa',
    marketRatio: 0.5,
  },
  {
    id: 'city_12_royal_heights',
    index: 12,
    name: 'Royal Heights',
    hindiName: 'रॉयल हाइट्स',
    theme: 'diamond',
    centerX: -390,
    centerZ: 30,
    width: 132,
    depth: 108,
    accentColor: 0xa855f7,
    signHex: '#c084fc',
    marketRatio: 0.5,
  },
  {
    id: 'city_13_lakeview',
    index: 13,
    name: 'Lakeview Town',
    hindiName: 'लेकव्यू टाउन',
    theme: 'garden',
    centerX: -200,
    centerZ: 390,
    width: 132,
    depth: 108,
    accentColor: 0x22c55e,
    signHex: '#4ade80',
    marketRatio: 0.25,
  },
  {
    id: 'city_14_golden_gate',
    index: 14,
    name: 'Golden Gate City',
    hindiName: 'गोल्डन गेट',
    theme: 'township',
    centerX: 165,
    centerZ: 390,
    width: 132,
    depth: 108,
    accentColor: 0xeab308,
    signHex: '#fde047',
    marketRatio: 0.5,
  },
  {
    id: 'city_15_palm_bay',
    index: 15,
    name: 'Palm Bay City',
    hindiName: 'पाम बे सिटी',
    theme: 'port',
    centerX: -12,
    centerZ: 515,
    width: 132,
    depth: 108,
    accentColor: 0x06b6d4,
    signHex: '#22d3ee',
    marketRatio: 0.5,
  },
  {
    id: 'city_16_aero_city',
    index: 16,
    name: 'Aero City',
    hindiName: 'एयरो सिटी',
    theme: 'tech',
    centerX: 205,
    centerZ: -390,
    width: 132,
    depth: 108,
    accentColor: 0x0ea5e9,
    signHex: '#38bdf8',
    marketRatio: 0.75,
  },
  {
    id: 'city_17_emerald',
    index: 17,
    name: 'Emerald Valley',
    hindiName: 'एमराल्ड वैली',
    theme: 'garden',
    centerX: 0,
    centerZ: -440,
    width: 132,
    depth: 108,
    accentColor: 0x10b981,
    signHex: '#34d399',
    marketRatio: 0.25,
  },
  {
    id: 'city_18_silver_market',
    index: 18,
    name: 'Silver Bazaar',
    hindiName: 'सिल्वर बाज़ार',
    theme: 'mandi',
    centerX: -390,
    centerZ: 440,
    width: 132,
    depth: 108,
    accentColor: 0xf97316,
    signHex: '#fb923c',
    marketRatio: 0.75,
  },
  {
    id: 'city_19_iron_hub',
    index: 19,
    name: 'Iron Crest City',
    hindiName: 'आयरन क्रेस्ट',
    theme: 'steel',
    centerX: 215,
    centerZ: 215,
    width: 132,
    depth: 108,
    accentColor: 0x64748b,
    signHex: '#cbd5e1',
    marketRatio: 0.5,
  },
  {
    id: 'city_20_grand_horizon',
    index: 20,
    name: 'Horizon Capital',
    hindiName: 'हॉराइजन सिटी',
    theme: 'textile',
    centerX: 205,
    centerZ: -545,
    width: 132,
    depth: 108,
    accentColor: 0xe11d48,
    signHex: '#fb7185',
    marketRatio: 0.5,
  },
];

export const ALL_TWENTY_CITIES: NewCityDef[] = [...TEN_NEW_CITIES, ...EXTRA_TEN_CITIES];

/**
 * 4 Fictional International Frontier Border Regions (strictly fictional factions!).
 */
export const BORDER_REGIONS: BorderRegionDef[] = [
  {
    id: 'border_jade',
    name: 'Jade Pass Border Post',
    faction: 'Jade Federation (Fictional)',
    inspiration: 'Eastern Alpine Frontier',
    centerX: 1120,
    centerZ: -585,
    accentHex: '#ef4444',
    flagColor: 0xd93829,
  },
  {
    id: 'border_cloud',
    name: 'Cloud Peak Gate',
    faction: 'Cloud Valley Republic (Fictional)',
    inspiration: 'Highland Valley Pass',
    centerX: 310,
    centerZ: -610,
    accentHex: '#38bdf8',
    flagColor: 0x0284c7,
  },
  {
    id: 'border_snow',
    name: 'Snow Plateau Outpost',
    faction: 'Highland Monastery Pact (Fictional)',
    inspiration: 'Northern Snow Ridge',
    centerX: -195,
    centerZ: -595,
    accentHex: '#facc15',
    flagColor: 0xeab308,
  },
  {
    id: 'border_canyon',
    name: 'Iron Canyon Checkpoint',
    faction: 'Western Sands Coalition (Fictional)',
    inspiration: 'Western Canyon Border',
    centerX: -485,
    centerZ: -200,
    accentHex: '#22c55e',
    flagColor: 0x16a34a,
  },
];

export const PATROL_MISSIONS: PatrolMissionDef[] = [
  {
    id: 'patrol_jade',
    title: 'Jade Pass Reconnaissance',
    regionId: 'border_jade',
    description: 'Inspect the eastern alpine border watchtower',
    rewardCoins: 65,
    x: 1120,
    z: -585,
  },
  {
    id: 'patrol_cloud',
    title: 'Cloud Peak Convoy Check',
    regionId: 'border_cloud',
    description: 'Secure the fictional highland valley gate',
    rewardCoins: 55,
    x: 310,
    z: -610,
  },
  {
    id: 'patrol_snow',
    title: 'Snow Ridge Air Patrol',
    regionId: 'border_snow',
    description: 'Fly over the northern snow plateau outpost',
    rewardCoins: 75,
    x: -195,
    z: -595,
  },
  {
    id: 'patrol_canyon',
    title: 'Iron Canyon Perimeter',
    regionId: 'border_canyon',
    description: 'Patrol the western canyon desert border',
    rewardCoins: 60,
    x: -485,
    z: -200,
  },
];

export const EMPIRE_VEHICLES: EmpireVehicleSpec[] = [
  { id: 'gwagon', name: 'Mercedes-Benz G-Wagon', category: 'car', colorHex: 0x14181e, speedMult: 1.24, cost: 0, description: 'Luxury armored 4x4 SUV' },
  { id: 'bmw_m4', name: 'BMW M4 Competition', category: 'car', colorHex: 0x1d5fa8, speedMult: 1.32, cost: 0, description: 'Precision German sport coupe' },
  { id: 'lambo', name: 'Lamborghini Aventador', category: 'car', colorHex: 0xf4b41a, speedMult: 1.52, cost: 0, description: 'V12 exotic hypercar' },
  { id: 'ferrari', name: 'Ferrari F8 Tributo', category: 'car', colorHex: 0xd9261c, speedMult: 1.5, cost: 0, description: 'Twin-turbo Italian supercar' },
  { id: 'rolls', name: 'Rolls-Royce Phantom', category: 'car', colorHex: 0xf1f5f9, speedMult: 1.18, cost: 0, description: 'Royal luxury flagship sedan' },
  { id: 'city_bus', name: 'Nikunj Express Bus', category: 'bus', colorHex: 0x0ea5e9, speedMult: 1.02, cost: 0, description: 'Heavy passenger transit coach' },
  { id: 'jcb_exc', name: 'JCB 3DX Excavator', category: 'jcb', colorHex: 0xeab308, speedMult: 0.78, cost: 0, description: 'Construction backhoe machine' },
  { id: 'cargo_truck', name: 'Heavy Cargo Truck', category: 'truck', colorHex: 0xf4b41a, speedMult: 1.0, cost: 0, description: '18-wheel highway freight semi' },
  { id: 'superbike', name: 'Apex 1000R Superbike', category: 'bike', colorHex: 0xdc2626, speedMult: 1.44, cost: 0, description: 'High-speed racing motorcycle' },
  { id: 'mtb_cycle', name: 'Mountain Pro Bicycle', category: 'bicycle', colorHex: 0x22c55e, speedMult: 0.85, cost: 0, description: 'Off-road trail & city cycle' },
  { id: 'jet_air', name: 'Passenger SkyWing Plane', category: 'plane', colorHex: 0xeef4fa, speedMult: 1.2, cost: 0, description: 'Fly over all 20 cities' },
  { id: 'mil_heli', name: 'Military Stealth Heli', category: 'helicopter', colorHex: 0x334155, speedMult: 1.15, cost: 0, description: 'Police HQ rooftop helipad craft' },
];

export function detectEmpireRegion(x: number, z: number): string | null {
  if (Math.hypot(x - NIKUNJ_TOWER.x, z - NIKUNJ_TOWER.z) < 42) {
    return 'NIKUNJ CITY TOWER (240m)';
  }
  if (Math.abs(x - POLICE_HQ.x) <= POLICE_HQ.width / 2 + 12 && Math.abs(z - POLICE_HQ.z) <= POLICE_HQ.depth / 2 + 12) {
    return POLICE_HQ.name;
  }
  if (Math.abs(x - MILITARY_BASE.x) <= MILITARY_BASE.width / 2 + 12 && Math.abs(z - MILITARY_BASE.z) <= MILITARY_BASE.depth / 2 + 12) {
    return MILITARY_BASE.name;
  }
  if (Math.hypot(x - WATERFALL_LANDMARK.x, z - WATERFALL_LANDMARK.z) < 34) {
    return WATERFALL_LANDMARK.name;
  }
  for (const b of BORDER_REGIONS) {
    if (Math.hypot(x - b.centerX, z - b.centerZ) < 48) {
      return `${b.name} (${b.faction})`;
    }
  }
  for (const c of EXTRA_TEN_CITIES) {
    if (Math.abs(x - c.centerX) <= c.width / 2 + 8 && Math.abs(z - c.centerZ) <= c.depth / 2 + 8) {
      return `${c.index}. ${c.name}`;
    }
  }
  return null;
}

export function verifyNoEmpireOverlap(): boolean {
  const boxes: Array<{ id: string; minX: number; maxX: number; minZ: number; maxZ: number }> = [];
  for (const c of ALL_TWENTY_CITIES) {
    boxes.push({
      id: c.id,
      minX: c.centerX - c.width / 2,
      maxX: c.centerX + c.width / 2,
      minZ: c.centerZ - c.depth / 2,
      maxZ: c.centerZ + c.depth / 2,
    });
  }
  for (const s of STADIUM_DEFS) {
    boxes.push({
      id: s.id,
      minX: s.centerX - s.width / 2,
      maxX: s.centerX + s.width / 2,
      minZ: s.centerZ - s.depth / 2,
      maxZ: s.centerZ + s.depth / 2,
    });
  }
  for (const sr of SHOWROOM_DEFS) {
    boxes.push({
      id: sr.id,
      minX: sr.centerX - sr.width / 2,
      maxX: sr.centerX + sr.width / 2,
      minZ: sr.centerZ - sr.depth / 2,
      maxZ: sr.centerZ + sr.depth / 2,
    });
  }
  for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i];
    if (a.maxX > GRAND_RIVER.minX && a.minX < GRAND_RIVER.maxX) return false;
    for (let j = i + 1; j < boxes.length; j++) {
      const b = boxes[j];
      const ox = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX);
      const oz = Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ);
      if (ox > 0 && oz > 0) return false;
    }
  }
  return true;
}
