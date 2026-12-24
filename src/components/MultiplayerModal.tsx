import React, { useEffect, useState } from 'react';
import { Copy, Check, Users, X } from 'lucide-react';

interface MultiplayerModalProps {
  open: boolean;
  onClose: () => void;
  connected: boolean;
  onlinePlayers: number;
  currentRoomId: string;
  currentName: string;
  onJoin: (roomId: string, name: string) => void;
}

export function MultiplayerModal({
  open,
  onClose,
  connected,
  onlinePlayers,
  currentRoomId,
  currentName,
  onJoin,
}: MultiplayerModalProps) {
  const [name, setName] = useState(currentName);
  const [roomId, setRoomId] = useState(currentRoomId);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setName(currentName);
      setRoomId(currentRoomId);
    }
  }, [open, currentName, currentRoomId]);

  if (!open) return null;

  const shareUrl = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(
    roomId.trim() || 'city-main'
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onJoin(roomId.trim() || 'city-main', name.trim() || 'Player');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Multiplayer Lobby"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-sm flex-col overflow-hidden rounded-xl border border-white/15 bg-[#121a24] text-[#f4f7fa] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-[#7dd3fc]" />
            <h2 className="text-base font-semibold tracking-tight text-white">Multiplayer</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close multiplayer dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/75 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 p-5">
          <div className="flex items-center justify-between rounded-lg bg-[#0d141d] px-3.5 py-2 text-xs">
            <span className="text-white/70">
              {connected ? 'Connected live' : 'Connecting...'}
            </span>
            <span className="font-mono font-semibold text-[#f0b43c] tabular-nums">
              {onlinePlayers} online
            </span>
          </div>

          <label className="flex flex-col gap-1 text-xs text-white/80">
            <span>Your Name</span>
            <input
              type="text"
              maxLength={16}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Player"
              className="rounded-lg border border-white/15 bg-[#0c131b] px-3 py-2 text-sm text-white outline-none focus:border-[#f0b43c]"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs text-white/80">
            <span>Room Code</span>
            <input
              type="text"
              maxLength={24}
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="city-main"
              className="rounded-lg border border-white/15 bg-[#0c131b] px-3 py-2 font-mono text-sm text-white outline-none focus:border-[#f0b43c]"
            />
          </label>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopy}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/6 px-3 py-2 text-xs font-medium text-white/90 hover:bg-white/14 transition-colors cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#4ade80]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Link Copied' : 'Copy Invite'}
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-[#f0b43c] px-4 py-2 text-xs font-semibold text-[#111820] hover:bg-[#f6c45b] transition-colors cursor-pointer"
            >
              Join Room
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
