// Pure decoupled layout, geometry, highway 1000km math, hollow walk-in gate colliders,
// stadium definitions, showroom display inventories, and giant passenger airliner routes.

import type { AabbBox, LineBuildingSpec, Vec2 } from './transportSystemLogic';
import { GRAND_RIVER, TEN_NEW_CITIES } from './transportSystemLogic';

export type StadiumKind = 'football' | 'cricket' | 'running' | 'tennis';

export interface StadiumDef {
  id: string;
  name: string;
  kind: StadiumKind;
  centerX: number;
  centerZ: number;
  width: number;
  depth: number;
  gateWidth: number;
  accentColor: number;
  signHex: string;
  subtitle: string;
  capacityLabel: string;
}

export interface ShowroomDef {
  id: string;
  name: string;
  subtitle: string;
  centerX: number;
  centerZ: number;
  width: number;
  depth: number;
  height: number;
  gateWidth: number;
  accentHex: string;
  roofColor: number;
  floorColor: number;
  facingDir: 1 | -1; // -1 faces -Z (North), +1 faces +Z (South)
  kind: 'cars' | 'two_wheelers' | 'mega_mix';
}

export interface ShowroomVehicleSlot {
  id: string;
  showroomId: string;
  name: string;
  category: 'car' | 'bike' | 'bicycle';
  colorHex: number;
  x: number;
  z: number;
  yaw: number;
  speedMult: number;
  cost: number;
}

export interface AirlinerRouteDef {
  id: string;
  name: string;
  airline: string;
  fuselageColor: number;
  accentColor: number;
  altitude: number;
  speed: number;
  passengerCount: number;
  waypoints: Vec2[];
}

export const MEGA_WORLD_BOUNDS = 1480;

// 1000 KM GRAND EXPRESS HIGHWAY LOOP wrapping Old City, Dubai, Grand Bridge, all 10 Cities, 4 Stadiums & 3 Showrooms
export const HIGHWAY_1000KM = {
  minX: -520,
  maxX: 1220,
  minZ: -640,
  maxZ: 680,
  width: 28,
  halfWidth: 14,
  totalDisplayKm: 1000,
  bridgeDeckPeakY: 6.2,
  northBridgeZ: -640,
  southBridgeZ: 680,
  bridgeStartX: GRAND_RIVER.minX - 38,
  bridgeEndX: GRAND_RIVER.maxX + 38,
};

export const HIGHWAY_PERIMETER_METERS =
  2 * ((HIGHWAY_1000KM.maxX - HIGHWAY_1000KM.minX) + (HIGHWAY_1000KM.maxZ - HIGHWAY_1000KM.minZ));

// Exact smooth vertical elevation for the North & South 1000km Highway River Bridges
export function sampleHighwayBridgeHeight(x: number, z: number): number | null {
  const onNorth = Math.abs(z - HIGHWAY_1000KM.northBridgeZ) <= HIGHWAY_1000KM.halfWidth + 1;
  const onSouth = Math.abs(z - HIGHWAY_1000KM.southBridgeZ) <= HIGHWAY_1000KM.halfWidth + 1;
  if (!onNorth && !onSouth) return null;
  if (x < HIGHWAY_1000KM.bridgeStartX || x > HIGHWAY_1000KM.bridgeEndX) return null;
  const len = HIGHWAY_1000KM.bridgeEndX - HIGHWAY_1000KM.bridgeStartX;
  const u = (x - HIGHWAY_1000KM.bridgeStartX) / len;
  const s = Math.sin(u * Math.PI);
  return 0.14 + s * s * HIGHWAY_1000KM.bridgeDeckPeakY;
}

/**
 * Returns the distance (0..1000 KM) along the Grand 1000 KM Express Highway ring if the point is on/near the road,
 * otherwise null.
 */
