import { useState } from 'react';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Coins,
  Map as MapIcon,
  MapPin,
  Navigation,
  Wallet,
  X,
} from 'lucide-react';
import {
  ALL_FIFTY_TWO_CITIES,
  DIFFICULTY_LABELS,
  HIGHWAY_COIN_ROUTES,
  INFINITE_WORLD_BOUNDS,
  MISSION_TYPE_LABELS,
  ROADSIDE_STATIONS,
  RUPEE_BUSINESSES,
  SHOPKEEPER_MISSIONS,
  SHOPKEEPER_NPCS,
  formatINR,
  type MissionDifficulty,
  type MissionHistoryEntry,
  type ShopMissionDef,
} from '../game/infiniteWorldLogic';

type PanelTab = 'map' | 'missions' | 'wallet' | 'history';

interface MissionMapModalProps {
  open: boolean;
  initialTab?: PanelTab;
  rupees: number;
  highwayCoins: number;
  playerX: number;
  playerZ: number;
  activeMissionId: string | null;
  activeMissionTargetX: number;
  activeMissionTargetZ: number;
  activeMissionTitle: string | null;
  completedMissionIds: string[];
  missionHistory: MissionHistoryEntry[];
  ownedRupeeBusinessIds: string[];
  onAcceptMission: (mission: ShopMissionDef) => void;
  onCancelMission: () => void;
  onBuyBusiness: (businessId: string) => void;
  onTeleport: (x: number, z: number) => void;
  onClose: () => void;
}

const WORLD_SPAN = INFINITE_WORLD_BOUNDS * 2;
const MAP_SIZE = 520;

function toSvg(x: number, z: number): [number, number] {
  const sx = ((x + INFINITE_WORLD_BOUNDS) / WORLD_SPAN) * MAP_SIZE;
  const sy = ((z + INFINITE_WORLD_BOUNDS) / WORLD_SPAN) * MAP_SIZE;
  return [sx, sy];
}

