import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

interface AnalogJoystickProps {
  onMove: (x: number, y: number) => void;
  size?: number;
}

/**
 * Smooth round analog thumbstick (replaces square WASD buttons).
 * Supports multi-touch and mouse drag with pointer capture.
 */
export function AnalogJoystick({ onMove, size = 116 }: AnalogJoystickProps) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const maxRadius = size * 0.34;
  const knobSize = Math.round(size * 0.42);

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist > maxRadius) {
      const scale = maxRadius / dist;
      dx *= scale;
      dy *= scale;
    }

    setKnobOffset({ x: dx, y: dy });

    // Normalize to [-1, 1] with positive Y = forward (up on screen)
    const normX = Math.abs(dx) < 3 ? 0 : dx / maxRadius;
    const normY = Math.abs(dy) < 3 ? 0 : -dy / maxRadius;
    onMove(normX, normY);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    pointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setActive(true);
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    pointerIdRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    setActive(false);
    setKnobOffset({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Movement joystick"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      className="relative flex select-none touch-none items-center justify-center rounded-full border-2 border-white/25 bg-[#0f1720]/62 shadow-lg cursor-grab active:cursor-grabbing"
      style={{ width: size, height: size }}
    >
      {/* Subtle directional cross ticks */}
      <div className="pointer-events-none absolute inset-2.5 rounded-full border border-white/12" />
      <div className="pointer-events-none absolute h-2 w-0.5 rounded-full bg-white/30 top-2" />
      <div className="pointer-events-none absolute h-2 w-0.5 rounded-full bg-white/30 bottom-2" />
      <div className="pointer-events-none absolute w-2 h-0.5 rounded-full bg-white/30 left-2" />
      <div className="pointer-events-none absolute w-2 h-0.5 rounded-full bg-white/30 right-2" />

      {/* Inner movable round thumb knob */}
      <div
        className={`pointer-events-none flex items-center justify-center rounded-full border-2 shadow-md transition-colors duration-100 ${
          active
            ? 'border-[#ffe29e] bg-[#f0b43c]'
            : 'border-white/55 bg-[#f0b43c]/90'
        }`}
        style={{
          width: knobSize,
          height: knobSize,
          transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          transition: active ? 'none' : 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div className="h-3 w-3 rounded-full bg-[#0f1720]/40" />
      </div>
    </div>
  );
}