export function computeHighwayKmMarker(x: number, z: number, tolerance = 24): number | null {
  const { minX, maxX, minZ, maxZ, totalDisplayKm } = HIGHWAY_1000KM;
  const W = maxX - minX;
  const H = maxZ - minZ;
  const perim = 2 * (W + H);

  const dSouth = Math.abs(z - maxZ);
  const dNorth = Math.abs(z - minZ);
  const dWest = Math.abs(x - minX);
  const dEast = Math.abs(x - maxX);

  const inX = x >= minX - tolerance && x <= maxX + tolerance;
  const inZ = z >= minZ - tolerance && z <= maxZ + tolerance;

  let sMeters: number | null = null;
  let best = tolerance;

  if (inX && dSouth <= best) {
    best = dSouth;
    const clampedX = Math.max(minX, Math.min(maxX, x));
    sMeters = clampedX - minX;
  }
  if (inZ && dEast <= best) {
    best = dEast;
    const clampedZ = Math.max(minZ, Math.min(maxZ, z));
    sMeters = W + (maxZ - clampedZ);
  }
  if (inX && dNorth <= best) {
    best = dNorth;
    const clampedX = Math.max(minX, Math.min(maxX, x));
    sMeters = W + H + (maxX - clampedX);
  }
  if (inZ && dWest <= best) {
    best = dWest;
    const clampedZ = Math.max(minZ, Math.min(maxZ, z));
    sMeters = 2 * W + H + (clampedZ - minZ);
  }

  if (sMeters === null) return null;
  return Number((((sMeters % perim) + perim) % perim / perim * totalDisplayKm).toFixed(1));
}

export function getHighwayPointAtKm(km: number): { x: number; z: number; yaw: number } {
  const { minX, maxX, minZ, maxZ, totalDisplayKm } = HIGHWAY_1000KM;
  const W = maxX - minX;
  const H = maxZ - minZ;
  const perim = 2 * (W + H);
  let s = (((km % totalDisplayKm) + totalDisplayKm) % totalDisplayKm) / totalDisplayKm * perim;

  if (s <= W) {
    return { x: minX + s, z: maxZ, yaw: Math.PI / 2 };
  }
  s -= W;
  if (s <= H) {
    return { x: maxX, z: maxZ - s, yaw: Math.PI };
  }
  s -= H;
  if (s <= W) {
    return { x: maxX - s, z: minZ, yaw: -Math.PI / 2 };
  }
  s -= W;
  return { x: minX, z: minZ + s, yaw: 0 };
}

/**
 * 4 Grand Sports Stadiums cleanly arranged in the South-East Mega Sports Complex.
 * Zero overlap with River, 10 New Cities, Showrooms, or 1000km Highway.
 */
export const STADIUM_DEFS: StadiumDef[] = [
  {
    id: 'stadium_football',
    name: 'Nikunj Football Arena',
    kind: 'football',
    centerX: 580,
    centerZ: 318,
    width: 112,
    depth: 78,
    gateWidth: 14,
    accentColor: 0x22c55e,
    signHex: '#4ade80',
    subtitle: 'FIFA TURF · 65,000 SEATS · FLOODLIGHTS',
    capacityLabel: '65,000',
  },
  {
    id: 'stadium_cricket',
    name: 'Grand Cricket Stadium',
    kind: 'cricket',
    centerX: 1005,
    centerZ: 320,
    width: 120,
    depth: 120,
    gateWidth: 16,
    accentColor: 0x3b82f6,
    signHex: '#60a5fa',
    subtitle: 'OVAL PITCH · 100,000 SEATS · NIGHT MATCH',
    capacityLabel: '100,000',
  },
  {
    id: 'stadium_running',
    name: 'Olympic Running Stadium',
    kind: 'running',
    centerX: 585,
    centerZ: 515,
    width: 124,
    depth: 82,
    gateWidth: 14,
    accentColor: 0xef4444,
    signHex: '#f87171',
    subtitle: '8-LANE 400M TRACK · ATHLETICS ARENA',
    capacityLabel: '45,000',
  },
  {
    id: 'stadium_tennis',
    name: 'Grand Slam Tennis Stadium',
    kind: 'tennis',
    centerX: 790,
    centerZ: 505,
    width: 88,
    depth: 70,
    gateWidth: 12,
    accentColor: 0x0ea5e9,
    signHex: '#38bdf8',
    subtitle: 'CENTER COURT · GRAND SLAM BOWL',
    capacityLabel: '22,000',
  },
];

/**
 * 3 Grand Walk-In Auto Showrooms packed with Cars, Motorbikes & Bicycles.
 */
