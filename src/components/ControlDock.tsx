import {
  Award,
  Car,
  ChevronDown,
  ChevronUp,
  Code2,
  Footprints,
  Pause,
  Plane,
  Play,
  RotateCcw,
  Truck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { COIN_REWARDS, type ActiveVehicle, type CameraPreset, type HudSnapshot } from '../game/types';

interface ControlDockProps {
  hud: HudSnapshot;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onWalkSpeedChange: (val: number) => void;
  onSprintSpeedChange: (val: number) => void;
  onVehicleChange: (vehicle: ActiveVehicle) => void;
  onCameraChange: (preset: CameraPreset) => void;
  onToggleMute: () => void;
  onPauseToggle: () => void;
  onRestart: () => void;
  onOpenRewards: () => void;
  onOpenSource: () => void;
}

const CAMERA_OPTIONS: { id: CameraPreset; label: string }[] = [
  { id: 'street', label: 'Close' },
  { id: 'chase', label: 'Mid' },
  { id: 'far', label: 'Far' },
  { id: 'overhead', label: 'Sky' },
];

export function ControlDock({
  hud,
  collapsed,
  onToggleCollapse,
  onWalkSpeedChange,
  onSprintSpeedChange,
  onVehicleChange,
  onCameraChange,
  onToggleMute,
  onPauseToggle,
  onRestart,
  onOpenRewards,
  onOpenSource,
}: ControlDockProps) {
  return (
    <div
      className="pointer-events-none fixed bottom-3 left-1/2 z-20 flex w-[min(980px,96vw)] flex-col items-center transition-transform duration-200 ease-out"
      style={{
        transform: collapsed
          ? 'translate(-50%, calc(100% - 34px))'
          : 'translate(-50%, 0)',
      }}
    >
      {/* Collapse / Expand tab */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="pointer-events-auto mb-1 flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[#0f1720]/90 px-3.5 py-1 text-xs font-medium text-white/85 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        aria-expanded={!collapsed}
      >
        {collapsed ? (
          <ChevronUp className="h-3.5 w-3.5" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5" />
        )}
        {collapsed ? 'Show Controls' : 'Hide Controls'}
      </button>

      {/* Main Dock Bar (solid RGBA surface — zero backdrop-blur over WebGL) */}
      <div className="pointer-events-auto flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border border-white/15 bg-[#0f1720]/92 px-3.5 py-2.5 text-[#f4f7fa] shadow-xl">
        {/* Seamless Vehicle Switcher: Foot | Car | Plane */}
        <div className="flex items-center gap-1 rounded-lg bg-white/8 p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onVehicleChange('foot')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              hud.activeVehicle === 'foot'
                ? 'bg-[#f0b43c] text-[#111820]'
                : 'text-white/75 hover:text-white'
            }`}
          >
            <Footprints className="h-3.5 w-3.5" />
            Foot
          </button>
          <button
            type="button"
            onClick={() => onVehicleChange('car')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              hud.activeVehicle === 'car'
                ? 'bg-[#f0b43c] text-[#111820]'
                : 'text-white/75 hover:text-white'
            }`}
          >
            <Car className="h-3.5 w-3.5" />
            Car
          </button>
          <button
            type="button"
            onClick={() => onVehicleChange('bicycle')}
            className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              hud.activeVehicle === 'bicycle'
                ? 'bg-[#f0b43c] text-[#111820]'
                : 'text-white/75 hover:text-white'
            }`}
          >
            Cycle
          </button>
          <button
            type="button"
            onClick={() => onVehicleChange('truck')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              hud.activeVehicle === 'truck'
                ? 'bg-[#f0b43c] text-[#111820]'
                : 'text-white/75 hover:text-white'
            }`}
          >
            <Truck className="h-3.5 w-3.5" />
            Truck
          </button>
          <button
            type="button"
            onClick={() => onVehicleChange('plane')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              hud.activeVehicle === 'plane'
                ? 'bg-[#f0b43c] text-[#111820]'
                : 'text-white/75 hover:text-white'
            }`}
          >
            <Plane className="h-3.5 w-3.5" />
            Plane
          </button>
        </div>

        {/* Walk & Sprint Speed Sliders (on foot tuning) */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <label className="flex items-center gap-1.5 text-xs text-white/80 whitespace-nowrap">
            <span>Walk</span>
            <input
              type="range"
              min={300}
              max={1000}
              step={50}
              value={hud.walkSpeed}
              onChange={(e) => onWalkSpeedChange(Number(e.target.value))}
              className="city-slider w-14"
              aria-label="Walk Speed"
            />
            <span className="w-7 font-mono text-[11px] tabular-nums text-white/95">
              {hud.walkSpeed}
            </span>
          </label>

          <label className="flex items-center gap-1.5 text-xs text-white/80 whitespace-nowrap">
            <span>Sprint</span>
            <input
              type="range"
              min={500}
              max={1600}
              step={50}
              value={hud.sprintSpeed}
              onChange={(e) => onSprintSpeedChange(Number(e.target.value))}
              className="city-slider w-14"
              aria-label="Sprint Speed"
            />
            <span className="w-8 font-mono text-[11px] tabular-nums text-white/95">
              {hud.sprintSpeed}
            </span>
          </label>
        </div>

        {/* Camera Presets */}
        <div className="hidden lg:flex items-center gap-1 rounded-lg bg-white/8 p-0.5 shrink-0">
          {CAMERA_OPTIONS.map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => onCameraChange(cam.id)}
              className={`rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                hud.cameraPreset === cam.id
                  ? 'bg-white/20 text-white'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              {cam.label}
            </button>
          ))}
        </div>

        {/* Functional Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenRewards}
            className="flex items-center gap-1.5 rounded-lg border border-[#f0b43c]/45 bg-[#f0b43c]/14 px-2.5 py-1.5 text-xs font-medium text-[#f6d27a] hover:bg-[#f0b43c]/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="View Coin Rewards"
          >
            <Award className="h-3.5 w-3.5" />
            <span className="font-mono tabular-nums">
              {hud.unlockedRewards.length}/{COIN_REWARDS.length}
            </span>
          </button>

          <button
            type="button"
            onClick={onPauseToggle}
            disabled={hud.phase === 'title'}
            className="flex items-center gap-1 rounded-lg border border-white/12 bg-white/6 px-2.5 py-1.5 text-xs font-medium text-white/90 hover:bg-white/14 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Pause or Resume (P)"
          >
            {hud.isGamePaused && hud.phase === 'paused' ? (
              <Play className="h-3.5 w-3.5" />
            ) : (
              <Pause className="h-3.5 w-3.5" />
            )}
            <span>{hud.isGamePaused && hud.phase === 'paused' ? 'Resume' : 'Pause'}</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="flex items-center gap-1 rounded-lg border border-white/12 bg-white/6 px-2.5 py-1.5 text-xs font-medium text-white/90 hover:bg-white/14 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Restart Game (R)"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restart</span>
          </button>

          <button
            type="button"
            onClick={onOpenSource}
            className="flex items-center gap-1 rounded-lg border border-white/12 bg-white/6 px-2.5 py-1.5 text-xs font-medium text-white/90 hover:bg-white/14 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="View ACityPlayer C++ files"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>C++</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 bg-white/6 text-white/85 hover:bg-white/14 hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            {hud.muted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
