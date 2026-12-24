import { Briefcase, Navigation, X } from 'lucide-react';
import { formatINR } from '../game/infiniteWorldLogic';

interface MissionArrowOverlayProps {
  arrowAngleRad: number | null;
  targetName: string | null;
  distanceM: number;
  rewardInr: number;
  progressLabel?: string | null;
  progressPct?: number | null;
  incomingOffer: {
    id: string;
    giverName: string;
    giverRole: string;
    title: string;
    briefing?: string;
    targetName: string;
    rewardInr: number;
    difficulty: string;
  } | null;
  onAcceptOffer: () => void;
  onDeclineOffer: () => void;
}

export function MissionArrowOverlay({
  arrowAngleRad,
  targetName,
  distanceM,
  rewardInr,
  progressLabel,
  progressPct,
  incomingOffer,
  onAcceptOffer,
  onDeclineOffer,
}: MissionArrowOverlayProps) {
  return (
    <>
      {/* Live Rotating Destination Arrow — NO instant Go teleport! Complete the challenge yourself! */}
      {arrowAngleRad !== null && targetName && (
        <div className="pointer-events-none fixed left-1/2 top-[76px] z-20 flex -translate-x-1/2 items-center gap-3 rounded-2xl border-2 border-[#f0b43c]/90 bg-[#0d1624]/95 px-4 py-1.5 text-white shadow-2xl">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#f0b43c] bg-[#f0b43c]/20">
            <Navigation
              className="h-4.5 w-4.5 fill-[#f0b43c] text-[#f0b43c] transition-transform duration-100"
              style={{ transform: `rotate(${Math.round((arrowAngleRad * 180) / Math.PI)}deg)` }}
            />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#f0b43c]">
              {progressLabel || 'Follow Arrow · Complete Task'}
            </span>
            <span className="whitespace-nowrap text-xs font-extrabold text-white">
              {targetName}
            </span>
            <span className="font-mono text-[11px] text-[#7dd3fc]">
              {distanceM >= 1000
                ? `${(distanceM / 1000).toFixed(2)} km away`
                : `${distanceM} m away`}
              {rewardInr > 0 ? ` · ${formatINR(rewardInr)}` : ''}
            </span>
            {typeof progressPct === 'number' && progressPct >= 0 && (
              <div className="mt-1 h-1.5 w-44 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-[#4ade80] transition-all duration-150"
                  style={{ width: `${Math.min(100, Math.round(progressPct))}%` }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Brief card shown ONLY when player physically walks up to a standing Mission Contact */}
      {incomingOffer && (
        <div className="pointer-events-auto fixed left-1/2 top-28 z-30 w-[min(92vw,390px)] -translate-x-1/2 rounded-2xl border-2 border-[#4ade80] bg-[#0b1914]/97 p-4 text-white shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#4ade80]">
                <Briefcase className="h-3.5 w-3.5" />
                <span>{incomingOffer.giverName} · {incomingOffer.giverRole}</span>
              </div>
              <h3 className="mt-1 text-base font-extrabold text-white">
                {incomingOffer.title}
              </h3>
              {incomingOffer.briefing && (
                <p className="mt-1 text-xs leading-snug text-white/85">
                  {incomingOffer.briefing}
                </p>
              )}
              <p className="mt-1 text-[11px] text-white/70">
                Target: <strong className="text-[#f0b43c]">{incomingOffer.targetName}</strong> · Payout:{' '}
                <strong className="font-mono text-[#4ade80]">{formatINR(incomingOffer.rewardInr)}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={onDeclineOffer}
              aria-label="Decline"
              className="rounded-full bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={onAcceptOffer}
              className="flex-1 rounded-xl bg-[#4ade80] py-2 text-xs font-extrabold text-[#081710] hover:bg-[#6ee7b7] cursor-pointer"
            >
              Accept Challenge
            </button>
            <button
              type="button"
              onClick={onDeclineOffer}
              className="rounded-xl border border-white/20 bg-white/8 px-3.5 py-2 text-xs font-semibold text-white/80 hover:bg-white/16 cursor-pointer"
            >
              Later
            </button>
          </div>
        </div>
      )}
    </>
  );
}
