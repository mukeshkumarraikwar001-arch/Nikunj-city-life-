import React, { useCallback, useRef, useState } from 'react';

interface SteeringWheelProps {
  onSteer: (value: number) => void; // -1 (left) to +1 (right)
  size?: number;
}

export function SteeringWheel({ onSteer, size = 122 }: SteeringWheelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const startAngleRef = useRef(0);
  const [angleDeg, setAngleDeg] = useState(0);

  const getSteerAngle = useCallback((clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(clientY - cy, clientX - cx);
  }, []);

  const updateFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const current = getSteerAngle(clientX, clientY);
      let delta = current - startAngleRef.current;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;

      const maxRad = (115 * Math.PI) / 180;
      const clamped = Math.max(-maxRad, Math.min(maxRad, delta));
      const deg = (clamped * 180) / Math.PI;
      setAngleDeg(deg);
      onSteer(clamped / maxRad);
    },
    [getSteerAngle, onSteer]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.stopPropagation();
      e.preventDefault();
      pointerIdRef.current = e.pointerId;
      e.currentTarget.setPointerCapture(e.pointerId);
      startAngleRef.current = getSteerAngle(e.clientX, e.clientY);

      // Instant gentle steer if tapping near left/right edge
      const el = containerRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        if (Math.abs(nx) > 0.35) {
          const initial = Math.max(-0.55, Math.min(0.55, nx * 0.55));
          setAngleDeg(initial * 115);
          onSteer(initial);
          startAngleRef.current -= initial * ((115 * Math.PI) / 180);
        }
      }
    },
    [getSteerAngle, onSteer]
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
      setAngleDeg(0);
      onSteer(0);
    },
    [onSteer]
  );

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handleRelease}
      onPointerCancel={handleRelease}
      role="slider"
      aria-label="Car steering wheel"
      aria-valuemin={-100}
      aria-valuemax={100}
      aria-valuenow={Math.round((angleDeg / 115) * 100)}
      style={{ width: size, height: size, touchAction: 'none' }}
      className="relative flex select-none items-center justify-center rounded-full cursor-grab active:cursor-grabbing"
    >
      <div
        className="relative h-full w-full rounded-full transition-transform duration-75 will-change-transform"
        style={{
          transform: `rotate(${angleDeg}deg)`,
          boxShadow: '0 10px 26px rgba(0,0,0,0.48)',
        }}
      >
        <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow">
          {/* Outer dark grip ring */}
          <circle
            cx="60"
            cy="60"
            r="50"
            fill="rgba(15, 23, 32, 0.28)"
            stroke="#1b232d"
            strokeWidth="13"
          />
          {/* Subtle inner rim highlight */}
          <circle
            cx="60"
            cy="60"
            r="46"
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1.5"
          />
          {/* Outer chrome trim */}
          <circle
            cx="60"
            cy="60"
            r="55.5"
            fill="none"
            stroke="rgba(255,255,255,0.24)"
            strokeWidth="1.5"
          />
          {/* Amber top-center rally stripe */}
          <rect x="55.5" y="4.5" width="9" height="12.5" rx="3" fill="#f0b43c" />
          {/* Left spoke */}
          <path d="M16 56 L47 55 L47 65 L16 64 Z" fill="#2c3745" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          {/* Right spoke */}
          <path d="M73 55 L104 56 L104 64 L73 65 Z" fill="#2c3745" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          {/* Bottom spoke */}
          <path d="M53 72 L67 72 L65 104 L55 104 Z" fill="#2c3745" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          {/* Center airbag hub */}
          <circle cx="60" cy="60" r="18" fill="#151d26" stroke="#f0b43c" strokeWidth="2.4" />
          <circle cx="60" cy="60" r="7" fill="rgba(240,180,60,0.28)" />
        </svg>
      </div>
    </div>
  );
}
