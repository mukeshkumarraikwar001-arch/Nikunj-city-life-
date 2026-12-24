import { Check, Copy, Download, X } from 'lucide-react';
import { useState } from 'react';
import { formatCityPlayerCpp, formatCityPlayerHeader } from '../game/cityPlayerCpp';

interface CitySourceDrawerProps {
  open: boolean;
  onClose: () => void;
  walkSpeed: number;
  sprintSpeed: number;
}

export function CitySourceDrawer({
  open,
  onClose,
  walkSpeed,
  sprintSpeed,
}: CitySourceDrawerProps) {
  const [tab, setTab] = useState<'cpp' | 'h'>('cpp');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const content =
    tab === 'h'
      ? formatCityPlayerHeader(walkSpeed, sprintSpeed)
      : formatCityPlayerCpp();

  const fileName = tab === 'h' ? 'CityPlayer.h' : 'CityPlayer.cpp';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted sandbox
    }
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="ACityPlayer C++ source"
      onClick={onClose}
    >
      <div
        className="flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-white/15 bg-[#121a24] text-[#f4f7fa] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-4">
            <h2 className="text-base font-semibold tracking-tight text-white whitespace-nowrap">
              ACityPlayer Source
            </h2>
            <div className="flex items-center gap-1 rounded-lg bg-white/8 p-0.5">
              <button
                type="button"
                onClick={() => setTab('cpp')}
                className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  tab === 'cpp'
                    ? 'bg-[#f0b43c] text-[#111820]'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                CityPlayer.cpp
              </button>
              <button
                type="button"
                onClick={() => setTab('h')}
                className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  tab === 'h'
                    ? 'bg-[#f0b43c] text-[#111820]'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                CityPlayer.h
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 rounded-lg bg-[#f0b43c] px-3 py-1.5 text-xs font-semibold text-[#111820] hover:bg-[#f6c45b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white/90 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#f0b43c]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close source viewer"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/75 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between border-b border-white/8 bg-[#0e151d] px-5 py-2 text-xs text-white/60">
          <span>
            WalkSpeed {walkSpeed} · SprintSpeed {sprintSpeed}
          </span>
          <span>Live synced from controls</span>
        </div>

        <pre className="flex-1 overflow-auto bg-[#0b1118] p-5 font-mono text-xs leading-relaxed text-[#dbe5ee] select-text">
          <code>{content}</code>
        </pre>
      </div>
    </div>
  );
}
