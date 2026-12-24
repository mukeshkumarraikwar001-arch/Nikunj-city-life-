import { useState } from 'react';
import {
  Building2,
  Car,
  Dices,
  Home,
  ListChecks,
  MapPin,
  ShieldCheck,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import {
  DECOR_ITEMS_CATALOG,
  DINING_HOTELS_CATALOG,
  ENTERTAINMENT_DISTRICT,
  EXTREME_VEHICLES_CATALOG,
  MONSTER_ARENA,
  PROPERTIES_CATALOG,
  ULTIMATE_MISSIONS_100,
  sanitizeChatMessage,
} from '../game/ultimateWorldLogic';
import { RUPEE_BUSINESSES, formatINR } from '../game/infiniteWorldLogic';
import { GTA_BRIDGES, GTA_TUNNELS } from '../game/gtaUpdateLogic';

export type UltimateTab = 'dining' | 'houses' | 'vehicles' | 'casino' | 'missions' | 'social';

interface UltimateHubModalProps {
  open: boolean;
  initialTab?: UltimateTab;
  rupees: number;
  ownedPropertyIds: string[];
  ownedDecorIds: string[];
  ownedRupeeBusinessIds: string[];
  hiredEmployees: Record<string, number>;
  completedCatalogMissionIds: string[];
  activeCatalogMissionId: string | null;
  gangName: string;
  onOrderFood: (venueId: string, itemId: string) => void;
  onBuyProperty: (id: string) => void;
  onBuyDecor: (id: string) => void;
  onHireEmployee: (bizId: string) => void;
  onSpawnCheatVehicle: (code: number) => void;
  onPlayCasino: (game: 'lucky_wheel' | 'virtual_poker' | 'dice_duel', betInr: number) => {
    ok: boolean;
    label: string;
    deltaInr: number;
  };
  onAcceptCatalogMission: (id: string) => void;
  onSetGangName: (name: string) => void;
  onTeleport: (x: number, z: number) => void;
  onClose: () => void;
}

export function UltimateHubModal({
  open,
  initialTab = 'houses',
  rupees,
  ownedPropertyIds,
  ownedDecorIds,
  ownedRupeeBusinessIds,
  hiredEmployees,
  completedCatalogMissionIds,
  activeCatalogMissionId,
  gangName,
  onOrderFood,
  onBuyProperty,
  onBuyDecor,
  onHireEmployee,
  onSpawnCheatVehicle,
  onPlayCasino,
  onAcceptCatalogMission,
  onSetGangName,
  onTeleport,
  onClose,
}: UltimateHubModalProps) {
  const [tab, setTab] = useState<UltimateTab>(initialTab);
  const [casinoResult, setCasinoResult] = useState<string | null>(null);
  const [missionFilter, setMissionFilter] = useState<string>('All');
  const [gangDraft, setGangDraft] = useState(gangName);
  const [chatInput, setChatInput] = useState('');
  const [chatLog, setChatLog] = useState<string[]>([
    '[Crew] Welcome to Nikunj City Online Lobby!',
    '[Safety] Friendly chat filter enabled.',
  ]);

  if (!open) return null;

  const tabs: Array<{ id: UltimateTab; label: string; icon: typeof Home }> = [
    { id: 'houses', label: 'Houses', icon: Home },
    { id: 'dining', label: 'Hotels', icon: Utensils },
    { id: 'vehicles', label: 'Monsters', icon: Car },
    { id: 'casino', label: 'Casino', icon: Dices },
    { id: 'missions', label: '105 Quests', icon: ListChecks },
    { id: 'social', label: 'Staff & Gang', icon: Users },
  ];

  const categories = ['All', 'Restaurant', 'Hotel', 'Property', 'Monster Truck', 'Showroom', 'Airport', 'Police', 'Army Rescue', 'Gangster Story', 'Racing', 'Multiplayer'];
  const filteredMissions =
    missionFilter === 'All'
      ? ULTIMATE_MISSIONS_100
      : ULTIMATE_MISSIONS_100.filter((m) => m.category === missionFilter);

  const sendChat = () => {
    const clean = sanitizeChatMessage(chatInput);
    if (!clean) return;
    setChatLog((prev) => [...prev.slice(-8), `[${gangName}] ${clean}`]);
    setChatInput('');
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3">
      <div className="flex max-h-[89vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/18 bg-[#0e1622] text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/12 px-5 py-3">
          <div>
            <h2 className="font-display text-lg font-bold leading-tight">
              Nikunj City Ultimate World Hub
            </h2>
            <p className="text-[11px] text-white/60">
              Houses · 5-Star Hotels · Monster Trucks · Virtual Casino · 105 Missions · Bridges & Tunnels
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-lg border border-[#4ade80]/40 bg-[#10281c] px-3 py-1 font-mono text-xs font-bold text-[#4ade80]">
              {formatINR(rupees)}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Ultimate Hub"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-[#ef4444] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-white/10 bg-black/25 px-4 py-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#f0b43c] text-[#111820]'
                    : 'bg-white/6 text-white/80 hover:bg-white/12'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'houses' && (
            <div className="space-y-5">
              <div>
                <h3 className="mb-2.5 text-sm font-bold text-[#f0b43c]">
                  Property Showroom ({ownedPropertyIds.length}/{PROPERTIES_CATALOG.length} Owned)
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {PROPERTIES_CATALOG.map((p) => {
                    const owned = ownedPropertyIds.includes(p.id);
                    const afford = rupees >= p.priceInr;
                    return (
                      <div key={p.id} className="rounded-xl border border-white/12 bg-white/5 p-3.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase" style={{ color: p.accentHex }}>
                            {p.kind}
                          </span>
                          <span className="text-[10px] text-white/60">{p.garageSlots} Garage Slots</span>
                        </div>
                        <h4 className="mt-1 text-sm font-bold">{p.name}</h4>
                        <p className="mt-0.5 text-xs text-white/65">{p.description}</p>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#f0b43c]">{formatINR(p.priceInr)}</span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => { onTeleport(p.x, p.z + 10); onClose(); }}
                              className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold hover:bg-white/20 cursor-pointer"
                            >
                              Visit
                            </button>
                            <button
                              type="button"
                              disabled={owned || !afford}
                              onClick={() => onBuyProperty(p.id)}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                                owned
                                  ? 'bg-[#4ade80]/20 text-[#4ade80]'
                                  : afford
                                  ? 'bg-[#4ade80] text-[#0b1b12]'
                                  : 'bg-white/10 text-white/35'
                              }`}
                            >
                              {owned ? 'Owned' : 'Buy'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-bold text-[#7dd3fc]">Interior Furniture & Decor</h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {DECOR_ITEMS_CATALOG.map((d) => {
                    const owned = ownedDecorIds.includes(d.id);
                    return (
                      <div key={d.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/4 px-3.5 py-2.5">
                        <div>
                          <div className="text-xs font-bold">{d.name}</div>
                          <div className="font-mono text-[11px] text-[#f0b43c]">{formatINR(d.priceInr)}</div>
                        </div>
                        <button
                          type="button"
                          disabled={owned || rupees < d.priceInr}
                          onClick={() => onBuyDecor(d.id)}
                          className={`rounded-lg px-3 py-1 text-[11px] font-bold cursor-pointer ${
                            owned ? 'bg-[#4ade80]/20 text-[#4ade80]' : 'bg-[#38bdf8] text-[#081521] disabled:bg-white/10 disabled:text-white/35'
                          }`}
                        >
                          {owned ? 'Placed' : 'Buy'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'dining' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {DINING_HOTELS_CATALOG.map((v) => (
                <div key={v.id} className="flex flex-col rounded-xl border border-white/12 bg-white/5 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase" style={{ color: v.accentHex }}>{v.kind}</span>
                    <button
                      type="button"
                      onClick={() => { onTeleport(v.x, v.z + 8); onClose(); }}
                      className="flex items-center gap-1 text-[11px] text-[#7dd3fc] hover:underline cursor-pointer"
                    >
                      <MapPin className="h-3 w-3" /> Visit
                    </button>
                  </div>
                  <h4 className="mt-1 text-sm font-bold">{v.name}</h4>
                  <p className="text-[11px] text-white/60">Waiter: {v.waiterName}</p>
                  <div className="mt-3 space-y-1.5">
                    {v.menu.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        disabled={rupees < m.priceInr}
                        onClick={() => onOrderFood(v.id, m.id)}
                        className="flex w-full items-center justify-between rounded-lg bg-white/8 px-2.5 py-1.5 text-left text-xs hover:bg-white/16 disabled:opacity-40 cursor-pointer"
                      >
                        <span>{m.item} <span className="text-[#4ade80]">+{m.hpRestore} HP</span></span>
                        <span className="font-mono font-bold text-[#f0b43c]">{formatINR(m.priceInr)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'vehicles' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f97316]/50 bg-[#24130b] p-3.5">
                <div>
                  <h4 className="text-sm font-bold text-[#fb923c]">Monster Truck Stunt Arena + Bridges & Tunnels</h4>
                  <p className="text-xs text-white/70">Teleport straight to giant jumps, Golden Suspension Bridge, or Mountain Tunnels.</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => { onTeleport(MONSTER_ARENA.centerX, MONSTER_ARENA.centerZ + 28); onClose(); }} className="rounded-lg bg-[#f97316] px-3 py-1.5 text-xs font-bold text-[#150c06] cursor-pointer">
                    Monster Arena
                  </button>
                  <button type="button" onClick={() => { onTeleport(222, 92); onClose(); }} className="rounded-lg bg-[#facc15] px-3 py-1.5 text-xs font-bold text-[#151206] cursor-pointer">
                    Truck Showroom
                  </button>
                  <button type="button" onClick={() => { onTeleport(130, -230); onClose(); }} className="rounded-lg bg-[#38bdf8] px-3 py-1.5 text-xs font-bold text-[#071520] cursor-pointer">
                    Mega Airport
                  </button>
                  <button type="button" onClick={() => { onTeleport(-82, -6); onClose(); }} className="rounded-lg bg-[#4ade80] px-3 py-1.5 text-xs font-bold text-[#081710] cursor-pointer">
                    Reserve Bank
                  </button>
                  {GTA_BRIDGES.map((b) => (
                    <button key={b.id} type="button" onClick={() => { onTeleport(b.minX + 18, b.centerZ); onClose(); }} className="rounded-lg bg-white/12 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-white/20 cursor-pointer">
                      {b.name.split(' ')[0]} Bridge
                    </button>
                  ))}
                  {GTA_TUNNELS.map((t) => (
                    <button key={t.id} type="button" onClick={() => { onTeleport(t.x, t.z + 20); onClose(); }} className="rounded-lg bg-white/12 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-white/20 cursor-pointer">
                      {t.name.split(' ')[0]} Tunnel
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {EXTREME_VEHICLES_CATALOG.map((v) => (
                  <div key={v.id} className="flex items-center justify-between rounded-xl border border-white/12 bg-white/5 px-4 py-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase" style={{ color: v.accentHex }}>{v.category}</span>
                      <h4 className="text-sm font-bold">{v.name}</h4>
                      <div className="font-mono text-[11px] text-white/60">Code {v.cheatCode} · {v.topSpeedKmh} km/h</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => { onSpawnCheatVehicle(v.cheatCode); onClose(); }}
                      className="rounded-lg bg-[#f0b43c] px-3 py-1.5 text-xs font-bold text-[#111820] hover:bg-[#f6c45b] cursor-pointer"
                    >
                      Spawn
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'casino' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f472b6]/50 bg-[#230c2b] p-4">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#f472b6]">Virtual Money Only · No Real Gambling</div>
                  <h3 className="text-lg font-extrabold">Grand Star Casino & Entertainment District</h3>
                  <p className="text-xs text-white/75">Explore Nightclubs, Cinema Theatres, Concert Halls & Virtual-₹ Mini-Games.</p>
                </div>
                <button type="button" onClick={() => { onTeleport(ENTERTAINMENT_DISTRICT.centerX, ENTERTAINMENT_DISTRICT.centerZ + 22); onClose(); }} className="rounded-xl bg-[#f472b6] px-4 py-2 text-xs font-bold text-[#1e0621] cursor-pointer">
                  Teleport to District
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { id: 'lucky_wheel' as const, title: 'Lucky Fortune Wheel', desc: 'Virtual spin up to 4× ₹', bet: 5_000 },
                  { id: 'virtual_poker' as const, title: 'Fictional Card Lounge', desc: 'Poker-inspired virtual ₹ hand', bet: 10_000 },
                  { id: 'dice_duel' as const, title: 'High-Low Dice Duel', desc: 'Beat the house roll (2× ₹)', bet: 2_500 },
                ].map((g) => (
                  <div key={g.id} className="rounded-xl border border-white/12 bg-white/5 p-4 text-center">
                    <h4 className="text-sm font-bold">{g.title}</h4>
                    <p className="mt-1 text-xs text-white/65">{g.desc}</p>
                    <button
                      type="button"
                      disabled={rupees < g.bet}
                      onClick={() => {
                        const res = onPlayCasino(g.id, g.bet);
                        setCasinoResult(`${res.label} (${res.deltaInr >= 0 ? '+' : ''}${formatINR(res.deltaInr)})`);
                      }}
                      className="mt-3 w-full rounded-lg bg-[#f0b43c] py-2 text-xs font-bold text-[#111820] hover:bg-[#f6c45b] disabled:opacity-40 cursor-pointer"
                    >
                      Play ({formatINR(g.bet)})
                    </button>
                  </div>
                ))}
              </div>
              {casinoResult && (
                <div className="rounded-xl border border-[#4ade80]/50 bg-[#0d261a] px-4 py-2.5 text-center text-sm font-bold text-[#4ade80]">
                  {casinoResult}
                </div>
              )}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {ENTERTAINMENT_DISTRICT.venues.map((ev) => (
                  <div key={ev.name} className="rounded-xl border border-white/10 bg-white/4 px-3.5 py-2.5">
                    <div className="text-xs font-bold text-[#7dd3fc]">{ev.name}</div>
                    <div className="text-[11px] text-white/65">{ev.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'missions' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setMissionFilter(cat)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                      missionFilter === cat ? 'bg-[#38bdf8] text-[#081521]' : 'bg-white/8 text-white/75 hover:bg-white/15'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
                <span className="ml-auto font-mono text-xs text-[#4ade80]">
                  {completedCatalogMissionIds.length} / {ULTIMATE_MISSIONS_100.length} Done
                </span>
              </div>
              <div className="grid max-h-[52vh] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                {filteredMissions.slice(0, 60).map((m) => {
                  const done = completedCatalogMissionIds.includes(m.id);
                  const active = activeCatalogMissionId === m.id;
                  return (
                    <div key={m.id} className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-3">
                      <div>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-[#38bdf8]">#{m.number} · {m.category}</span>
                          <span className="text-white/55">{m.difficulty}</span>
                        </div>
                        <div className="mt-1 text-xs font-bold text-white">{m.title}</div>
                        <div className="text-[11px] text-white/60">→ {m.targetName}</div>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#4ade80]">{formatINR(m.rewardInr)}</span>
                        <button
                          type="button"
                          onClick={() => { onAcceptCatalogMission(m.id); onClose(); }}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                            done
                              ? 'bg-[#4ade80]/20 text-[#4ade80]'
                              : active
                              ? 'bg-[#f0b43c] text-[#111820]'
                              : 'bg-white/12 text-white hover:bg-white/22'
                          }`}
                        >
                          {done ? 'Replay' : active ? 'Active' : 'Accept'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'social' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="space-y-3 rounded-xl border border-white/12 bg-white/5 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#f0b43c]">
                  <Building2 className="h-4 w-4" />
                  Hire Virtual Employees (+20% Income Each)
                </div>
                {RUPEE_BUSINESSES.slice(0, 6).map((b) => {
                  const owned = ownedRupeeBusinessIds.includes(b.id);
                  const staff = hiredEmployees[b.id] ?? 0;
                  return (
                    <div key={b.id} className="flex items-center justify-between rounded-lg bg-black/25 px-3 py-2 text-xs">
                      <div>
                        <div className="font-semibold">{b.name}</div>
                        <div className="text-[11px] text-white/55">
                          {owned ? `Staff: ${staff}/10 (+${staff * 20}% boost)` : 'Buy in Map · ₹ first'}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!owned || staff >= 10 || rupees < 50_000}
                        onClick={() => onHireEmployee(b.id)}
                        className="rounded-lg bg-[#4ade80] px-2.5 py-1 font-bold text-[#091710] disabled:bg-white/10 disabled:text-white/35 cursor-pointer"
                      >
                        Hire ₹50K
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3 rounded-xl border border-white/12 bg-white/5 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#7dd3fc]">
                  <ShieldCheck className="h-4 w-4" />
                  Crew / Gang Profile & Safety-Filtered Chat
                </div>
                <div className="flex gap-2">
                  <input
                    value={gangDraft}
                    onChange={(e) => setGangDraft(e.target.value)}
                    placeholder="Crew / Gang Name"
                    className="flex-1 rounded-lg border border-white/15 bg-black/35 px-3 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => onSetGangName(gangDraft)}
                    className="rounded-lg bg-[#f0b43c] px-3 py-1.5 text-xs font-bold text-[#111820] cursor-pointer"
                  >
                    Save
                  </button>
                </div>
                <div className="h-36 overflow-y-auto rounded-lg bg-black/35 p-2.5 text-xs text-white/80 space-y-1">
                  {chatLog.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendChat()}
                    placeholder="Say hi to your crew..."
                    className="flex-1 rounded-lg border border-white/15 bg-black/35 px-3 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={sendChat}
                    className="rounded-lg bg-[#38bdf8] px-3 py-1.5 text-xs font-bold text-[#081521] cursor-pointer"
                  >
                    Send
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
