import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Landmark, X } from 'lucide-react';
import { formatINR } from '../game/infiniteWorldLogic';

interface BankAtmModalProps {
  open: boolean;
  onClose: () => void;
  wallet: number;
  bankBalance: number;
  onDeposit: (amount: number) => boolean;
  onWithdraw: (amount: number) => boolean;
}

const QUICK_AMOUNTS = [1000, 5000, 10000, 50000];

export function BankAtmModal({
  open,
  onClose,
  wallet,
  bankBalance,
  onDeposit,
  onWithdraw,
}: BankAtmModalProps) {
  const [status, setStatus] = useState('Teller: "Welcome to Nikunj Reserve Bank & ATM."');
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3">
      <div className="w-full max-w-md rounded-2xl border border-[#facc15]/40 bg-[#0d1522] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#facc15]/20 text-[#facc15]">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Nikunj Reserve Bank · ATM</h2>
              <p className="text-[11px] text-white/60">Counters · Vault · 24x7 ATM Services</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Bank ATM"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 p-4">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="text-[11px] uppercase tracking-wider text-white/55">Wallet Cash</div>
            <div className="mt-1 font-mono text-lg font-bold text-[#4ade80]">{formatINR(wallet)}</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="text-[11px] uppercase tracking-wider text-white/55">Bank Balance</div>
            <div className="mt-1 font-mono text-lg font-bold text-[#38bdf8]">{formatINR(bankBalance)}</div>
          </div>
        </div>

        <div className="border-y border-white/10 bg-[#121e31] px-4 py-2 text-xs text-[#fde68a]">
          {status}
        </div>

        <div className="space-y-3 p-4">
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#4ade80]">
              <ArrowDownLeft className="h-3.5 w-3.5" /> Deposit to Bank
            </div>
            <div className="grid grid-cols-4 gap-2">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={`dep-${amt}`}
                  type="button"
                  disabled={wallet < amt}
                  onClick={() => {
                    if (onDeposit(amt)) setStatus(`Deposited ${formatINR(amt)} safely into your bank account.`);
                  }}
                  className={`rounded-lg py-2 font-mono text-[11px] font-bold ${
                    wallet >= amt
                      ? 'bg-[#166534] text-white hover:bg-[#15803d] cursor-pointer'
                      : 'bg-white/8 text-white/35 cursor-not-allowed'
                  }`}
                >
                  +{amt >= 1000 ? `${amt / 1000}K` : amt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#38bdf8]">
              <ArrowUpRight className="h-3.5 w-3.5" /> Withdraw Cash
            </div>
            <div className="grid grid-cols-4 gap-2">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={`wd-${amt}`}
                  type="button"
                  disabled={bankBalance < amt}
                  onClick={() => {
                    if (onWithdraw(amt)) setStatus(`Withdrew ${formatINR(amt)} cash from ATM.`);
                  }}
                  className={`rounded-lg py-2 font-mono text-[11px] font-bold ${
                    bankBalance >= amt
                      ? 'bg-[#0369a1] text-white hover:bg-[#0284c7] cursor-pointer'
                      : 'bg-white/8 text-white/35 cursor-not-allowed'
                  }`}
                >
                  -{amt >= 1000 ? `${amt / 1000}K` : amt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
