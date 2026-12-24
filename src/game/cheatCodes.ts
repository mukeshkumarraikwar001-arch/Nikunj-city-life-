export type CheatVehicleKind = 'car' | 'bike' | 'plane';

export interface CheatCodeEntry {
  code: number;
  name: string;
  kind: CheatVehicleKind;
  color: number;
  colorHex: string;
  speedBonus: number;
}

const FEATURED_CODES: Record<number, Omit<CheatCodeEntry, 'code'>> = {
  1: { name: 'Red Viper GT', kind: 'car', color: 0xd9382c, colorHex: '#d9382c', speedBonus: 1.15 },
  5: { name: 'Cobalt Fury', kind: 'car', color: 0x2563eb, colorHex: '#2563eb', speedBonus: 1.12 },
  7: { name: 'Shadow Stealth', kind: 'car', color: 0x1c2128, colorHex: '#1c2128', speedBonus: 1.2 },
  10: { name: 'Golden Lambo', kind: 'car', color: 0xe6b422, colorHex: '#e6b422', speedBonus: 1.25 },
  15: { name: 'Sunset Orange GT', kind: 'car', color: 0xea580c, colorHex: '#ea580c', speedBonus: 1.15 },
  25: { name: 'Cyber Cyan GT', kind: 'car', color: 0x06b6d4, colorHex: '#06b6d4', speedBonus: 1.22 },
  33: { name: 'Royal Purple RS', kind: 'car', color: 0x7c3aed, colorHex: '#7c3aed', speedBonus: 1.16 },
  42: { name: 'Emerald Drift', kind: 'car', color: 0x16a34a, colorHex: '#16a34a', speedBonus: 1.14 },
  50: { name: 'White Pearl Hyper', kind: 'car', color: 0xf1f5f9, colorHex: '#f1f5f9', speedBonus: 1.24 },
  55: { name: 'Nitro Red Bike', kind: 'bike', color: 0xdc2626, colorHex: '#dc2626', speedBonus: 1.25 },
  66: { name: 'Hayabusa Gold', kind: 'bike', color: 0xf59e0b, colorHex: '#f59e0b', speedBonus: 1.32 },
  77: { name: 'Ninja Green ZX', kind: 'bike', color: 0x22c55e, colorHex: '#22c55e', speedBonus: 1.3 },
  88: { name: 'Phantom R1 Blue', kind: 'bike', color: 0x0ea5e9, colorHex: '#0ea5e9', speedBonus: 1.28 },
  90: { name: 'Midnight Duke', kind: 'bike', color: 0x1e293b, colorHex: '#1e293b', speedBonus: 1.24 },
  95: { name: 'Sky Racer Plane', kind: 'plane', color: 0xf4ece0, colorHex: '#f4ece0', speedBonus: 1.1 },
  99: { name: 'Sky Flyer Plane', kind: 'plane', color: 0x38bdf8, colorHex: '#38bdf8', speedBonus: 1.2 },
  100: { name: 'VIP Royal Racer', kind: 'car', color: 0xfbbf24, colorHex: '#fbbf24', speedBonus: 1.35 },
};

const CAR_COLORS = [
  0xd9382c,
  0x2563eb,
  0x16a34a,
  0xe6b422,
  0xea580c,
  0x7c3aed,
  0x06b6d4,
  0x1c2128,
  0xf1f5f9,
  0xec4899,
];

const CAR_PREFIXES = ['Turbo', 'Street', 'Apex', 'Venom', 'Aero', 'Thunder', 'Metro', 'Storm'];
const BIKE_PREFIXES = ['Bullet', 'Pulsar', 'Ninja', 'Racer', 'Rocket', 'Drift', 'Viper', 'Flash'];

export const POPULAR_CHEAT_CODES: CheatCodeEntry[] = [1, 10, 25, 55, 66, 77, 88, 99, 100].map(
  (code) => getCheatVehicle(code)!
);

export function getCheatVehicle(rawCode: number): CheatCodeEntry | null {
  const code = Math.floor(rawCode);
  if (!Number.isFinite(code) || code < 1 || code > 100) return null;

  const featured = FEATURED_CODES[code];
  if (featured) return { code, ...featured };

  const color = CAR_COLORS[code % CAR_COLORS.length];
  const colorHex = `#${color.toString(16).padStart(6, '0')}`;

  if (code <= 50) {
    return {
      code,
      name: `${CAR_PREFIXES[code % CAR_PREFIXES.length]} GT #${code}`,
      kind: 'car',
      color,
      colorHex,
      speedBonus: 1.05 + (code % 15) * 0.012,
    };
  }
  if (code <= 90) {
    return {
      code,
      name: `${BIKE_PREFIXES[code % BIKE_PREFIXES.length]} Bike #${code}`,
      kind: 'bike',
      color,
      colorHex,
      speedBonus: 1.15 + (code % 12) * 0.012,
    };
  }
  return {
    code,
    name: `Air Cruiser #${code}`,
    kind: 'plane',
    color,
    colorHex,
    speedBonus: 1.1,
  };
}
