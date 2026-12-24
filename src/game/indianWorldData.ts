export type TimeOfDayMode = 'auto' | 'day' | 'sunset' | 'night';
export type WeatherMode = 'clear' | 'rain' | 'storm';
export type WorldGameMode = 'free_roam' | 'career' | 'driving' | 'pilot' | 'business' | 'city_build';

export interface ShopFoodItem {
  id: string;
  label: string;
  cost: number;
  healHp: number;
}

export interface OutfitItem {
  id: string;
  label: string;
  cost: number;
  jacketHex: number;
  pantsHex: number;
  trimHex: number;
  swatch: string;
}

export interface ShowroomVehicle {
  id: string;
  name: string;
  kind: 'car' | 'bike' | 'plane' | 'helicopter';
  cost: number;
  colorHex: number;
  speedMult: number;
}

export interface BusinessProperty {
  id: string;
  name: string;
  cost: number;
  incomePerTick: number; // virtual coins earned every 10 seconds
  description: string;
}

export interface BuildableStructure {
  id: string;
  name: string;
  cost: number;
  height: number;
  width: number;
  colorHex: number;
}

export const WORLD_MODES: Array<{ id: WorldGameMode; label: string; desc: string }> = [
  { id: 'free_roam', label: 'Free Roam', desc: 'Explore cities, deserts, beaches & mountains freely' },
  { id: 'career', label: 'Career Mode', desc: 'Build wealth, earn rewards & become a tycoon' },
  { id: 'driving', label: 'Driving Mode', desc: 'Spawn supercar on highway & cruise fast' },
  { id: 'pilot', label: 'Pilot Mode', desc: 'Take off immediately in plane or helicopter' },
  { id: 'business', label: 'Business Mode', desc: 'Buy hotels, malls, shops & aviation empire' },
  { id: 'city_build', label: 'City Build', desc: 'Place your own 3D skyscrapers anywhere' },
];

export const FOOD_ITEMS: ShopFoodItem[] = [
  { id: 'meal', label: 'Royal Thali Meal', cost: 2, healHp: 50 },
  { id: 'cake', label: 'Celebration Cake', cost: 3, healHp: 75 },
  { id: 'pastry', label: 'Chocolate Pastry', cost: 1, healHp: 30 },
  { id: 'water', label: 'Bottled Water', cost: 1, healHp: 40 },
];

export const OUTFIT_ITEMS: OutfitItem[] = [
  { id: 'classic', label: 'Metro Teal', cost: 0, jacketHex: 0x1e5c6b, pantsHex: 0x262c34, trimHex: 0xf0b43c, swatch: '#1e5c6b' },
  { id: 'royal', label: 'Royal Gold', cost: 5, jacketHex: 0x8c1f28, pantsHex: 0x1b1e24, trimHex: 0xffd24a, swatch: '#8c1f28' },
  { id: 'pilot', label: 'Sky Captain', cost: 8, jacketHex: 0x182b47, pantsHex: 0x1c2530, trimHex: 0x7dd3fc, swatch: '#182b47' },
  { id: 'desert', label: 'Desert Nomad', cost: 6, jacketHex: 0xc29248, pantsHex: 0x4b3b2c, trimHex: 0xf4efe6, swatch: '#c29248' },
  { id: 'street', label: 'Neon Crimson', cost: 10, jacketHex: 0xd93829, pantsHex: 0x14181e, trimHex: 0xffffff, swatch: '#d93829' },
];

export const SHOWROOM_VEHICLES: ShowroomVehicle[] = [
  { id: 'gwagon', name: 'Mercedes-Benz G-Wagon', kind: 'car', cost: 0, colorHex: 0x181d24, speedMult: 1.24 },
  { id: 'bmw_m4', name: 'BMW M4 Competition', kind: 'car', cost: 0, colorHex: 0x1d5fa8, speedMult: 1.32 },
  { id: 'lambo', name: 'Lamborghini Aventador', kind: 'car', cost: 0, colorHex: 0xffc824, speedMult: 1.52 },
  { id: 'ferrari', name: 'Ferrari F8 Tributo', kind: 'car', cost: 0, colorHex: 0xd9261c, speedMult: 1.5 },
  { id: 'rolls', name: 'Rolls-Royce Phantom', kind: 'car', cost: 0, colorHex: 0xf1f5f9, speedMult: 1.18 },
  { id: 'city_bus', name: 'Nikunj Express Bus', kind: 'car', cost: 0, colorHex: 0x0ea5e9, speedMult: 1.02 },
  { id: 'jcb_exc', name: 'JCB Excavator', kind: 'car', cost: 0, colorHex: 0xeab308, speedMult: 0.85 },
  { id: 'apex_bike', name: 'Apex 1000R Bike', kind: 'bike', cost: 0, colorHex: 0xd93829, speedMult: 1.42 },
  { id: 'sky_jet', name: 'SkyWing Plane', kind: 'plane', cost: 0, colorHex: 0xe6ecf2, speedMult: 1.18 },
  { id: 'sky_heli', name: 'Police / Army Heli', kind: 'helicopter', cost: 0, colorHex: 0x1d4e89, speedMult: 1.12 },
];

