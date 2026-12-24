import { Award, CheckCircle2, Sparkles } from 'lucide-react';
import {
  DIFFICULTY_LABELS,
  formatINR,
  type MissionDifficulty,
} from '../game/infiniteWorldLogic';

interface MissionRewardOverlayProps {
  reward: {
    id: string;
    title: string;
    difficulty: string;
    rewardInr: number;
  } | null;
  onCollect: () => void;
}

export function MissionRewardOverlay({ reward, onCollect }: MissionRewardOverlayProps) {
  if (!reward) return null;
  const diff = DIFFICULTY_LABELS[reward.difficulty as MissionDifficulty] ?? {
    label: reward.difficulty,
    color: '#4ade80',
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border-2 border-[#f0b43c]/80 bg-[#0e1620] p-6 text-center text-white shadow-[0_0_60px_rgba(240,180,60,0.35)]">
        {/* Animated corner glow badges */}
        <div className="pointer-events-none absolute -top-12 -left-12 h-32 w-32 rounded-full bg-[#f0b43c]/25 animate-pulse" />
        <div className="pointer-events-none absolute -right-12 -bottom-12 h-32 w-32 rounded-full bg-[#4ade80]/25 animate-pulse" />

        <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#f0b43c] bg-[#f0b43c]/20 text-[#f0b43c] shadow-lg animate-bounce">
          <Award className="h-9 w-9" />
        </div>

        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0d141c]" style={{ backgroundColor: diff.color }}>
          <Sparkles className="h-3.5 w-3.5" />
          {diff.label} Mission Completed
        </div>

        <h2 className="mt-2 font-display text-2xl font-bold text-white">
          {reward.title}
        </h2>

        <div className="my-5 rounded-2xl border border-[#4ade80]/45 bg-[#11281d] py-4 px-5">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-[#4ade80]/85">
            Money Added To Wallet
          </div>
          <div className="mt-1 font-mono text-4xl font-extrabold tracking-tight text-[#4ade80]">
            +{formatINR(reward.rewardInr)}
          </div>
        </div>

        <button
          type="button"
          onClick={onCollect}
          className="relative inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#f0b43c] px-5 py-3 text-sm font-bold text-[#111820] hover:bg-[#f6c55c] transition-colors shadow-lg cursor-pointer"
        >
          <CheckCircle2 className="h-5 w-5" />
          Collect Reward & Continue
        </button>
      </div>
    </div>
  );
}
