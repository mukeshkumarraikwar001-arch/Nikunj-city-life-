import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import { useRef } from 'react';

interface CameraLookPadProps {
  onLook: (dYaw: number, dPitch: number) => void;
  onReset: () => void;
}

export function CameraLookPad({ onLook, onReset }: CameraLookPadProps) {
  const timerRef = useRef<number | null>(null);

  const startHold = (dYaw: number, dPitch: number) => {
    stopHold();
    onLook(dYaw, dPitch);
    timerRef.current = window.setInterval(() => {
      onLook(dYaw, dPitch);
    }, 32);
  };

  const stopHold = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const btnCls =
    'flex h-8 w-8 items-center justify-center rounded-lg border border-white/22 bg-[#0d1520]/90 text-white/95 shadow-md active:scale-95 hover:bg-[#1e2d40] cursor-pointer';

  return (
    <div
      className="fixed right-4 top-20 z-20 flex flex-col items-center gap-1 select-none"
      style={{ touchAction: 'none' }}
      aria-label="Camera Look Controls"
    >
      <div className="rounded-md bg-[#0d1520]/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/90 shadow">
        Look
      </div>
      <button
        type="button"
        aria-label="Look Up"
        title="Look Up (Upar Dekho)"
        className={btnCls}
        onPointerDown={() => startHold(0, -0.055)}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Look Left"
          title="Look Left"
          className={btnCls}
          onPointerDown={() => startHold(0.065, 0)}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Reset Camera Look"
          title="Center View"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#f0b43c]/60 bg-[#0d1520]/85 text-[#f0b43c] hover:bg-[#1e2d40] cursor-pointer"
          onClick={onReset}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Look Right"
          title="Look Right"
          className={btnCls}
          onPointerDown={() => startHold(-0.065, 0)}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      <button
        type="button"
        aria-label="Look Down"
        title="Look Down (Neeche Dekho)"
        className={btnCls}
        onPointerDown={() => startHold(0, 0.055)}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
      >
        <ArrowDown className="h-4 w-4" />
      </button>
    </div>
  );
}
