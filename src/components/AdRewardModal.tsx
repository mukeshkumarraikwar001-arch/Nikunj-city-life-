import { useEffect, useState } from 'react';
import { Gift, Play, Sparkles, X } from 'lucide-react';
import { formatINR } from '../game/infiniteWorldLogic';

interface AdRewardModalProps {
  ad: {
    id: number;
    reason: 'purchase' | 'interval' | 'manual';
    sponsorName: string;
    sponsorTagline: string;
    rewardInr: number;
    durationSec: number;
  } | null;
  onClaim: (skipped: boolean) => void;
}

export function AdRewardModal({ ad, onClaim }: AdRewardModalProps) {
  const [leftSec, setLeftSec] = useState(5);

  useEffect(() => {
    if (!ad) return;
    setLeftSec(ad.durationSec);
    const id = window.setInterval(() => {
      setLeftSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [ad]);

  if (!ad) return null;

  const progressPct = Math.min(100, Math.round(((ad.durationSec - leftSec) / ad.durationSec) * 100));
  const done = leftSec <= 0;
  const canSkip = leftSec <= ad.durationSec - 2;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border-2 border-[#f0b43c]/80 bg-gradient-to-br from-[#121926] via-[#0e1520] to-[#1a1628] text-white shadow-2xl">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-white/10 bg-black/35 px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f0b43c]">
            <Play className="h-3.5 w-3.5 fill-[#f0b43c]" />
            <span>
              {ad.reason === 'purchase'
                ? 'Purchase Bonus Ad · खरीद बोनस ऐड'
                : ad.reason === 'interval'
                ? 'Timed Reward Ad · कमाई वाला ऐड'
                : 'Watch & Earn Ad · ऐड देखकर पैसे कमाएं'}
            </span>
          </div>
          {canSkip && !done && (
            <button
              type="button"
              onClick={() => onClaim(true)}
              className="flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-1 text-[11px] font-semibold text-white/80 hover:bg-white/20 cursor-pointer"
            >
              <X className="h-3 w-3" />
              Skip
            </button>
          )}
        </div>

        {/* Sponsor Promo Body */}
        <div className="flex flex-col items-center px-6 py-7 text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#f0b43c] to-[#f472b6] text-[#111820] shadow-xl">
            <Sparkles className="h-8 w-8" />
          </div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-[#7dd3fc]">
            Sponsored In-Game Ad
          </div>
          <h3 className="mt-1 font-display text-2xl font-extrabold text-white">
            {ad.sponsorName}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-white/75">
            {ad.sponsorTagline}
          </p>

          {/* Reward Pill */}
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#4ade80]/50 bg-[#0d261a] px-4 py-2 text-sm font-bold text-[#4ade80]">
            <Gift className="h-4 w-4" />
            <span>Earn +{formatINR(ad.rewardInr)} Virtual Money</span>
          </div>

          {/* Progress Bar */}
          <div className="mt-5 w-full">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full bg-gradient-to-r from-[#f0b43c] to-[#4ade80] transition-[width] duration-700"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] font-mono text-white/60">
              {done ? 'Ad finished! Collect your reward.' : `Reward ready in ${leftSec}s…`}
            </div>
          </div>

          <button
            type="button"
            disabled={!done}
            onClick={() => onClaim(false)}
            className={`mt-5 w-full rounded-xl py-3 text-sm font-extrabold transition-all cursor-pointer ${
              done
                ? 'bg-[#4ade80] text-[#091810] shadow-lg hover:bg-[#6ee7b7] active:scale-[0.98]'
                : 'cursor-not-allowed bg-white/10 text-white/40'
            }`}
          >
            {done ? `Collect +${formatINR(ad.rewardInr)}` : `Watching Ad (${leftSec}s)...`}
          </button>
        </div>
      </div>
    </div>
  );
}
