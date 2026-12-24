import { DoorOpen, Hammer, ShieldAlert, Wallet } from 'lucide-react';
import { PRISON_COMPLEX } from '../game/gtaUpdateLogic';
import { formatINR } from '../game/infiniteWorldLogic';

interface PrisonModalProps {
  inPrison: boolean;
  rupees: number;
  workProgress: number;
  remainingSec: number;
  escapeActive: boolean;
  onPayBail: () => void;
  onDoWork: (taskId: string) => void;
  onStartEscape: () => void;
}

export function PrisonModal({
  inPrison,
  rupees,
  workProgress,
  remainingSec,
  escapeActive,
  onPayBail,
  onDoWork,
  onStartEscape,
}: PrisonModalProps) {
  if (!inPrison) return null;

  const canAffordBail = rupees >= PRISON_COMPLEX.bailAmountInr;

  return (
    <div className="fixed right-4 top-24 z-30 w-80 rounded-2xl border-2 border-[#ef4444]/80 bg-[#180d0f]/96 p-4 text-white shadow-2xl">
      <div className="flex items-center gap-2 text-[#f87171]">
        <ShieldAlert className="h-5 w-5" />
        <div>
          <h3 className="text-sm font-extrabold uppercase tracking-wider">Central Prison</h3>
          <p className="text-[11px] font-mono text-white/70">Sentence left: {remainingSec}s</p>
        </div>
      </div>

      {/* Option 1: Pay Bail */}
      <button
        type="button"
        disabled={!canAffordBail}
        onClick={onPayBail}
        className={`mt-3 flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-bold cursor-pointer ${
          canAffordBail
            ? 'bg-[#f0b43c] text-[#111820] hover:bg-[#f6c45b]'
            : 'cursor-not-allowed bg-white/10 text-white/40'
        }`}
      >
        <span className="flex items-center gap-1.5">
          <Wallet className="h-4 w-4" />
          Pay Bail (Instant)
        </span>
        <span className="font-mono">{formatINR(PRISON_COMPLEX.bailAmountInr)}</span>
      </button>

      {/* Option 2: Complete 3 Prison Work Tasks */}
      <div className="mt-3 rounded-xl border border-white/12 bg-black/30 p-2.5">
        <div className="flex items-center justify-between text-[11px] font-semibold">
          <span className="flex items-center gap-1 text-[#7dd3fc]">
            <Hammer className="h-3.5 w-3.5" />
            Prison Work Release
          </span>
          <span className="font-mono text-[#4ade80]">{workProgress}%</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
          <div className="h-full bg-[#4ade80] transition-[width]" style={{ width: `${workProgress}%` }} />
        </div>
        <div className="mt-2 flex flex-col gap-1">
          {PRISON_COMPLEX.workTasks.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onDoWork(t.id)}
              className="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-medium hover:bg-white/20 cursor-pointer"
            >
              <span>{t.title}</span>
              <span className="font-mono text-[#4ade80]">+{t.rewardProgress}%</span>
            </button>
          ))}
        </div>
      </div>

      {/* Option 3: Fictional Escape Adventure */}
      <button
        type="button"
        onClick={onStartEscape}
        className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer ${
          escapeActive
            ? 'border-[#ef4444] bg-[#ef4444]/25 text-[#fca5a5]'
            : 'border-[#ef4444]/70 bg-[#2a1014] text-[#f87171] hover:bg-[#3f161b]'
        }`}
      >
        <DoorOpen className="h-4 w-4" />
        {escapeActive ? 'Run East Gate Beacon!' : 'Fictional Escape Adventure'}
      </button>
    </div>
  );
}