export function MissionMapModal({
  open,
  initialTab = 'map',
  rupees,
  highwayCoins,
  playerX,
  playerZ,
  activeMissionId,
  activeMissionTargetX,
  activeMissionTargetZ,
  activeMissionTitle,
  completedMissionIds,
  missionHistory,
  ownedRupeeBusinessIds,
  onAcceptMission,
  onCancelMission,
  onBuyBusiness,
  onTeleport,
  onClose,
}: MissionMapModalProps) {
  const [tab, setTab] = useState<PanelTab>(initialTab);
  const [diffFilter, setDiffFilter] = useState<'all' | MissionDifficulty>('all');

  if (!open) return null;

  const totalEarnedInr = missionHistory.reduce((acc, h) => acc + h.rewardInr, 0);
  const incomePerTick = ownedRupeeBusinessIds.reduce((sum, id) => {
    const b = RUPEE_BUSINESSES.find((x) => x.id === id);
    return sum + (b?.incomePerTickInr ?? 0);
  }, 0);

  const filteredMissions = SHOPKEEPER_MISSIONS.filter((m) =>
    diffFilter === 'all' ? true : m.difficulty === diffFilter
  );

  const [px, py] = toSvg(playerX, playerZ);
  const [tx, ty] = toSvg(activeMissionTargetX, activeMissionTargetZ);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0d141c] text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#131d28] px-4 py-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#f0b43c]">
              Nikunj City · 52 Cities Map, Missions & ₹ Wallet
            </h2>
            <p className="text-[11px] text-white/65">
              Wallet <span className="font-mono font-bold text-[#4ade80]">{formatINR(rupees)}</span> ·
              Highway Coins <span className="font-mono font-semibold text-[#facc15]">{highwayCoins}</span> ·
              Passive <span className="font-mono text-[#38bdf8]">{formatINR(incomePerTick)}/15s</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Mission Map"
            className="rounded-lg p-1.5 text-white/65 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-white/10 bg-[#111923] text-xs font-semibold">
          {[
            { id: 'map' as PanelTab, label: 'Mission Map (52 Cities)', icon: MapIcon },
            { id: 'missions' as PanelTab, label: 'Shop Missions', icon: Briefcase },
            { id: 'wallet' as PanelTab, label: '₹ Wallet & Businesses', icon: Wallet },
            { id: 'history' as PanelTab, label: 'Mission History', icon: Clock },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex flex-1 items-center justify-center gap-1.5 px-2.5 py-2.5 whitespace-nowrap transition-colors cursor-pointer ${
                tab === id
                  ? 'border-b-2 border-[#4ade80] bg-[#172532] text-[#4ade80]'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 text-xs">
          {tab === 'map' && (
            <div className="grid gap-4 md:grid-cols-[1fr_240px]">
              <div className="overflow-hidden rounded-xl border border-white/15 bg-[#09131c] p-2">
                <svg viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`} className="w-full h-auto max-h-[58vh]">
                  <rect x={0} y={0} width={MAP_SIZE} height={MAP_SIZE} fill="#0c1922" />

                  {/* Grand River */}
                  <rect
                    x={toSvg(315, 0)[0]}
                    y={0}
                    width={Math.max(6, toSvg(475, 0)[0] - toSvg(315, 0)[0])}
                    height={MAP_SIZE}
                    fill="#164e63"
                    opacity={0.7}
                  />

                  {/* Major Highway Corridors */}
                  {[
                    [[-1800, -1120], [1850, -1120]],
                    [[-1800, -1680], [1900, -1680]],
                    [[-1800, 1140], [1850, 1140]],
                    [[-1800, 1680], [1900, 1680]],
                    [[-1480, -1600], [-1480, 1600]],
                    [[1420, -1600], [1420, 1600]],
                    [[-520, -640], [1220, -640]],
                    [[-520, 680], [1220, 680]],
                    [[-520, -640], [-520, 680]],
                    [[1220, -640], [1220, 680]],
                  ].map(([a, b], i) => {
                    const [x1, y1] = toSvg(a[0], a[1]);
                    const [x2, y2] = toSvg(b[0], b[1]);
                    return (
                      <line
                        key={i}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="#475569"
                        strokeWidth={3}
                      />
                    );
                  })}

                  {/* Highway Coin Collection Routes (ONLY outside cities!) */}
                  {HIGHWAY_COIN_ROUTES.map((rt) =>
                    rt.points.slice(0, -1).map((p, idx) => {
                      const n = rt.points[idx + 1];
                      const [x1, y1] = toSvg(p.x, p.z);
                      const [x2, y2] = toSvg(n.x, n.z);
                      return (
                        <line
                          key={`${rt.id}_${idx}`}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke="#facc15"
                          strokeWidth={2}
                          strokeDasharray="4 4"
                          opacity={0.9}
                        />
                      );
                    })
                  )}

                  {/* Main City Core Box */}
                  <rect
                    x={toSvg(-140, -140)[0]}
                    y={toSvg(-140, -140)[1]}
                    width={toSvg(140, 140)[0] - toSvg(-140, -140)[0]}
                    height={toSvg(140, 140)[1] - toSvg(-140, -140)[1]}
                    fill="#f0b43c"
                    opacity={0.35}
                    stroke="#f0b43c"
                    strokeWidth={1.5}
                    className="cursor-pointer"
                    onClick={() => {
                      onTeleport(0, 14);
                      onClose();
                    }}
                  />

                  {/* All 52 Planned Cities (Clickable to teleport!) */}
                  {ALL_FIFTY_TWO_CITIES.map((city) => {
                    const [cx, cy] = toSvg(city.centerX, city.centerZ);
                    const cw = Math.max(8, (city.width / WORLD_SPAN) * MAP_SIZE);
                    const ch = Math.max(6, (city.depth / WORLD_SPAN) * MAP_SIZE);
                    return (
                      <g
                        key={city.id}
                        className="cursor-pointer"
                        onClick={() => {
                          onTeleport(city.centerX, city.centerZ + city.depth / 2 - 12);
                          onClose();
                        }}
                      >
                        <rect
                          x={cx - cw / 2}
                          y={cy - ch / 2}
                          width={cw}
                          height={ch}
                          rx={2}
                          fill={city.signHex}
                          opacity={city.isMegaCity ? 0.85 : 0.65}
                          stroke="#0f172a"
                          strokeWidth={0.8}
                        />
                        <title>{`${city.index}. ${city.name}${city.isMegaCity ? ' (MEGA CITY)' : ''}`}</title>
                      </g>
                    );
                  })}

                  {/* Roadside Petrol Pumps & Restaurants */}
                  {ROADSIDE_STATIONS.map((st) => {
                    const [sx, sy] = toSvg(st.x, st.z);
                    return (
                      <circle key={st.id} cx={sx} cy={sy} r={3.5} fill={st.accentHex}>
                        <title>{st.name}</title>
                      </circle>
                    );
                  })}

                  {/* Shopkeeper Mission NPC Markers */}
                  {SHOPKEEPER_NPCS.map((sk) => {
                    const [sx, sy] = toSvg(sk.x, sk.z);
                    return (
                      <circle
                        key={sk.id}
                        cx={sx}
                        cy={sy}
                        r={4.2}
                        fill="#38bdf8"
                        stroke="#ffffff"
                        strokeWidth={1}
                        className="cursor-pointer"
                        onClick={() => {
                          onTeleport(sk.x, sk.z + 5);
                          onClose();
                        }}
                      >
                        <title>{`${sk.buildingName} — Mission Shopkeeper`}</title>
                      </circle>
                    );
                  })}

                  {/* Active Mission Objective Target */}
                  {activeMissionId && (
                    <g>
                      <line
                        x1={px}
                        y1={py}
                        x2={tx}
                        y2={ty}
                        stroke="#facc15"
                        strokeWidth={2}
                        strokeDasharray="6 3"
                      />
                      <circle cx={tx} cy={ty} r={9} fill="#facc15" opacity={0.35} />
                      <circle cx={tx} cy={ty} r={5} fill="#facc15" stroke="#111820" strokeWidth={1.5} />
                    </g>
                  )}

                  {/* Player Position Dot */}
                  <circle cx={px} cy={py} r={5.5} fill="#ef4444" stroke="#ffffff" strokeWidth={2} />
                </svg>
              </div>

              {/* Legend & Quick Jumps */}
              <div className="space-y-3">
                <div className="rounded-xl border border-white/12 bg-[#141e29] p-3 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                    Map Legend
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-[#ef4444] border border-white" />
                    <span>Your Location</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-[#facc15]" />
                    <span>Active Mission Target</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-[#38bdf8] border border-white" />
                    <span>Shopkeeper Mission NPC</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1 w-4 bg-[#facc15]" />
                    <span>Highway Coins (Outside Cities!)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded bg-[#a78bfa]" />
                    <span>52 Cities (Click Any to Travel)</span>
                  </div>
                </div>

                {activeMissionId && (
                  <div className="rounded-xl border border-[#f0b43c]/55 bg-[#292112] p-3 space-y-2">
                    <div className="text-[10px] font-bold uppercase text-[#f0b43c]">Active Mission</div>
                    <div className="font-bold text-white">{activeMissionTitle}</div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onTeleport(activeMissionTargetX, activeMissionTargetZ + 12);
                          onClose();
                        }}
                        className="flex-1 rounded-lg bg-[#f0b43c] px-2.5 py-1.5 font-bold text-[#111820] cursor-pointer"
                      >
                        Go Near Target
                      </button>
                      <button
                        type="button"
                        onClick={onCancelMission}
                        className="rounded-lg bg-white/10 px-2.5 py-1.5 text-white/80 hover:bg-white/20 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="rounded-xl border border-white/12 bg-[#141e29] p-3 space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                    Highway Coin Routes
                  </div>
                  {HIGHWAY_COIN_ROUTES.map((rt) => (
                    <button
                      key={rt.id}
                      type="button"
                      onClick={() => {
                        onTeleport(rt.points[0].x, rt.points[0].z);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between rounded-lg bg-white/6 px-2.5 py-1.5 text-left hover:bg-white/12 cursor-pointer"
                    >
                      <span className="truncate text-[#fde047] font-medium">{rt.name}</span>
                      <Coins className="h-3.5 w-3.5 shrink-0 text-[#facc15]" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'missions' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'easy', 'medium', 'hard', 'special', 'international'] as const).map((df) => (
                  <button
                    key={df}
                    type="button"
                    onClick={() => setDiffFilter(df)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize cursor-pointer ${
                      diffFilter === df
                        ? 'bg-[#4ade80] text-[#0a1c11]'
                        : 'bg-white/10 text-white/75 hover:bg-white/18'
                    }`}
                  >
                    {df}
                  </button>
                ))}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {filteredMissions.map((m) => {
                  const diff = DIFFICULTY_LABELS[m.difficulty];
                  const isActive = activeMissionId === m.id;
                  const isDone = completedMissionIds.includes(m.id);
                  const sk = SHOPKEEPER_NPCS.find((s) => s.id === m.shopkeeperId);
                  return (
                    <div
                      key={m.id}
                      className={`rounded-xl border p-3 ${
                        isActive ? 'border-[#f0b43c] bg-[#2a2212]' : 'border-white/12 bg-[#141e29]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1">
                            <span
                              className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#0c141c]"
                              style={{ backgroundColor: diff.color }}
                            >
                              {diff.label}
                            </span>
                            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white/80">
                              {MISSION_TYPE_LABELS[m.type]}
                            </span>
                            {isDone && <CheckCircle2 className="h-3.5 w-3.5 text-[#4ade80]" />}
                          </div>
                          <h4 className="mt-1 font-bold text-white">{m.title}</h4>
                          <p className="text-[11px] text-white/60">From: {sk?.buildingName ?? 'Shop'}</p>
                          <p className="mt-0.5 text-[11px] text-[#7dd3fc] flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {m.targetName}
                          </p>
                        </div>
                        <div className="font-mono text-sm font-bold text-[#4ade80] shrink-0">
                          {formatINR(m.rewardInr)}
                        </div>
                      </div>
                      <div className="mt-2.5 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onAcceptMission(m);
                            onClose();
                          }}
                          className="flex-1 rounded-lg bg-[#22c55e] px-2.5 py-1.5 font-bold text-[#091c10] hover:bg-[#4ade80] cursor-pointer"
                        >
                          {isActive ? 'Active' : 'Accept Mission'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onAcceptMission(m);
                            onTeleport(m.targetX, m.targetZ + 14);
                            onClose();
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-white hover:bg-white/20 cursor-pointer"
                        >
                          <Navigation className="h-3 w-3" /> Go
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'wallet' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-[#4ade80]/45 bg-[#11281d] p-4">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#4ade80]/80">
                    Virtual Money Wallet
                  </div>
                  <div className="mt-1 font-mono text-2xl font-extrabold text-[#4ade80]">
                    {formatINR(rupees)}
                  </div>
                </div>
                <div className="rounded-xl border border-[#38bdf8]/40 bg-[#122230] p-4">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#7dd3fc]/80">
                    Passive Business Income
                  </div>
                  <div className="mt-1 font-mono text-2xl font-extrabold text-[#38bdf8]">
                    {formatINR(incomePerTick)}
                    <span className="text-xs font-normal text-white/60"> /15s</span>
                  </div>
                </div>
                <div className="rounded-xl border border-[#facc15]/40 bg-[#292112] p-4">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#fde047]/80">
                    Total Mission Earnings
                  </div>
                  <div className="mt-1 font-mono text-2xl font-extrabold text-[#facc15]">
                    {formatINR(totalEarnedInr)}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-white/60 flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-[#f0b43c]" />
                  Buy & Expand Businesses Using ₹ Rupees
                </h3>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {RUPEE_BUSINESSES.map((b) => {
                    const owned = ownedRupeeBusinessIds.includes(b.id);
                    const canAfford = rupees >= b.costInr;
                    return (
                      <div
                        key={b.id}
                        className={`rounded-xl border p-3 ${
                          owned ? 'border-[#4ade80]/55 bg-[#12281d]' : 'border-white/12 bg-[#141e29]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-white" style={{ color: b.accentHex }}>
                              {b.name}
                            </div>
                            <p className="text-[11px] text-white/65">{b.description}</p>
                            <div className="mt-1 text-[11px] font-mono text-[#4ade80]">
                              Earns {formatINR(b.incomePerTickInr)} / 15s
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono font-bold text-white">{formatINR(b.costInr)}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={owned || !canAfford}
                          onClick={() => onBuyBusiness(b.id)}
                          className={`mt-2.5 w-full rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer disabled:cursor-not-allowed ${
                            owned
                              ? 'bg-[#4ade80]/20 text-[#4ade80]'
                              : canAfford
                                ? 'bg-[#f0b43c] text-[#111820] hover:bg-[#f6c55c]'
                                : 'bg-white/10 text-white/40'
                          }`}
                        >
                          {owned ? 'Owned · Generating Income' : canAfford ? 'Buy Business' : 'Need More ₹'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-white/12 bg-[#141e29] p-3">
                <span>
                  Missions Completed:{' '}
                  <strong className="font-mono text-[#4ade80]">{missionHistory.length}</strong>
                </span>
                <span>
                  Total Earned:{' '}
                  <strong className="font-mono text-[#facc15]">{formatINR(totalEarnedInr)}</strong>
                </span>
              </div>

              {missionHistory.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#141e29] p-8 text-center text-white/55">
                  No completed missions yet. Talk to any shopkeeper or pick a mission from the Shop Missions tab to earn ₹1,00,000 – ₹20,00,000!
                </div>
              ) : (
                <div className="space-y-2">
                  {missionHistory.map((h) => {
                    const diff = DIFFICULTY_LABELS[h.difficulty as MissionDifficulty] ?? {
                      label: h.difficulty,
                      color: '#4ade80',
                    };
                    return (
                      <div
                        key={h.id}
                        className="flex items-center justify-between rounded-xl border border-white/12 bg-[#141e29] px-3.5 py-2.5"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#0d141c]"
                              style={{ backgroundColor: diff.color }}
                            >
                              {diff.label}
                            </span>
                            <span className="font-bold text-white">{h.title}</span>
                          </div>
                          <div className="mt-0.5 text-[10px] text-white/55">
                            {new Date(h.completedAt).toLocaleTimeString()}
                          </div>
                        </div>
                        <div className="font-mono text-sm font-bold text-[#4ade80]">
                          +{formatINR(h.rewardInr)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
