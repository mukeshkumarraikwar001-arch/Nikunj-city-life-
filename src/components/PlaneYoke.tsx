import React, { useCallback, useRef, useState } from 'react';

interface PlaneYokeProps {
  onControl: (steerX: number, pitchY: number) => void; // steerX: -1..1, pitchY: -1 (down)..+1 (up)
  size?: number;
  steerOnly?: boolean;
}

export function PlaneYoke({ onControl, size = 148, steerOnly = false }: PlaneYokeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [bankDeg, setBankDeg] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  const updateFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxX = rect.width * 0.42;
      const maxY = rect.height * 0.36;

      const nx = Math.max(-1, Math.min(1, (clientX - cx) / maxX));
      // Pulling down (-clientY inverted) climbs or pushing up climbs? Intuitive arcade: drag UP = climb (+1), drag DOWN = descend (-1)
      const ny = steerOnly ? 0 : Math.max(-1, Math.min(1, (cy - clientY) / maxY));

      setBankDeg(nx * 52);
      setOffsetY(steerOnly ? 0 : -ny * 16);
      onControl(nx, ny);
    },
    [onControl, steerOnly]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.stopPropagation();
      e.preventDefault();
      pointerIdRef.current = e.pointerId;
      e.currentTarget.setPointerCapture(e.pointerId);
      updateFromPointer(e.clientX, e.clientY);
    },
    [updateFromPointer]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (pointerIdRef.current !== e.pointerId) return;
      e.stopPropagation();
      updateFromPointer(e.clientX, e.clientY);
    },
    [updateFromPointer]
  );

  const handleRelease = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (pointerIdRef.current !== e.pointerId) return;
      e.stopPropagation();
      pointerIdRef.current = null;
      setBankDeg(0);
      setOffsetY(0);
      onControl(0, 0);
    },
    [onControl]
  );

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handleRelease}
      onPointerCancel={handleRelease}
      role="application"
      aria-label="Airplane steering yoke"
      style={{ width: size, height: Math.round(size * 0.78), touchAction: 'none' }}
      className="relative flex select-none items-center justify-center cursor-grab active:cursor-grabbing"
    >
      {/* Subtle outer horizon ring showing pitch / bank neutral zone */}
      <div className="pointer-events-none absolute inset-0 rounded-full border border-white/22 bg-[#0f1720]/34" />
      <div className="pointer-events-none absolute left-4 right-4 top-1/2 h-px bg-[#7dd3fc]/35" />

      {/* Rotatable & Vertically Movable Aviation Control Yoke */}
      <div
        className="relative flex h-full w-full items-center justify-center transition-transform duration-75 will-change-transform"
        style={{
          transform: `translateY(${offsetY}px) rotate(${bankDeg}deg)`,
          filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.45))',
        }}
      >
        <svg viewBox="0 0 180 120" className="h-full w-full">
          {/* Left grip horn */}
          <path
            d="M28 18 C16 20 14 48 18 76 C21 90 36 92 48 84 L58 76 L58 58 L40 58 C34 52 34 32 40 24 C42 18 35 16 28 18 Z"
            fill="#1b242e"
            stroke="#7dd3fc"
            strokeWidth="2.5"
          />
          {/* Right grip horn */}
          <path
            d="M152 18 C164 20 166 48 162 76 C159 90 144 92 132 84 L122 76 L122 58 L140 58 C146 52 146 32 140 24 C138 18 145 16 152 18 Z"
            fill="#1b242e"
            stroke="#7dd3fc"
            strokeWidth="2.5"
          />
          {/* Horizontal yoke crossbar */}
          <rect
            x="40"
            y="60"
            width="100"
            height="22"
            rx="8"
            fill="#273443"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1.5"
          />
          {/* Center column */}
          <rect x="81" y="78" width="18" height="32" rx="5" fill="#172029" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
          {/* Center emblem */}
          <circle cx="90" cy="71" r="14" fill="#101821" stroke="#f0b43c" strokeWidth="2.4" />
          <path d="M82 72 L90 65 L98 72" fill="none" stroke="#7dd3fc" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
