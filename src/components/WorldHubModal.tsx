import {
  Building2,
  Car,
  CheckCircle2,
  CloudRain,
  Compass,
  Crosshair,
  Landmark,
  Moon,
  PlayCircle,
  ShoppingBag,
  Sun,
  Sunset,
  Target,
  Truck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  BUILDABLE_STRUCTURES,
  BUSINESS_PROPERTIES,
  CITY_MISSIONS,
  FOOD_ITEMS,
  GUN_CATALOG,
  OUTFIT_ITEMS,
  SHOWROOM_VEHICLES,
  WORLD_MODES,
  type BuildableStructure,
  type BusinessProperty,
  type GunItem,
  type OutfitItem,
  type ShopFoodItem,
  type ShowroomVehicle,
  type TimeOfDayMode,
  type WeatherMode,
  type WorldGameMode,
} from '../game/indianWorldData';
import {
  CARGO_CONTRACTS,
  FLEET_TRUCKS,
  GRAND_BRIDGE,
  TRUCK_UPGRADES,
  TRANSPORT_DOCKS,
} from '../game/transportSystemLogic';
import {
  HIGHWAY_1000KM,
  SHOWROOM_DEFS,
  STADIUM_DEFS,
} from '../game/megaWorldLogic';
import {
  BORDER_REGIONS,
  MILITARY_BASE,
  NIKUNJ_TOWER,
  POLICE_HQ,
  WATERFALL_LANDMARK,
} from '../game/empireWorldLogic';
import { ALL_FIFTY_TWO_CITIES } from '../game/infiniteWorldLogic';
import nikunjCityDp from '../assets/images/nikunj_city_dp_1797861053314.jpg';

export type HubTab = 'transport' | 'bank' | 'guns' | 'missions' | 'shop' | 'business' | 'modes' | 'weather';

interface WorldHubModalProps {
  open: boolean;
  initialTab?: HubTab;
  onClose: () => void;
  coins: number;
  bankBalance: number;
  ownedGuns: string[];
  equippedGunId: string | null;
  completedMissions: string[];
  hp: number;
  maxHp: number;
  currentRegion: string;
  worldMode: WorldGameMode;
  ownedBusinesses: string[];
  timeMode: TimeOfDayMode;
  weatherMode: WeatherMode;
  activeJobId: string | null;
  ownedFleetIds: string[];
  truckEngineLevel: number;
  truckCargoLevel: number;
  deliveriesCompleted: number;
  transportTotalEarned: number;
  roadFatalities: number;
  onSelectMode: (mode: WorldGameMode) => void;
  onBuyFood: (item: ShopFoodItem) => void;
  onBuyOutfit: (item: OutfitItem) => void;
  onSelectVehicle: (v: ShowroomVehicle) => void;
  onBuyBusiness: (b: BusinessProperty) => void;
  onBuildStructure: (s: BuildableStructure) => void;
  onSetTimeMode: (t: TimeOfDayMode) => void;
  onSetWeatherMode: (w: WeatherMode) => void;
  onDepositBank: (amount: number) => void;
  onWithdrawBank: (amount: number) => void;
  onBuyOrEquipGun: (gun: GunItem) => void;
  onClaimAdReward: () => void;
  onTeleport: (x: number, z: number, yaw?: number, putInTruck?: boolean) => void;
  onStartJob: (contractId: string) => void;
  onCancelJob: () => void;
  onBuyFleet: (fleetId: string) => void;
  onUpgradeTruck: (id: 'engine' | 'cargo') => void;
  onBoardFlight: (flightIndex?: number) => void;
}

