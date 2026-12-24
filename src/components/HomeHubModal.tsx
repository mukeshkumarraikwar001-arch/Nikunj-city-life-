import { useState } from 'react';
import { BedDouble, Building2, Laptop, Tv, X } from 'lucide-react';
import { formatINR } from '../game/infiniteWorldLogic';

interface HomeHubModalProps {
  open: boolean;
  onClose: () => void;
  rupees: number;
  ownedBusinessCount: number;
  onRestHeal: () => void;
  onCollectIncome: (amount: number, label: string) => void;
}

const TV_CHANNELS = [
  { id: 'news', name: 'Nikunj City Live', desc: 'Christmas lights shine across 200 connected cities!' },
  { id: 'auto', name: 'Supercar Digest', desc: 'Inside Nikunj Luxury Car & Monster Truck Showrooms.' },
  { id: 'cinema', name: 'Classic Movies HD', desc: 'Now showing: Highway King at Nikunj Cinema Hall.' },
];

export function HomeHubModal({
  open,
  onClose,
  rupees,
  ownedBusinessCount,
  onRestHeal,
  onCollectIncome,
}: HomeHubModalProps) {
  const [tab, setTab] = useState<'tv' | 'laptop' | 'bedroom' | 'elevator'>('tv');
  const [channelIdx, setChannelIdx] = useState(0);
  const [floor, setFloor] = useState('Floor 1 · Living Room & TV');
  const [collected, setCollected] = useState(false);

  if (!open) return null;
  const bizIncome = Math.max(1500, ownedBusinessCount * 1800);
  const channel = TV_CHANNELS[channelIdx];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3">
      <div className="w-full max-w-lg rounded-2xl border border-[#f0b43c]/35 bg-[#0e1522] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div>
            <h2 className="text-base font-bold">Luxury Home · Interior & Elevator</h2>
            <p className="text-[11px] text-white/60">
              {floor} · Wallet: <span className="font-mono text-[#4ade80]">{formatINR(rupees)}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Home Hub"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1.5 border-b border-white/10 p-2.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('tv')}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 cursor-pointer ${tab === 'tv' ? 'bg-[#f0b43c] text-[#111820]' : 'bg-white/8 text-white/75'}`}
          >
            <Tv className="h-3.5 w-3.5" /> TV
          </button>
          <button
            type="button"
            onClick={() => setTab('laptop')}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 cursor-pointer ${tab === 'laptop' ? 'bg-[#f0b43c] text-[#111820]' : 'bg-white/8 text-white/75'}`}
          >
            <Laptop className="h-3.5 w-3.5" /> Laptop
          </button>
          <button
            type="button"
            onClick={() => setTab('bedroom')}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 cursor-pointer ${tab === 'bedroom' ? 'bg-[#f0b43c] text-[#111820]' : 'bg-white/8 text-white/75'}`}
          >
            <BedDouble className="h-3.5 w-3.5" /> Bed
          </button>
          <button
            type="button"
            onClick={() => setTab('elevator')}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 cursor-pointer ${tab === 'elevator' ? 'bg-[#f0b43c] text-[#111820]' : 'bg-white/8 text-white/75'}`}
          >
            <Building2 className="h-3.5 w-3.5" /> Lift
          </button>
        </div>

        <div className="p-4">
          {tab === 'tv' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-[#38bdf8]/40 bg-[#081526] p-4 text-center">
                <div className="text-[11px] font-bold uppercase tracking-widest text-[#38bdf8]">
                  Live Broadcast · CH {channelIdx + 1}
                </div>
                <div className="mt-2 text-lg font-bold text-white">{channel.name}</div>
                <p className="mt-1 text-xs text-white/70">{channel.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => setChannelIdx((i) => (i + 1) % TV_CHANNELS.length)}
                className="w-full rounded-xl bg-white/12 py-2.5 text-xs font-bold hover:bg-white/20 cursor-pointer"
              >
                Next Channel
              </button>
            </div>
          )}

          {tab === 'laptop' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                <div className="text-sm font-bold text-white">Remote Business Manager</div>
                <p className="mt-1 text-xs text-white/65">
                  Active shops, hotels & restaurants managed from home: <strong>{Math.max(1, ownedBusinessCount)}</strong>
                </p>
                <div className="mt-2 font-mono text-base font-bold text-[#4ade80]">
                  Ready Payout: {formatINR(bizIncome)}
                </div>
              </div>
              <button
                type="button"
                disabled={collected}
                onClick={() => {
                  onCollectIncome(bizIncome, `Home Laptop: Earned ${formatINR(bizIncome)}`);
                  setCollected(true);
                }}
                className={`w-full rounded-xl py-2.5 text-xs font-bold ${
                  collected
                    ? 'bg-[#14532d] text-[#86efac]'
                    : 'bg-[#f0b43c] text-[#111820] hover:bg-[#f6c45b] cursor-pointer'
                }`}
              >
                {collected ? 'Daily Earnings Collected' : `Collect ${formatINR(bizIncome)}`}
              </button>
            </div>
          )}

          {tab === 'bedroom' && (
            <div className="space-y-3 text-center">
              <p className="text-sm text-white/75">
                Rest inside your luxury bedroom to restore your health straight to <strong>100 HP</strong>.
              </p>
              <button
                type="button"
                onClick={() => {
                  onRestHeal();
                  onClose();
                }}
                className="w-full rounded-xl bg-[#22c55e] py-2.5 text-sm font-bold text-[#052e16] hover:bg-[#4ade80] cursor-pointer"
              >
                Sleep & Restore 100 HP
              </button>
            </div>
          )}

          {tab === 'elevator' && (
            <div className="flex flex-col gap-2">
              {[
                'Ground Lobby · Reception & Entrance Gate',
                'Floor 1 · Living Room & TV',
                'Floor 2 · Master Bedroom & Workspace',
                'Floor 3 · Rooftop Skyline Deck',
              ].map((fl) => (
                <button
                  key={fl}
                  type="button"
                  onClick={() => setFloor(fl)}
                  className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold cursor-pointer ${
                    floor === fl
                      ? 'border-[#f0b43c] bg-[#f0b43c]/20 text-[#fde68a]'
                      : 'border-white/10 bg-white/5 text-white/80 hover:bg-white/12'
                  }`}
                >
                  {fl}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
