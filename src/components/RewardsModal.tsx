import { Award, Check, X } from 'lucide-react';
import { COIN_REWARDS } from '../game/types';

interface RewardsModalProps {
  open: boolean;
  onClose: () => void;
  coins: number;
  unlockedIds: string[];
}

export function RewardsModal({ open, onClose, coins, unlockedIds }: RewardsModalProps) {
  if (!open) return null;

  const unlockedSet = new Set(unlockedIds);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Coin Rewards"
      onClick={onClose}
    >
      <div
        className="flex max-h-[82vh] w-full max-w-md flex-col overflow-hidden rounded-xl border border-white/15 bg-[#121a24] text-[#f4f7fa] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-[#f0b43c]" />
            <h2 className="text-base font-semibold tracking-tight text-white">
              Coin Rewards
            </h2>
            <span className="font-mono text-xs text-white/60 tabular-nums">
              {unlockedIds.length}/{COIN_REWARDS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rewards"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/75 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-between border-b border-white/8 bg-[#0e151d] px-5 py-2 text-xs text-white/65">
          <span>Unlimited Play · No Time Limit</span>
          <span className="font-mono font-semibold text-[#f0b43c] tabular-nums">
            {coins} coins
          </span>
        </div>

        <div className="flex-1 divide-y divide-white/8 overflow-auto">
          {COIN_REWARDS.map((r) => {
            const done = unlockedSet.has(r.id);
            return (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 px-5 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                      done
                        ? 'border-[#f0b43c] bg-[#f0b43c] text-[#111820]'
                        : 'border-white/20 bg-white/5 text-white/35'
                    }`}
                  >
                    {done ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Award className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-medium truncate ${
                        done ? 'text-white' : 'text-white/75'
                      }`}
                    >
                      {r.title}
                    </div>
                    <div className="text-xs text-white/55 truncate">
                      {r.description}
                    </div>
                  </div>
                </div>
                <span
                  className={`font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                    done ? 'text-[#f0b43c]' : 'text-white/50'
                  }`}
                >
                  +{r.bonusCoins}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