export function WorldHubModal({
  open,
  initialTab = 'transport',
  onClose,
  coins,
  bankBalance,
  ownedGuns,
  equippedGunId,
  completedMissions,
  hp,
  maxHp,
  currentRegion,
  worldMode,
  ownedBusinesses,
  timeMode,
  weatherMode,
  activeJobId,
  ownedFleetIds,
  truckEngineLevel,
  truckCargoLevel,
  deliveriesCompleted,
  transportTotalEarned,
  roadFatalities,
  onSelectMode,
  onBuyFood,
  onBuyOutfit,
  onSelectVehicle,
  onBuyBusiness,
  onBuildStructure,
  onSetTimeMode,
  onSetWeatherMode,
  onDepositBank,
  onWithdrawBank,
  onBuyOrEquipGun,
  onClaimAdReward,
  onTeleport,
  onStartJob,
  onCancelJob,
  onBuyFleet,
  onUpgradeTruck,
  onBoardFlight,
}: WorldHubModalProps) {
  const [tab, setTab] = useState<HubTab>(initialTab);
  const [adTimer, setAdTimer] = useState<number>(0);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (adTimer <= 0) return;
    const id = window.setTimeout(() => {
      if (adTimer === 1) {
        setAdTimer(0);
        onClaimAdReward();
      } else {
        setAdTimer((t) => t - 1);
      }
    }, 1000);
    return () => window.clearTimeout(id);
  }, [adTimer, onClaimAdReward]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0e151d] text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <img
              src={nikunjCityDp}
              alt="Nikunj City"
              className="h-9 w-9 shrink-0 rounded-full border border-[#f0b43c]/70 object-cover shadow"
            />
            <div>
              <h2 className="font-display text-base font-bold tracking-wide text-[#f0b43c]">
                Nikunj City · Hub
              </h2>
              <p className="text-[11px] text-white/65">
                {currentRegion} · Wallet{' '}
                <span className="font-mono font-semibold text-[#f0b43c]">{coins}c</span> · Bank{' '}
                <span className="font-mono font-semibold text-[#4ade80]">{bankBalance}c</span> · HP{' '}
                {hp}/{maxHp}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Hub"
            className="rounded-lg p-1.5 text-white/65 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto border-b border-white/10 bg-[#131d27] text-xs font-medium">
          {[
            { id: 'transport' as HubTab, label: '52 Cities', icon: Truck },
            { id: 'bank' as HubTab, label: 'Bank & Ads', icon: Landmark },
            { id: 'guns' as HubTab, label: 'Guns', icon: Crosshair },
            { id: 'missions' as HubTab, label: 'Missions', icon: Target },
            { id: 'shop' as HubTab, label: 'Shop', icon: ShoppingBag },
            { id: 'business' as HubTab, label: 'Build & Biz', icon: Building2 },
            { id: 'modes' as HubTab, label: 'Modes', icon: Compass },
            { id: 'weather' as HubTab, label: 'Weather', icon: CloudRain },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex shrink-0 items-center justify-center gap-1.5 px-2.5 py-2.5 transition-colors whitespace-nowrap cursor-pointer ${
                tab === id
                  ? 'border-b-2 border-[#f0b43c] bg-[#1a2634] text-[#f0b43c]'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {tab === 'transport' && (
            <div className="space-y-4">
              {/* Live Transport Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="rounded-xl border border-[#f0b43c]/35 bg-[#16212c] p-3">
                  <div className="text-[10px] uppercase tracking-wider text-white/55">Deliveries</div>
                  <div className="mt-0.5 font-mono text-xl font-bold text-[#f0b43c]">{deliveriesCompleted}</div>
                </div>
                <div className="rounded-xl border border-[#4ade80]/35 bg-[#132920] p-3">
                  <div className="text-[10px] uppercase tracking-wider text-white/60">Fleet Trucks</div>
                  <div className="mt-0.5 font-mono text-xl font-bold text-[#4ade80]">{ownedFleetIds.length}/{FLEET_TRUCKS.length}</div>
                </div>
                <div className="rounded-xl border border-[#7dd3fc]/35 bg-[#132233] p-3">
                  <div className="text-[10px] uppercase tracking-wider text-white/60">Biz Earned</div>
                  <div className="mt-0.5 font-mono text-xl font-bold text-[#7dd3fc]">{transportTotalEarned}c</div>
                </div>
                <div className="rounded-xl border border-[#ef5a47]/35 bg-[#291717] p-3">
                  <div className="text-[10px] uppercase tracking-wider text-white/60">Accidents</div>
                  <div className="mt-0.5 font-mono text-xl font-bold text-[#ef5a47]">{roadFatalities}</div>
                </div>
              </div>

              {/* 4 Grand Sports Stadiums */}
              <div>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                  4 Grand Stadiums (Live Matches & Crowds)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {STADIUM_DEFS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        onTeleport(st.centerX, st.centerZ - st.depth / 2 + 8, 0, false);
                        onClose();
                      }}
                      className="rounded-xl border border-white/15 bg-[#16212c] px-2.5 py-2 text-left hover:border-[#4ade80]/70 hover:bg-[#1b2b38] cursor-pointer"
                    >
                      <div className="font-bold text-white truncate" style={{ color: st.signHex }}>
                        {st.name.replace(' Stadium', '').replace(' Arena', '')}
                      </div>
                      <div className="text-[10px] text-white/55 truncate">{st.capacityLabel} seats</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 1000 KM Highway, Big Passenger Flights & 3 Walk-In Showrooms */}
              <div>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                  1000 KM Highway · Passenger Flights · Showrooms
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onTeleport(HIGHWAY_1000KM.minX + 120, HIGHWAY_1000KM.maxZ, Math.PI / 2, false);
                      onClose();
                    }}
                    className="rounded-xl border border-[#4ade80]/50 bg-[#132920] px-3 py-2.5 text-left hover:bg-[#1b3a2d] cursor-pointer"
                  >
                    <div className="font-bold text-[#4ade80]">1000 KM Highway</div>
                    <div className="text-[10px] text-white/65">4-Lane Ring · River Bridges · Tunnel</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBoardFlight(0);
                      onClose();
                    }}
                    className="rounded-xl border border-[#7dd3fc]/55 bg-[#132433] px-3 py-2.5 text-left hover:bg-[#1b354a] cursor-pointer"
                  >
                    <div className="font-bold text-[#7dd3fc]">Board Big Flight</div>
                    <div className="text-[10px] text-white/65">28 Passengers Inside · Cabin View</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTeleport(NIKUNJ_TOWER.x, NIKUNJ_TOWER.z + 48, Math.PI, false);
                      onClose();
                    }}
                    className="rounded-xl border border-[#f0b43c]/55 bg-[#292112] px-3 py-2.5 text-left hover:bg-[#382d18] cursor-pointer"
                  >
                    <div className="font-bold text-[#f0b43c]">NIKUNJ CITY Tower</div>
                    <div className="text-[10px] text-white/65">240m Skyscraper · Giant LED Banner</div>
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {SHOWROOM_DEFS.map((sr) => (
                    <button
                      key={sr.id}
                      type="button"
                      onClick={() => {
                        onTeleport(sr.centerX, sr.centerZ - sr.depth / 2 - 6, 0, false);
                        onClose();
                      }}
                      className="rounded-xl border border-white/15 bg-[#16212c] px-3 py-2 text-left hover:border-[#f0b43c]/65 cursor-pointer"
                    >
                      <div className="font-semibold text-white truncate" style={{ color: sr.accentHex }}>{sr.name}</div>
                      <div className="text-[10px] text-white/55 truncate">Walk inside · Cars, Bikes & Cycles</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Major Landmarks, Police HQ, Military Base & Fictional Borders */}
              <div>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                  Bridge · Railway · Police HQ · Army · Borders
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onTeleport(GRAND_BRIDGE.startX + 18, 0, Math.PI / 2, true);
                      onClose();
                    }}
                    className="rounded-xl border border-[#f0b43c]/45 bg-[#262015] px-2.5 py-2 text-left cursor-pointer"
                  >
                    <div className="font-bold text-[#f0b43c]">Grand Bridge</div>
                    <div className="text-[10px] text-white/65">160m · In Truck</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTeleport(630, -12, Math.PI / 2, false);
                      onClose();
                    }}
                    className="rounded-xl border border-[#7dd3fc]/45 bg-[#132433] px-2.5 py-2 text-left cursor-pointer"
                  >
                    <div className="font-bold text-[#7dd3fc]">Long Railway</div>
                    <div className="text-[10px] text-white/65">260m Station</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTeleport(POLICE_HQ.x, POLICE_HQ.z + 26, Math.PI, false);
                      onClose();
                    }}
                    className="rounded-xl border border-blue-400/45 bg-[#131f33] px-2.5 py-2 text-left cursor-pointer"
                  >
                    <div className="font-bold text-blue-300">Police HQ</div>
                    <div className="text-[10px] text-white/65">Rooftop Helipad</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTeleport(MILITARY_BASE.x, MILITARY_BASE.z + 52, Math.PI, false);
                      onClose();
                    }}
                    className="rounded-xl border border-emerald-500/45 bg-[#192418] px-2.5 py-2 text-left cursor-pointer"
                  >
                    <div className="font-bold text-emerald-300">Military Base</div>
                    <div className="text-[10px] text-white/65">Airbase & Tanks</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTeleport(WATERFALL_LANDMARK.x, WATERFALL_LANDMARK.z + 18, Math.PI, false);
                      onClose();
                    }}
                    className="rounded-xl border border-white/15 bg-[#16212c] px-2.5 py-2 text-left cursor-pointer"
                  >
                    <div className="font-bold text-cyan-300">Waterfall</div>
                    <div className="text-[10px] text-white/65">Mountain Trails</div>
                  </button>
                  {BORDER_REGIONS.slice(0, 3).map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        onTeleport(b.centerX, b.centerZ + 22, Math.PI, false);
                        onClose();
                      }}
                      className="rounded-xl border border-white/15 bg-[#16212c] px-2.5 py-2 text-left cursor-pointer"
                    >
                      <div className="font-semibold truncate" style={{ color: b.accentHex }}>{b.name}</div>
                      <div className="text-[10px] text-white/55 truncate">{b.inspiration}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* All 52 Planned Cities Grid */}
              <div>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                  All 52 Huge Cities (Walk-In Gates, House Roofs & Mega Cities)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {ALL_FIFTY_TWO_CITIES.map((city) => (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => {
                        onTeleport(city.centerX, city.centerZ + city.depth / 2 - 12, Math.PI, city.hasDepot === true);
                        onClose();
                      }}
                      className={`rounded-xl border px-2.5 py-2 text-left hover:border-[#f0b43c]/65 hover:bg-[#1f2d3b] cursor-pointer ${
                        city.isMegaCity
                          ? 'border-[#38bdf8]/40 bg-[#132231]'
                          : 'border-white/12 bg-[#16212c]'
                      }`}
                    >
                      <div className="font-semibold text-white truncate" style={{ color: city.signHex }}>
                        {city.index}. {city.name}
                      </div>
                      <div className="text-[10px] text-white/55 truncate">
                        {city.hindiName}{city.isMegaCity ? ' · MEGA' : ''}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Transport Cargo Delivery Contracts */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                    Drive Truck · Cargo Delivery Contracts
                  </h3>
                  {activeJobId && (
                    <button
                      type="button"
                      onClick={onCancelJob}
                      className="text-[11px] font-semibold text-[#ef5a47] hover:underline cursor-pointer"
                    >
                      Cancel Active Job
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CARGO_CONTRACTS.map((job) => {
                    const drop = TRANSPORT_DOCKS.find((d) => d.id === job.dropoffId);
                    const isActive = activeJobId === job.id;
                    return (
                      <button
                        key={job.id}
                        type="button"
                        onClick={() => {
                          onStartJob(job.id);
                          onClose();
                        }}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left cursor-pointer ${
                          isActive
                            ? 'border-[#4ade80] bg-[#132920]'
                            : 'border-white/12 bg-[#16212c] hover:border-[#f0b43c]/65'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="font-bold text-white truncate">{job.title}</div>
                          <div className="text-[10px] text-white/60 truncate">
                            {job.cargo} → {drop?.shortName ?? job.dropoffId}
                          </div>
                        </div>
                        <span className="font-mono font-bold text-[#f0b43c] shrink-0">
                          +{job.basePayout + job.urgencyBonus}c
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Buy AI Fleet Trucks & Truck Upgrades */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                    Buy Fleet Trucks (+Income / 12s)
                  </h3>
                  <div className="space-y-1.5">
                    {FLEET_TRUCKS.map((f) => {
                      const owned = ownedFleetIds.includes(f.id);
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => onBuyFleet(f.id)}
                          disabled={owned || coins < f.cost}
                          className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left cursor-pointer ${
                            owned
                              ? 'border-[#4ade80]/50 bg-[#132920]'
                              : 'border-white/10 bg-[#16212c] hover:border-[#f0b43c]/60 disabled:opacity-45'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="font-semibold text-white truncate">{f.name}</div>
                            <div className="text-[10px] text-white/55">+{f.incomePerTick}c/12s · {f.description}</div>
                          </div>
                          <span className={`font-mono font-bold shrink-0 ${owned ? 'text-[#4ade80]' : 'text-[#f0b43c]'}`}>
                            {owned ? 'OWNED' : `${f.cost}c`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                    Truck Upgrades
                  </h3>
                  <div className="space-y-2">
                    {TRUCK_UPGRADES.map((u) => {
                      const level = u.id === 'engine' ? truckEngineLevel : truckCargoLevel;
                      const maxed = level >= u.maxLevel;
                      const nextCost = u.costPerLevel * (level + 1);
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => onUpgradeTruck(u.id)}
                          disabled={maxed || coins < nextCost}
                          className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-[#16212c] px-3 py-2.5 text-left hover:border-[#7dd3fc]/65 disabled:opacity-45 cursor-pointer"
                        >
                          <div>
                            <div className="font-semibold text-white">
                              {u.name} <span className="font-mono text-[#7dd3fc]">Lv.{level}/{u.maxLevel}</span>
                            </div>
                            <div className="text-[10px] text-white/55">{u.description}</div>
                          </div>
                          <span className="font-mono font-bold text-[#f0b43c]">
                            {maxed ? 'MAX' : `${nextCost}c`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'bank' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#f0b43c]/35 bg-[#16212c] p-4">
                  <div className="text-[11px] uppercase tracking-wider text-white/55">Wallet Cash</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[#f0b43c]">{coins}c</div>
                </div>
                <div className="rounded-xl border border-[#4ade80]/35 bg-[#132920] p-4">
                  <div className="text-[11px] uppercase tracking-wider text-white/65">
                    INDIAN BANK Balance
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[#4ade80]">{bankBalance}c</div>
                  <div className="text-[10px] text-[#4ade80]/80">+5% interest every 30s</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onDepositBank(10)}
                  disabled={coins < 1}
                  className="rounded-xl border border-[#4ade80]/50 bg-[#162922] py-2.5 font-semibold text-[#4ade80] hover:bg-[#1e382e] disabled:opacity-40 cursor-pointer"
                >
                  Deposit 10c
                </button>
                <button
                  type="button"
                  onClick={() => onWithdrawBank(10)}
                  disabled={bankBalance < 1}
                  className="rounded-xl border border-[#f0b43c]/50 bg-[#2a2315] py-2.5 font-semibold text-[#f0b43c] hover:bg-[#3a301c] disabled:opacity-40 cursor-pointer"
                >
                  Withdraw 10c
                </button>
                <button
                  type="button"
                  onClick={() => onDepositBank(coins)}
                  disabled={coins < 1}
                  className="rounded-xl border border-white/15 bg-[#16212c] py-2.5 font-semibold text-white hover:bg-[#203040] disabled:opacity-40 cursor-pointer"
                >
                  Deposit All
                </button>
                <button
                  type="button"
                  onClick={() => onWithdrawBank(bankBalance)}
                  disabled={bankBalance < 1}
                  className="rounded-xl border border-white/15 bg-[#16212c] py-2.5 font-semibold text-white hover:bg-[#203040] disabled:opacity-40 cursor-pointer"
                >
                  Withdraw All
                </button>
              </div>

              {/* Watch Rewarded Ad to Earn Free Cash */}
              <div className="rounded-2xl border border-[#7dd3fc]/45 bg-[#132233] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-[#7dd3fc]">
                      <PlayCircle className="h-4 w-4" />
                      <span>Watch Ad · Earn +25 Coins</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-white/65">
                      Quick 5-second sponsor video to top up your cash anytime!
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (adTimer === 0) setAdTimer(5);
                    }}
                    disabled={adTimer > 0}
                    className="shrink-0 rounded-xl bg-[#7dd3fc] px-4 py-2.5 font-bold text-[#0e151d] hover:bg-[#a6e1ff] disabled:opacity-75 cursor-pointer"
                  >
                    {adTimer > 0 ? `Ad playing... ${adTimer}s` : 'Watch Ad (+25c)'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'guns' && (
            <div className="space-y-2.5">
              <p className="text-[11px] text-white/65">
                Buy any gun using your Wallet Cash. Withdraw money from INDIAN BANK or watch an Ad if you need cash!
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {GUN_CATALOG.map((gun) => {
                  const owned = ownedGuns.includes(gun.id);
                  const equipped = equippedGunId === gun.id;
                  return (
                    <button
                      key={gun.id}
                      type="button"
                      onClick={() => onBuyOrEquipGun(gun)}
                      disabled={!owned && coins < gun.cost}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                        equipped
                          ? 'border-[#f0b43c] bg-[#2a2315]'
                          : owned
                          ? 'border-[#4ade80]/50 bg-[#132920]'
                          : 'border-white/10 bg-[#16212c] hover:border-[#f0b43c]/60 disabled:opacity-45'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-white">{gun.name}</div>
                        <div className="text-[10px] text-white/60">
                          {gun.description} · DMG {gun.damage} · {gun.pellets}x
                        </div>
                      </div>
                      <span
                        className={`font-mono font-bold ${
                          equipped
                            ? 'text-[#f0b43c]'
                            : owned
                            ? 'text-[#4ade80]'
                            : 'text-[#f0b43c]'
                        }`}
                      >
                        {equipped ? 'EQUIPPED' : owned ? 'EQUIP' : `${gun.cost}c`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'missions' && (
            <div className="space-y-2">
              <div className="text-[11px] text-white/60">
                Completed: <span className="font-mono text-[#4ade80]">{completedMissions.length}</span> /{' '}
                {CITY_MISSIONS.length}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CITY_MISSIONS.map((m) => {
                  const done = completedMissions.includes(m.id);
                  return (
                    <div
                      key={m.id}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-3 ${
                        done
                          ? 'border-[#4ade80]/45 bg-[#132920]'
                          : 'border-white/10 bg-[#16212c]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-1.5 font-semibold text-white">
                          {done && <CheckCircle2 className="h-3.5 w-3.5 text-[#4ade80]" />}
                          <span>{m.title}</span>
                        </div>
                        <div className="text-[10px] text-white/60">{m.description}</div>
                      </div>
                      <span className={`font-mono font-bold ${done ? 'text-[#4ade80]' : 'text-[#f0b43c]'}`}>
                        {done ? 'PAID' : `+${m.rewardCoins}c`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'shop' && (
            <>
              <div>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                  Food, Cakes & Bottled Water
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {FOOD_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onBuyFood(item)}
                      disabled={coins < item.cost}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#16212c] px-3 py-2.5 text-left hover:border-[#f0b43c]/60 disabled:opacity-45 cursor-pointer"
                    >
                      <div>
                        <div className="font-semibold text-white">{item.label}</div>
                        <div className="text-[10px] text-[#4ade80]">+{item.healHp} HP</div>
                      </div>
                      <span className="font-mono font-bold text-[#f0b43c]">{item.cost}c</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                  Clothes & Outfits
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {OUTFIT_ITEMS.map((outfit) => (
                    <button
                      key={outfit.id}
                      type="button"
                      onClick={() => onBuyOutfit(outfit)}
                      disabled={coins < outfit.cost}
                      className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#16212c] px-2.5 py-2 hover:border-[#f0b43c]/60 disabled:opacity-45 cursor-pointer"
                    >
                      <span
                        className="h-5 w-5 shrink-0 rounded-full border border-white/30"
                        style={{ backgroundColor: outfit.swatch }}
                      />
                      <div className="min-w-0 flex-1 text-left">
                        <div className="truncate font-semibold text-white">{outfit.label}</div>
                        <div className="font-mono text-[10px] text-[#f0b43c]">
                          {outfit.cost === 0 ? 'Free' : `${outfit.cost}c`}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                  Vehicle Showroom (Spawn Instantly)
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {SHOWROOM_VEHICLES.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        onSelectVehicle(v);
                        onClose();
                      }}
                      disabled={coins < v.cost}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#16212c] px-3 py-2.5 text-left hover:border-[#7dd3fc]/70 disabled:opacity-45 cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Car className="h-4 w-4 text-[#7dd3fc]" />
                        <div>
                          <div className="font-semibold text-white">{v.name}</div>
                          <div className="text-[10px] capitalize text-white/50">{v.kind}</div>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-[#f0b43c]">
                        {v.cost === 0 ? 'Drive' : `${v.cost}c`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'business' && (
            <>
              <div>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                  Buy Property & Businesses (Passive Income Every 10s)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {BUSINESS_PROPERTIES.map((b) => {
                    const owned = ownedBusinesses.includes(b.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => onBuyBusiness(b)}
                        disabled={owned || coins < b.cost}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left cursor-pointer ${
                          owned
                            ? 'border-[#4ade80]/50 bg-[#132920]'
                            : 'border-white/10 bg-[#16212c] hover:border-[#f0b43c]/60 disabled:opacity-45'
                        }`}
                      >
                        <div>
                          <div className="font-semibold text-white">{b.name}</div>
                          <div className="text-[10px] text-white/60">
                            {b.description} · +{b.incomePerTick}c/10s
                          </div>
                        </div>
                        <span className={`font-mono font-bold ${owned ? 'text-[#4ade80]' : 'text-[#f0b43c]'}`}>
                          {owned ? 'OWNED' : `${b.cost}c`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                  City Builder · Construct Right In Front of You!
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {BUILDABLE_STRUCTURES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        onBuildStructure(s);
                        onClose();
                      }}
                      disabled={coins < s.cost}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#16212c] px-3 py-2.5 text-left hover:border-[#7dd3fc]/70 disabled:opacity-45 cursor-pointer"
                    >
                      <div>
                        <div className="font-semibold text-white">{s.name}</div>
                        <div className="text-[10px] text-white/55">{s.height}m tall</div>
                      </div>
                      <span className="font-mono font-bold text-[#f0b43c]">{s.cost}c</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'modes' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {WORLD_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onSelectMode(m.id);
                    onClose();
                  }}
                  className={`rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                    worldMode === m.id
                      ? 'border-[#f0b43c] bg-[#f0b43c]/16 text-white'
                      : 'border-white/10 bg-[#16212c] hover:border-white/30'
                  }`}
                >
                  <div className="text-sm font-bold text-white">{m.label}</div>
                  <div className="mt-0.5 text-[11px] text-white/60">{m.desc}</div>
                </button>
              ))}
            </div>
          )}

          {tab === 'weather' && (
            <div className="space-y-4">
              <div>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                  Day & Night Cycle
                </h3>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'auto' as TimeOfDayMode, label: 'Auto', icon: Sun },
                    { id: 'day' as TimeOfDayMode, label: 'Day', icon: Sun },
                    { id: 'sunset' as TimeOfDayMode, label: 'Sunset', icon: Sunset },
                    { id: 'night' as TimeOfDayMode, label: 'Night', icon: Moon },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSetTimeMode(id)}
                      className={`flex flex-col items-center gap-1 rounded-xl border py-3 cursor-pointer ${
                        timeMode === id
                          ? 'border-[#f0b43c] bg-[#f0b43c]/20 text-[#f0b43c]'
                          : 'border-white/10 bg-[#16212c] text-white/75'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                  Weather & Rain Storms
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'clear' as WeatherMode, label: 'Clear Sky' },
                    { id: 'rain' as WeatherMode, label: 'Rain Shower' },
                    { id: 'storm' as WeatherMode, label: 'Thunder Storm' },
                  ].map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => onSetWeatherMode(w.id)}
                      className={`rounded-xl border py-3 font-semibold cursor-pointer ${
                        weatherMode === w.id
                          ? 'border-[#7dd3fc] bg-[#7dd3fc]/20 text-[#7dd3fc]'
                          : 'border-white/10 bg-[#16212c] text-white/75'
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
