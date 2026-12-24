import { HandCoins, ShieldAlert } from 'lucide-react';
import { formatINR } from '../game/infiniteWorldLogic';

interface BribePolicePanelProps {
  wantedLevel: number;
  inPrison: boolean;
  rupees: number;
  onBribe: (amountInr: number) => void;
}

export function BribePolicePanel({
  wantedLevel,
  inPrison,
  rupees,
  onBribe,
}: BribePolicePanelProps) {
  if (wantedLevel <= 0 && !inPrison) return null;

  const offers = [100, 500, 2_000, 10_000];

  return (
    <div className="fixed left-4 top-36 z-30 w-64 rounded-2xl border-2 border-[#facc15]/85 bg-[#1b1408]/96 p-3.5 text-white shadow-2xl">
      <div className="flex items-center gap-2 text-[#facc15]">
        <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider">
            Bribe Police · रिश्वत दो
          </h3>
          <p className="text-[10px] text-white/70">
            Kam paison mein bhi police chhod degi!
          </p>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
        {offers.map((amt) => (
          <button
            key={amt}
            type="button"
            disabled={rupees <= 0}
            onClick={() => onBribe(amt)}
            className="flex items-center justify-center gap-1 rounded-lg bg-[#f0b43c] px-2 py-1.5 font-mono text-[11px] font-bold text-[#111820] hover:bg-[#f6c45b] disabled:bg-white/10 disabled:text-white/35 cursor-pointer"
          >
            <HandCoins className="h-3 w-3" />
            {formatINR(amt)}
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={rupees <= 0}
        onClick={() => onBribe(Math.min(rupees, 500))}
        className="mt-2 w-full rounded-lg border border-[#4ade80]/60 bg-[#0d2419] py-1.5 text-[11px] font-bold text-[#4ade80] hover:bg-[#143726] disabled:opacity-40 cursor-pointer"
      >
        Chhod Do ({formatINR(Math.min(rupees, 500))})
      </button>
    </div>
  );
}