export const SHOWROOM_DEFS: ShowroomDef[] = [
  {
    id: 'showroom_supercars',
    name: 'Nikunj Super Car Showroom',
    subtitle: 'SPORTS · SUV · LUXURY · DRIVE OUT',
    centerX: 222,
    centerZ: 46,
    width: 58,
    depth: 32,
    height: 9.2,
    gateWidth: 16,
    accentHex: '#f0b43c',
    roofColor: 0x1e293b,
    floorColor: 0xe6e9ee,
    facingDir: -1,
    kind: 'cars',
  },
  {
    id: 'showroom_twowheel',
    name: 'Bikes & Bicycles Showroom',
    subtitle: 'SUPERBIKES · ROAD BIKES · CYCLES',
    centerX: 292,
    centerZ: 46,
    width: 48,
    depth: 30,
    height: 8.4,
    gateWidth: 14,
    accentHex: '#38bdf8',
    roofColor: 0x0f172a,
    floorColor: 0xdde5ed,
    facingDir: -1,
    kind: 'two_wheelers',
  },
  {
    id: 'showroom_east_mega',
    name: 'East City Mega Auto Plaza',
    subtitle: 'CARS · BIKES · BICYCLES · ALL NEW',
    centerX: 1005,
    centerZ: 505,
    width: 62,
    depth: 36,
    height: 9.5,
    gateWidth: 18,
    accentHex: '#4ade80',
    roofColor: 0x142620,
    floorColor: 0xe5ece8,
    facingDir: -1,
    kind: 'mega_mix',
  },
];

