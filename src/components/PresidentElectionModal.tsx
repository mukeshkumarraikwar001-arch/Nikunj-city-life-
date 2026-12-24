import { useState } from 'react';
import { Award, CalendarDays, Vote, X } from 'lucide-react';
import { POLITICAL_PARTIES, PRESIDENT_POLICIES } from '../game/gtaUpdateLogic';

interface PresidentElectionModalProps {
  open: boolean;
  onClose: () => void;
  onPolicyBonus: (amount: number, label: string) => void;
}

export function PresidentElectionModal({
  open,
  onClose,
  onPolicyBonus,
}: PresidentElectionModalProps) {
  const [day, setDay] = useState(1);
  const [votes, setVotes] = useState<Record<string, number>>(() =>
    Object.fromEntries(POLITICAL_PARTIES.map((p) => [p.id, p.baseVotes]))
  );
  const [votedId, setVotedId] = useState<string | null>(null);
  const [president, setPresident] = useState<string>('Aarav Sharma');
  const [policyId, setPolicyId] = useState<string>('biz_boost');

  if (!open) return null;
  const totalVotes = Object.values(votes).reduce((a, b) => a + b, 0) || 1;

  const advanceElection = () => {
    const nextDay = day >= 7 ? 1 : day + 1;
    setDay(nextDay);
    if (nextDay === 7) {
      const winner = POLITICAL_PARTIES.reduce((best, p) =>
        (votes[p.id] ?? 0) > (votes[best.id] ?? 0) ? p : best
      );
      setPresident(winner.candidate);
      onPolicyBonus(5000, `Election Winner: ${winner.candidate}! +₹5,000 Citizen Bonus`);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3">
      <div className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#c084fc]/40 bg-[#101224] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#c084fc]/20 text-[#c084fc]">
              <Vote className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">City Elections & President</h2>
              <p className="text-[11px] text-white/60">
                President: <strong className="text-[#f0b43c]">{president}</strong> · Day {day}/7
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Elections"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto p-4">
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-[#f0b43c]" />
              <span>Election Cycle Day {day} of 7</span>
            </div>
            <button
              type="button"
              onClick={advanceElection}
              className="rounded-lg bg-[#f0b43c] px-3 py-1 text-xs font-bold text-[#111820] hover:bg-[#f6c45b] cursor-pointer"
            >
              {day === 6 ? 'Count Final Votes' : 'Next Day'}
            </button>
          </div>

          <div className="space-y-2">
            {POLITICAL_PARTIES.map((p) => {
              const pct = Math.round(((votes[p.id] ?? 0) / totalVotes) * 100);
              return (
                <div key={p.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold" style={{ color: p.colorHex }}>
                        {p.candidate} · {p.name}
                      </div>
                      <div className="text-[11px] text-white/60">{p.slogan}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setVotes((prev) => ({ ...prev, [p.id]: (prev[p.id] ?? 0) + 12 }));
                        setVotedId(p.id);
                      }}
                      className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                        votedId === p.id
                          ? 'bg-[#22c55e] text-[#052e16]'
                          : 'bg-white/12 text-white hover:bg-white/22'
                      }`}
                    >
                      {votedId === p.id ? 'Supported' : 'Vote'}
                    </button>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: p.colorHex }}
                    />
                  </div>
                  <div className="mt-1 text-right font-mono text-[10px] text-white/55">
                    {pct}% share
                  </div>
                </div>
              );
            })}
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#f0b43c]">
              <Award className="h-3.5 w-3.5" /> Active City Policy
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PRESIDENT_POLICIES.map((pol) => (
                <button
                  key={pol.id}
                  type="button"
                  onClick={() => setPolicyId(pol.id)}
                  className={`rounded-xl border p-2.5 text-left text-xs cursor-pointer ${
                    policyId === pol.id
                      ? 'border-[#f0b43c] bg-[#f0b43c]/18 text-white'
                      : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/12'
                  }`}
                >
                  <div className="font-bold">{pol.title}</div>
                  <div className="mt-0.5 text-[10px] text-white/60">{pol.description}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