export const BUSINESS_PROPERTIES: BusinessProperty[] = [
  { id: 'shop', name: 'City Retail Shop', cost: 10, incomePerTick: 2, description: 'Steady market income' },
  { id: 'showroom_biz', name: 'Luxury Car Showroom', cost: 22, incomePerTick: 5, description: 'Supercars, bikes & bicycles' },
  { id: 'construction_co', name: 'Construction Company', cost: 28, incomePerTick: 6, description: 'JCB & highway builder firm' },
  { id: 'restaurant', name: 'Hotel & Restaurant', cost: 30, incomePerTick: 7, description: 'Luxury dining & suites' },
  { id: 'transport_co', name: 'Truck Transport Co.', cost: 35, incomePerTick: 9, description: '20-city freight network' },
  { id: 'mall', name: 'Royal Shopping Mall', cost: 50, incomePerTick: 12, description: 'Massive retail hub' },
  { id: 'aviation', name: 'Airport Transport Co.', cost: 75, incomePerTick: 18, description: 'Global flight empire' },
  { id: 'real_estate', name: 'Real Estate Empire', cost: 90, incomePerTick: 22, description: 'Towers across 20 cities' },
];

export const BUILDABLE_STRUCTURES: BuildableStructure[] = [
  { id: 'villa', name: 'Modern Villa', cost: 8, height: 10, width: 12, colorHex: 0xe6dac4 },
  { id: 'hotel_tower', name: 'Boutique Hotel', cost: 15, height: 28, width: 14, colorHex: 0xc24838 },
  { id: 'glass_tower', name: 'Glass Skyscraper', cost: 25, height: 56, width: 16, colorHex: 0x3b7cb3 },
  { id: 'gold_spire', name: 'Royal Gold Spire', cost: 40, height: 84, width: 18, colorHex: 0xdba948 },
];

export interface GunItem {
  id: string;
  name: string;
  cost: number;
  damage: number;
  boltSpeed: number;
  pellets: number;
  description: string;
}

export const GUN_CATALOG: GunItem[] = [
  { id: 'pistol', name: 'City Pistol 9mm', cost: 15, damage: 1, boltSpeed: 38, pellets: 1, description: 'Reliable starter sidearm' },
  { id: 'smg', name: 'Rapid SMG', cost: 35, damage: 1, boltSpeed: 44, pellets: 2, description: 'Double burst fire rate' },
  { id: 'shotgun', name: 'Power Shotgun', cost: 55, damage: 2, boltSpeed: 34, pellets: 3, description: 'Wide 3-pellet blast' },
  { id: 'rifle', name: 'Tactical Rifle', cost: 85, damage: 3, boltSpeed: 52, pellets: 1, description: 'High-power long range' },
  { id: 'sniper', name: 'Eagle Sniper', cost: 120, damage: 5, boltSpeed: 68, pellets: 1, description: 'Extreme precision shot' },
];

export interface CityMission {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
}

export const CITY_MISSIONS: CityMission[] = [
  { id: 'm_coins_5', title: 'First Fortune', description: 'Collect 5 coins on the streets', rewardCoins: 15 },
  { id: 'm_bank_deposit', title: 'Smart Saver', description: 'Deposit money into INDIAN BANK', rewardCoins: 20 },
  { id: 'm_buy_gun', title: 'Armed & Ready', description: 'Buy any gun from the Gun Shop', rewardCoins: 25 },
  { id: 'm_drive_car', title: 'City Driver', description: 'Drive a Sports Car or Bike', rewardCoins: 20 },
  { id: 'm_visit_station', title: 'Rail Traveler', description: 'Visit Grand Railway Junction', rewardCoins: 25 },
  { id: 'm_fly_air', title: 'Sky Captain', description: 'Fly a Plane or Helicopter', rewardCoins: 30 },
  { id: 'm_explore_biome', title: 'World Explorer', description: 'Visit Desert, Beach, or Village', rewardCoins: 35 },
  { id: 'm_buy_biz', title: 'City Tycoon', description: 'Buy a Business or Build a Tower', rewardCoins: 50 },
];