export function buildShowroomVehicles(): ShowroomVehicleSlot[] {
  const slots: ShowroomVehicleSlot[] = [];

  // Showroom 1: 8 Luxury & Sports Cars
  const s1 = SHOWROOM_DEFS[0];
  const carModels: Array<{ name: string; colorHex: number; speedMult: number; cost: number }> = [
    { name: 'Crimson GT V12', colorHex: 0xd93829, speedMult: 1.38, cost: 0 },
    { name: 'Gold Hyper Coupe', colorHex: 0xf4b41a, speedMult: 1.44, cost: 0 },
    { name: 'Sapphire Muscle', colorHex: 0x1d5fa8, speedMult: 1.28, cost: 0 },
    { name: 'Emerald Roadster', colorHex: 0x1f8a5b, speedMult: 1.32, cost: 0 },
    { name: 'Pearl White Sedan', colorHex: 0xf1f5f9, speedMult: 1.15, cost: 0 },
    { name: 'Midnight Titan SUV', colorHex: 0x1e2530, speedMult: 1.14, cost: 0 },
    { name: 'Sunset Orange Apex', colorHex: 0xea580c, speedMult: 1.36, cost: 0 },
    { name: 'Violet Turbo RS', colorHex: 0x7c3aed, speedMult: 1.34, cost: 0 },
  ];
  carModels.forEach((m, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    slots.push({
      id: `sr_car_${i}`,
      showroomId: s1.id,
      name: m.name,
      category: 'car',
      colorHex: m.colorHex,
      x: s1.centerX - 18 + col * 12,
      z: s1.centerZ - 5 + row * 12,
      yaw: Math.PI, // facing out the North open gate
      speedMult: m.speedMult,
      cost: m.cost,
    });
  });

  // Showroom 2: 4 Superbikes + 4 Bicycles
  const s2 = SHOWROOM_DEFS[1];
  const bikes: Array<{ name: string; colorHex: number; speedMult: number }> = [
    { name: 'Apex 1000RR Red', colorHex: 0xdc2626, speedMult: 1.42 },
    { name: 'Ninja Emerald 900', colorHex: 0x16a34a, speedMult: 1.4 },
    { name: 'Thunder Blue 650', colorHex: 0x2563eb, speedMult: 1.32 },
    { name: 'Solar Yellow Duke', colorHex: 0xeab308, speedMult: 1.36 },
  ];
  bikes.forEach((b, i) => {
    slots.push({
      id: `sr_bike_${i}`,
      showroomId: s2.id,
      name: b.name,
      category: 'bike',
      colorHex: b.colorHex,
      x: s2.centerX - 13.5 + i * 9,
      z: s2.centerZ - 5.5,
      yaw: Math.PI,
      speedMult: b.speedMult,
      cost: 0,
    });
  });
  const bicycles: Array<{ name: string; colorHex: number; speedMult: number }> = [
    { name: 'City Cruiser Red', colorHex: 0xef4444, speedMult: 0.72 },
    { name: 'Mountain Pro Cyan', colorHex: 0x06b6d4, speedMult: 0.76 },
    { name: 'Sprint Road Yellow', colorHex: 0xfacc15, speedMult: 0.84 },
    { name: 'Eco Hero Green', colorHex: 0x22c55e, speedMult: 0.74 },
  ];
  bicycles.forEach((c, i) => {
    slots.push({
      id: `sr_cycle_${i}`,
      showroomId: s2.id,
      name: c.name,
      category: 'bicycle',
      colorHex: c.colorHex,
      x: s2.centerX - 13.5 + i * 9,
      z: s2.centerZ + 6.5,
      yaw: Math.PI,
      speedMult: c.speedMult,
      cost: 0,
    });
  });

  // Showroom 3: East City Mega Auto Plaza (Cars + Bikes + Bicycles near the 10 Cities & Stadiums)
  const s3 = SHOWROOM_DEFS[2];
  [
    { name: 'Stadium Red GT', category: 'car' as const, colorHex: 0xd93829, ox: -20, oz: -6, speedMult: 1.35 },
    { name: 'Highway Blue SUV', category: 'car' as const, colorHex: 0x1e40af, ox: -6, oz: -6, speedMult: 1.18 },
    { name: 'Gold V10 Spyder', category: 'car' as const, colorHex: 0xf59e0b, ox: 8, oz: -6, speedMult: 1.42 },
    { name: 'Silver Street Coupe', category: 'car' as const, colorHex: 0xcbd5e1, ox: 20, oz: -6, speedMult: 1.24 },
    { name: 'East Bullet Bike', category: 'bike' as const, colorHex: 0x111827, ox: -16, oz: 8, speedMult: 1.34 },
    { name: 'Sky Blue Superbike', category: 'bike' as const, colorHex: 0x0284c7, ox: -5, oz: 8, speedMult: 1.38 },
    { name: 'Aero Carbon Cycle', category: 'bicycle' as const, colorHex: 0xf97316, ox: 8, oz: 8, speedMult: 0.85 },
    { name: 'Green City Cycle', category: 'bicycle' as const, colorHex: 0x16a34a, ox: 18, oz: 8, speedMult: 0.78 },
  ].forEach((m, i) => {
    slots.push({
      id: `sr_east_${i}`,
      showroomId: s3.id,
      name: m.name,
      category: m.category,
      colorHex: m.colorHex,
      x: s3.centerX + m.ox,
      z: s3.centerZ + m.oz,
      yaw: Math.PI,
      speedMult: m.speedMult,
      cost: 0,
    });
  });

  return slots;
}

/**
 * 3 Giant Commercial Passenger Airliner Routes flying continuously across the skyline
 * well above the tallest pylons & towers.
 */
export const AIRLINER_ROUTES: AirlinerRouteDef[] = [
  {
    id: 'airliner_nikunj_01',
    name: 'Nikunj Air A380 · Flight 101',
    airline: 'NIKUNJ AIR',
    fuselageColor: 0xf4f7fb,
    accentColor: 0x1d4ed8,
    altitude: 72,
    speed: 44,
    passengerCount: 28,
    waypoints: [
      { x: -320, z: -260 },
      { x: 1080, z: -260 },
      { x: 1120, z: 380 },
      { x: -300, z: 420 },
    ],
  },
  {
    id: 'airliner_global_02',
    name: 'Global Sky 777 · Flight 204',
    airline: 'GLOBAL SKY',
    fuselageColor: 0xf8fafc,
    accentColor: 0xd93829,
    altitude: 88,
    speed: 49,
    passengerCount: 28,
    waypoints: [
      { x: 1090, z: 540 },
      { x: 1090, z: -520 },
      { x: -240, z: -500 },
      { x: -240, z: 540 },
    ],
  },
  {
    id: 'airliner_metro_03',
    name: 'Metro Express 787 · Flight 308',
    airline: 'METRO AIR',
    fuselageColor: 0xeef4fa,
    accentColor: 0xf0b43c,
    altitude: 104,
    speed: 52,
    passengerCount: 28,
    waypoints: [
      { x: 585, z: -560 },
      { x: 1120, z: 120 },
      { x: 585, z: 600 },
      { x: 40, z: 120 },
    ],
  },
];

