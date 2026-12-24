import { useState } from 'react';
import { HeartPulse, Stethoscope, Users, X } from 'lucide-react';
import { formatINR } from '../game/infiniteWorldLogic';

interface HospitalModalProps {
  open: boolean;
  onClose: () => void;
  hp: number;
  maxHp: number;
  rupees: number;
  onTreat: (cost: number, healAmount: number, label: string) => boolean;
}

const TREATMENTS = [
  {
    id: 'checkup',
    title: 'Quick Clinic Checkup',
    doctor: 'Dr. Kavita Sharma',
    desc: 'Bandages, medicine & vitals check in Waiting Room.',
    heal: 40,
    cost: 500,
  },
  {
    id: 'emergency',
    title: 'Emergency Room Full Care',
    doctor: 'Dr. Arjun Nair (ER Chief)',
    desc: 'Complete ER treatment & recovery bed to restore full 100 HP.',
    heal: 100,
    cost: 1500,
  },
  {
    id: 'vip_suite',
    title: 'VIP Recovery Suite',
    doctor: 'Nurse Anjali & Care Team',
    desc: 'Private room, nutrition drip & instant full 100 HP recovery.',
    heal: 100,
    cost: 3000,
  },
];

export function HospitalModal({
  open,
  onClose,
  hp,
  maxHp,
  rupees,
  onTreat,
}: HospitalModalProps) {
  const [notice, setNotice] = useState('Receptionist: "Welcome to Nikunj Multi-Speciality Hospital."');
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3">
      <div className="w-full max-w-lg rounded-2xl border border-[#2dd4bf]/40 bg-[#0b161b] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0d9488]/25 text-[#2dd4bf]">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Nikunj Multi-Speciality Hospital</h2>
              <p className="text-[11px] text-white/65">
                HP: <span className="font-mono font-bold text-[#4ade80]">{hp}/{maxHp}</span> · Wallet:{' '}
                <span className="font-mono font-bold text-[#f0b43c]">{formatINR(rupees)}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Hospital"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-white/10 bg-[#0f2329] px-4 py-2 text-xs text-[#99f6e4]">
          {notice}
        </div>

        {/* Live Ward Summary */}
        <div className="grid grid-cols-3 gap-2 px-4 pt-3 text-center text-[11px]">
          <div className="rounded-xl border border-white/10 bg-white/5 p-2">
            <Stethoscope className="mx-auto mb-1 h-4 w-4 text-[#2dd4bf]" />
            <div className="font-bold">6 Doctors</div>
            <div className="text-white/50">On Duty</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-2">
            <Users className="mx-auto mb-1 h-4 w-4 text-[#facc15]" />
            <div className="font-bold">14 Patients</div>
            <div className="text-white/50">Beds Active</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-2">
            <HeartPulse className="mx-auto mb-1 h-4 w-4 text-[#f87171]" />
            <div className="font-bold">3 Ambulances</div>
            <div className="text-white/50">ER Ready</div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 p-4">
          {TREATMENTS.map((t) => {
            const canAfford = rupees >= t.cost;
            return (
              <div
                key={t.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-3"
              >
                <div>
                  <div className="text-sm font-bold text-white">{t.title}</div>
                  <div className="text-[11px] text-[#5eead4]">{t.doctor}</div>
                  <div className="mt-0.5 text-[11px] text-white/60">{t.desc}</div>
                </div>
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => {
                    const ok = onTreat(t.cost, t.heal, t.title);
                    if (ok) {
                      setNotice(`${t.doctor}: "Treatment complete! Rest well — HP restored."`);
                    } else {
                      setNotice(`Need ${formatINR(t.cost)} for ${t.title}.`);
                    }
                  }}
                  className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                    canAfford
                      ? 'bg-[#14b8a6] text-[#052e2b] hover:bg-[#2dd4bf] cursor-pointer'
                      : 'bg-white/10 text-white/40 cursor-not-allowed'
                  }`}
                >
                  {formatINR(t.cost)}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
