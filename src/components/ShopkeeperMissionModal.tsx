import { Briefcase, Car, CheckCircle2, MapPin, Navigation, Plane, Truck, X } from 'lucide-react';
import {
  DIFFICULTY_LABELS,
  MISSION_TYPE_LABELS,
  SHOPKEEPER_MISSIONS,
  SHOPKEEPER_NPCS,
  formatINR,
  type MissionDifficulty,
  type ShopMissionDef,
} from '../game/infiniteWorldLogic';

interface ShopkeeperMissionModalProps {
  open: boolean;
  shopkeeperId: string | null;
  activeMissionId: string | null;
  completedMissionIds: string[];
  onAcceptMission: (mission: ShopMissionDef) => void;
  onTeleportToTarget: (x: number, z: number) => void;
  onClose: () => void;
}

function VehicleIcon({ v }: { v: ShopMissionDef['recommendedVehicle'] }) {
  if (v === 'truck' || v === 'jcb' || v === 'bus') return <Truck className="h-3.5 w-3.5" />;
  if (v === 'plane') return <Plane className="h-3.5 w-3.5" />;
  return <Car className="h-3.5 w-3.5" />;
}

export function ShopkeeperMissionModal({
  open,
  shopkeeperId,
  activeMissionId,
  completedMissionIds,
  onAcceptMission,
  onTeleportToTarget,
  onClose,
}: ShopkeeperMissionModalProps) {
  if (!open || !shopkeeperId) return null;
  const shopkeeper = SHOPKEEPER_NPCS.find((s) => s.id === shopkeeperId);
  if (!shopkeeper) return null;

  const missions = SHOPKEEPER_MISSIONS.filter((m) => m.shopkeeperId === shopkeeperId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3">
      <div className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0e151d] text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#141f2b] px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 text-[#0f1720] shadow"
              style={{ backgroundColor: shopkeeper.accentHex }}
            >
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-white">{shopkeeper.buildingName}</h2>
              <p className="text-xs text-white/70">
                {shopkeeper.name} · <span style={{ color: shopkeeper.accentHex }}>{shopkeeper.role}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Shopkeeper Dialogue"
            className="rounded-lg p-1.5 text-white/65 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Missions List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <p className="text-xs text-white/75">
            “Welcome! Complete a job for us and earn big virtual cash straight to your ₹ wallet.”
          </p>
          {missions.map((m) => {
            const diff = DIFFICULTY_LABELS[m.difficulty as MissionDifficulty];
            const isActive = activeMissionId === m.id;
            const isDone = completedMissionIds.includes(m.id);
            return (
              <div
                key={m.id}
                className={`rounded-xl border p-3.5 transition-colors ${
                  isActive
                    ? 'border-[#f0b43c] bg-[#2a2212]'
                    : 'border-white/12 bg-[#16212c] hover:border-white/25'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#0d141c]"
                        style={{ backgroundColor: diff.color }}
                      >
                        {diff.label}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 text-[10px] text-white/85">
                        <VehicleIcon v={m.recommendedVehicle} />
                        {MISSION_TYPE_LABELS[m.type]}
                      </span>
                      {isDone && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#133223] px-2 py-0.5 text-[10px] font-semibold text-[#4ade80]">
                          <CheckCircle2 className="h-3 w-3" /> Completed
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-white">{m.title}</h3>
                    <p className="mt-0.5 text-xs text-white/68">{m.description}</p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-[#7dd3fc]">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      Destination: {m.targetName}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-[10px] uppercase tracking-wider text-white/50">Reward</div>
                    <div className="font-mono text-base font-bold text-[#4ade80]">
                      {formatINR(m.rewardInr)}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onAcceptMission(m);
                      onClose();
                    }}
                    className={`flex-1 rounded-lg px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#f0b43c] text-[#111820]'
                        : 'bg-[#22c55e] text-[#091b10] hover:bg-[#4ade80]'
                    }`}
                  >
                    {isActive ? 'Active Mission · Continue' : `Accept Mission (${formatINR(m.rewardInr)})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onAcceptMission(m);
                      onTeleportToTarget(m.targetX, m.targetZ);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/8 px-3 py-2 text-xs font-medium text-white/90 hover:bg-white/15 cursor-pointer"
                    title="Accept and drive close to destination"
                  >
                    <Navigation className="h-3.5 w-3.5 text-[#7dd3fc]" />
                    Go
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