/**
 * Generates hollow 5-segment wall colliders for ANY rectangular building leaving a wide,
 * comfortable open front gate so players walk straight inside without crashing!
 */
export function buildHollowBuildingWallColliders(
  spec: Pick<LineBuildingSpec, 'x' | 'z' | 'w' | 'd' | 'h' | 'facingDir'>,
  wallThick = 0.55,
  requestedGateWidth = 4.4
): AabbBox[] {
  const hw = spec.w / 2;
  const hd = spec.d / 2;
  const minX = spec.x - hw;
  const maxX = spec.x + hw;
  const minZ = spec.z - hd;
  const maxZ = spec.z + hd;
  const gateW = Math.min(requestedGateWidth, Math.max(2.6, spec.w - 3.6));
  const halfGate = gateW / 2;

  const frontZMin = spec.facingDir === 1 ? maxZ - wallThick : minZ;
  const frontZMax = spec.facingDir === 1 ? maxZ : minZ + wallThick;
  const backZMin = spec.facingDir === 1 ? minZ : maxZ - wallThick;
  const backZMax = spec.facingDir === 1 ? minZ + wallThick : maxZ;

  return [
    // Back wall
    { minX, maxX, minZ: backZMin, maxZ: backZMax, height: spec.h },
    // Left wall
    { minX, maxX: minX + wallThick, minZ, maxZ, height: spec.h },
    // Right wall
    { minX: maxX - wallThick, maxX, minZ, maxZ, height: spec.h },
    // Front wall left wing (leaves open center gate!)
    { minX, maxX: spec.x - halfGate, minZ: frontZMin, maxZ: frontZMax, height: spec.h },
    // Front wall right wing
    { minX: spec.x + halfGate, maxX, minZ: frontZMin, maxZ: frontZMax, height: spec.h },
  ];
}

export function detectMegaLandmarkRegion(x: number, z: number): string | null {
  for (const s of STADIUM_DEFS) {
    if (Math.abs(x - s.centerX) <= s.width / 2 + 8 && Math.abs(z - s.centerZ) <= s.depth / 2 + 8) {
      return s.name;
    }
  }
  for (const sr of SHOWROOM_DEFS) {
    if (Math.abs(x - sr.centerX) <= sr.width / 2 + 6 && Math.abs(z - sr.centerZ) <= sr.depth / 2 + 6) {
      return sr.name;
    }
  }
  const km = computeHighwayKmMarker(x, z, 22);
  if (km !== null) {
    return `1000 KM Highway · KM ${Math.round(km)}`;
  }
  return null;
}

export function findBuildingPlayerIsInside(
  x: number,
  z: number,
  buildings: LineBuildingSpec[]
): { name: string; kind: string; isNewCity: boolean } | null {
  for (const sr of SHOWROOM_DEFS) {
    if (
      Math.abs(x - sr.centerX) <= sr.width / 2 - 0.6 &&
      Math.abs(z - sr.centerZ) <= sr.depth / 2 - 0.6
    ) {
      return { name: sr.name, kind: 'showroom', isNewCity: false };
    }
  }
  for (const s of STADIUM_DEFS) {
    if (
      Math.abs(x - s.centerX) <= s.width / 2 - 2 &&
      Math.abs(z - s.centerZ) <= s.depth / 2 - 2
    ) {
      return { name: s.name, kind: 'stadium', isNewCity: false };
    }
  }
  for (const b of buildings) {
    if (
      Math.abs(x - b.x) <= b.w / 2 - 0.6 &&
      Math.abs(z - b.z) <= b.d / 2 - 0.6
    ) {
      return { name: b.name, kind: b.kind, isNewCity: true };
    }
  }
  return null;
}

export function verifyNoMegaOverlap(): boolean {
  const boxes: Array<{ id: string; minX: number; maxX: number; minZ: number; maxZ: number }> = [];

  for (const c of TEN_NEW_CITIES) {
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
    // Never overlap Grand River water channel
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
