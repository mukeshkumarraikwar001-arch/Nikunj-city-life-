import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, CircleDot, Smartphone } from 'lucide-react';
import { SteeringWheel } from './SteeringWheel';

export type SteerMode = 'steering' | 'buttons' | 'tilt';

const STORAGE_STEER_MODE_KEY = 'nikunj_car_steer_mode_v1';

interface DriveSteerControlsProps {
  onSteer: (steer: number) => void; // -1 (left) .. 1 (right)
  size?: number;
}

function readInitialMode(): SteerMode {
  try {
    const saved = window.localStorage.getItem(STORAGE_STEER_MODE_KEY);
    if (saved === 'steering' || saved === 'buttons' || saved === 'tilt') return saved;
  } catch {
    // ignore storage errors
  }
  return 'steering';
}

export function DriveSteerControls({ onSteer, size = 130 }: DriveSteerControlsProps) {
  const [mode, setMode] = useState<SteerMode>(readInitialMode);
  const [leftHeld, setLeftHeld] = useState(false);
  const [rightHeld, setRightHeld] = useState(false);
  const [tiltDeg, setTiltDeg] = useState(0);
  const [gyroStatus, setGyroStatus] = useState<'idle' | 'active' | 'denied' | 'unsupported'>('idle');

  const selectMode = async (next: SteerMode) => {
    setMode(next);
    setLeftHeld(false);
    setRightHeld(false);
    onSteer(0);
    try {
      window.localStorage.setItem(STORAGE_STEER_MODE_KEY, next);
    } catch {
      // ignore storage errors
    }

    if (next === 'tilt') {
      if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
        setGyroStatus('unsupported');
        return;
      }
      const DOE = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (typeof DOE.requestPermission === 'function') {
        try {
          const perm = await DOE.requestPermission();
          setGyroStatus(perm === 'granted' ? 'active' : 'denied');
        } catch {
          setGyroStatus('denied');
        }
      } else {
        setGyroStatus('active');
      }
    }
  };

  // Left / Right Arrow button steering output
  useEffect(() => {
    if (mode !== 'buttons') return;
    const val = (rightHeld ? 1 : 0) - (leftHeld ? 1 : 0);
    onSteer(val);
    return () => {
      onSteer(0);
    };
  }, [mode, leftHeld, rightHeld, onSteer]);

  // Mobile Gyroscope Tilt steering (works portrait or landscape!)
  useEffect(() => {
    if (mode !== 'tilt' || gyroStatus !== 'active') return;
    const onOrientation = (ev: DeviceOrientationEvent) => {
      const isLandscape = window.innerWidth > window.innerHeight;
      // In landscape, beta controls left/right tilt; in portrait, gamma controls left/right tilt
      const raw = isLandscape ? (ev.beta ?? 0) : (ev.gamma ?? 0);
      const clamped = Math.max(-28, Math.min(28, raw));
      setTiltDeg(Math.round(clamped));
      const deadzone = 3.0;
      if (Math.abs(clamped) < deadzone) {
        onSteer(0);
      } else {
        const normalized = Math.sign(clamped) * ((Math.abs(clamped) - deadzone) / (28 - deadzone));
        onSteer(Math.max(-1, Math.min(1, normalized)));
      }
    };
    window.addEventListener('deviceorientation', onOrientation);
    return () => {
      window.removeEventListener('deviceorientation', onOrientation);
      onSteer(0);
    };
  }, [mode, gyroStatus, onSteer]);

  const tiltPercent = ((tiltDeg + 28) / 56) * 100;

  return (
    <div className="flex flex-col items-start gap-2 select-none">
      {/* Compact 3-Mode Car Control Switcher: Steering | Left/Right Buttons | Tilt Phone */}
      <div
        className="flex items-center gap-1 rounded-xl border border-white/18 bg-[#0f1720]/90 p-1 shadow-lg"
        role="radiogroup"
        aria-label="Car steering mode"
      >
        <button
          type="button"
          onClick={() => selectMode('steering')}
          title="Steering Wheel"
          aria-pressed={mode === 'steering'}
          className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold transition-colors cursor-pointer ${
            mode === 'steering'
              ? 'bg-[#f0b43c] text-[#111820]'
              : 'text-white/75 hover:bg-white/10 hover:text-white'
          }`}
        >
          <CircleDot className="h-3 w-3" />
          <span>Wheel</span>
        </button>
        <button
          type="button"
          onClick={() => selectMode('buttons')}
          title="Left / Right Buttons"
          aria-pressed={mode === 'buttons'}
          className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold transition-colors cursor-pointer ${
            mode === 'buttons'
              ? 'bg-[#f0b43c] text-[#111820]'
              : 'text-white/75 hover:bg-white/10 hover:text-white'
          }`}
        >
          <ChevronLeft className="h-3 w-3 -mr-1.5" />
          <ChevronRight className="h-3 w-3" />
          <span>Buttons</span>
        </button>
        <button
          type="button"
          onClick={() => selectMode('tilt')}
          title="Tilt Phone (Gyroscope)"
          aria-pressed={mode === 'tilt'}
          className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold transition-colors cursor-pointer ${
            mode === 'tilt'
              ? 'bg-[#f0b43c] text-[#111820]'
              : 'text-white/75 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Smartphone className="h-3 w-3" />
          <span>Tilt</span>
        </button>
      </div>

      {/* Active Control Surface */}
      {mode === 'steering' && (
        <SteeringWheel onSteer={onSteer} size={size} />
      )}

      {mode === 'buttons' && (
        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            aria-label="Steer Left"
            onPointerDown={() => setLeftHeld(true)}
            onPointerUp={() => setLeftHeld(false)}
            onPointerCancel={() => setLeftHeld(false)}
            onPointerLeave={() => setLeftHeld(false)}
            className={`flex h-16 w-16 items-center justify-center rounded-2xl border-2 shadow-xl transition-transform cursor-pointer ${
              leftHeld
                ? 'scale-95 border-[#f0b43c] bg-[#f0b43c] text-[#111820]'
                : 'border-white/25 bg-[#0f1720]/88 text-white hover:bg-[#1a2634]'
            }`}
          >
            <ChevronLeft className="h-8 w-8" />
          </button>
          <button
            type="button"
            aria-label="Steer Right"
            onPointerDown={() => setRightHeld(true)}
            onPointerUp={() => setRightHeld(false)}
            onPointerCancel={() => setRightHeld(false)}
            onPointerLeave={() => setRightHeld(false)}
            className={`flex h-16 w-16 items-center justify-center rounded-2xl border-2 shadow-xl transition-transform cursor-pointer ${
              rightHeld
                ? 'scale-95 border-[#f0b43c] bg-[#f0b43c] text-[#111820]'
                : 'border-white/25 bg-[#0f1720]/88 text-white hover:bg-[#1a2634]'
            }`}
          >
            <ChevronRight className="h-8 w-8" />
          </button>
        </div>
      )}

      {mode === 'tilt' && (
        <div className="flex w-[196px] flex-col gap-1.5 rounded-2xl border border-white/20 bg-[#0f1720]/90 p-3 text-white shadow-xl">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#7dd3fc] flex items-center gap-1">
              <Smartphone className="h-3.5 w-3.5" />
              Tilt Phone
            </span>
            <span className="font-mono text-[#f0b43c]">{tiltDeg}°</span>
          </div>
          <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-white/15">
            <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/50" />
            <div
              className="absolute top-0.5 bottom-0.5 h-1.5 w-4 -translate-x-1/2 rounded-full bg-[#f0b43c] transition-[left] duration-75"
              style={{ left: `${tiltPercent}%` }}
            />
          </div>
          <div className="text-[10px] text-white/65 leading-tight">
            {gyroStatus === 'active'
              ? 'Rotate mobile left/right to steer!'
              : gyroStatus === 'denied'
                ? 'Motion access blocked — allow sensor or use Buttons.'
                : 'No gyro sensor on PC — use on mobile phone!'}
          </div>
          {/* Subtle fallback test arrows if user wants quick steer in Tilt view on desktop */}
          {gyroStatus !== 'active' && (
            <div className="flex gap-2 pt-0.5">
              <button
                type="button"
                onPointerDown={() => onSteer(-1)}
                onPointerUp={() => onSteer(0)}
                onPointerLeave={() => onSteer(0)}
                className="flex-1 rounded-lg bg-white/12 py-1 text-[10px] font-bold hover:bg-white/20 cursor-pointer"
              >
                ◀ Left
              </button>
              <button
                type="button"
                onPointerDown={() => onSteer(1)}
                onPointerUp={() => onSteer(0)}
                onPointerLeave={() => onSteer(0)}
                className="flex-1 rounded-lg bg-white/12 py-1 text-[10px] font-bold hover:bg-white/20 cursor-pointer"
              >
                Right ▶
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
