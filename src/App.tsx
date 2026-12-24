import {
  ArrowDown,
  ArrowUp,
  Award,
  Car,
  Crosshair,
  Eye,
  Heart,
  Maximize2,
  Minimize2,
  Music,
  Plane,
  RotateCw,
  ShoppingBag,
  Smartphone,
  Star,
  Target,
  Truck,
  Users,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnalogJoystick } from './components/AnalogJoystick';
import { CitySourceDrawer } from './components/CitySourceDrawer';
import { ControlDock } from './components/ControlDock';
import { GamePhone } from './components/GamePhone';
import { MultiplayerModal } from './components/MultiplayerModal';
import { PlaneYoke } from './components/PlaneYoke';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RewardsModal } from './components/RewardsModal';
import { DriveSteerControls } from './components/DriveSteerControls';
import {
  Briefcase,
  Clapperboard,
  Gift,
  Home,
  Map as MapIcon,
  Save,
  Store,
} from 'lucide-react';
import { AdRewardModal } from './components/AdRewardModal';
import { BribePolicePanel } from './components/BribePolicePanel';
import { CameraLookPad } from './components/CameraLookPad';
import { MissionArrowOverlay } from './components/MissionArrowOverlay';
import { GameIntroLoader, PLAYER_BUNDLES } from './components/GameIntroLoader';
import { MissionMapModal } from './components/MissionMapModal';
import { MissionRewardOverlay } from './components/MissionRewardOverlay';
import { PrisonModal } from './components/PrisonModal';
import { ShopInteriorModal } from './components/ShopInteriorModal';
import { ShopkeeperMissionModal } from './components/ShopkeeperMissionModal';
import { StoryCutsceneOverlay } from './components/StoryCutsceneOverlay';
import { StoryModeModal } from './components/StoryModeModal';
import { UltimateHubModal } from './components/UltimateHubModal';
import { WorldHubModal, type HubTab } from './components/WorldHubModal';
import { BankAtmModal } from './components/BankAtmModal';
import { CinemaModal } from './components/CinemaModal';
import { HomeHubModal } from './components/HomeHubModal';
import { HospitalModal } from './components/HospitalModal';
import { IndianMarketModal } from './components/IndianMarketModal';
import { PresidentElectionModal } from './components/PresidentElectionModal';
import { CityLifeEngine } from './game/CityLifeEngine';
import { formatINR } from './game/infiniteWorldLogic';
import type { ActiveVehicle, CameraPreset, HudSnapshot } from './game/types';
import nikunjCityDp from './assets/images/nikunj_city_dp_1797861053314.jpg';

const INITIAL_HUD: HudSnapshot = {
  phase: 'playing',
  mode: 'roam',
  worldMode: 'free_roam',
  currentRegion: 'Metro Central · Downtown',
  ownedBusinesses: [],
  timeMode: 'auto',
  weatherMode: 'clear',
  isDancing: false,
  isFlyingHelicopter: false,
  firstPersonManual: true,
  bankBalance: 20,
  ownedGuns: [],
  equippedGunId: null,
  completedMissions: [],
  activeVehicle: 'foot',
  nearbyVehicle: null,
  nearbyVehicleName: null,
  isGamePaused: false,
  coins: 0,
  wave: 1,
  waveCollected: 0,
  waveTotal: 34,
  bestCoins: 0,
  speedCmPerSec: 0,
  speedKmh: 0,
  altitudeMeters: 0,
  throttle: 0,
  isSprinting: false,
  isGrounded: true,
  combo: 0,
  comboTimer: 0,
  timeRemaining: 60,
  elapsedTime: 0,
  walkSpeed: 600,
  sprintSpeed: 1000,
  cameraPreset: 'chase',
  muted: false,
  lastCoinTime: 0,
  hitFlash: 0,
  hurtFlash: 0,
  hp: 100,
  maxHp: 100,
  wantedLevel: 0,
  bustedFlash: 0,
  insideHouseName: null,
  highwayKm: null,
  activeAirlinerName: null,
  airlinerViewMode: 'window_left',
  airlinerAutoFlight: false,
  multiplayerConnected: false,
  onlinePlayers: 1,
  roomId: 'city-main',
  playerName: 'Player',
  isScoped: false,
  isRidingBike: false,
  activeJobId: null,
  activeJobTitle: null,
  activeJobCargo: null,
  activeJobStage: 'idle',
  activeJobTargetName: null,
  activeJobDistanceM: 0,
  activeJobTimeLeft: 0,
  activeJobPayout: 0,
  ownedFleetIds: [],
  truckEngineLevel: 0,
  truckCargoLevel: 0,
  deliveriesCompleted: 0,
  transportTotalEarned: 0,
  roadFatalities: 0,
  rupees: 50_000,
  playerX: 0,
  playerZ: 12,
  nearbyShopkeeperId: null,
  nearbyShopkeeperName: null,
  nearbyShopkeeperRole: null,
  nearbyShopkeeperBuilding: null,
  activeShopMissionId: null,
  activeShopMissionTitle: null,
  activeShopMissionType: null,
  activeShopMissionDifficulty: null,
  activeShopMissionRewardInr: 0,
  activeShopMissionTargetName: null,
  activeShopMissionTargetX: 0,
  activeShopMissionTargetZ: 0,
  activeShopMissionDistanceM: 0,
  completedShopMissionIds: [],
  missionHistory: [],
  pendingMissionReward: null,
  ownedRupeeBusinessIds: [],
  hasSavedGame: false,
  lastSavedAt: null,
  graphicsQuality: 'medium',
  storyChapterIndex: 0,
  completedStoryCheckpointIds: [],
  activeStoryChapterTitle: null,
  activeStoryCheckpointTitle: null,
  activeStoryTargetName: null,
  activeStoryTargetX: 0,
  activeStoryTargetZ: 0,
  activeStoryDistanceM: 0,
  purchasedItemIds: [],
  shopkeeperEarnings: {},
  nearbyOpenShopId: null,
  nearbyOpenShopName: null,
  inPrison: false,
  prisonWorkProgress: 0,
  prisonRemainingSec: 120,
  prisonEscapeActive: false,
  storyChoices: {},
  storyScores: { civic: 0, syndicate: 0, shadow: 0 },
  storyEndingTitle: 'Ending: The Civic Legend',
  storyVoiceEnabled: true,
  activeCutscene: null,
  ownedPropertyIds: [],
  ownedDecorIds: [],
  hiredEmployees: {},
  completedCatalogMissionIds: [],
  activeCatalogMissionId: null,
  activeCatalogMissionTitle: null,
  activeCatalogMissionRewardInr: 0,
  activeCatalogMissionTargetName: null,
  activeCatalogMissionDistanceM: 0,
  gangName: 'Nikunj Crew',
  activeAd: null,
  nextAdInSec: 210,
  missionArrowAngleRad: null,
  missionArrowTargetName: null,
  missionArrowDistanceM: 0,
  missionArrowRewardInr: 0,
  missionProgressLabel: null,
  missionProgressPct: null,
  missionGiverApproaching: false,
  missionGiverDistanceM: 0,
  incomingMissionOffer: null,
  activeCompanionId: null,
  friendIds: [],
  turboRemainingSec: 0,
  turboCooldownSec: 0,
  flyingMode: false,
  ammo: 24,
  maxAmmo: 24,
  reloading: false,
  nearHospital: false,
  nearCinema: false,
  nearBankAtm: false,
  unlockedRewards: [],
  latestReward: null,
  webglError: null,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<CityLifeEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [sourceOpen, setSourceOpen] = useState(false);
  const [rewardsOpen, setRewardsOpen] = useState(false);
  const [multiplayerOpen, setMultiplayerOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [hubOpen, setHubOpen] = useState(false);
  const [hubTab, setHubTab] = useState<HubTab>('transport');
  const [missionMapOpen, setMissionMapOpen] = useState(false);
  const [shopkeeperModalId, setShopkeeperModalId] = useState<string | null>(null);
  const [storyOpen, setStoryOpen] = useState(false);
  const [shopsOpen, setShopsOpen] = useState(false);
  const [activeShopModalId, setActiveShopModalId] = useState<string | null>(null);
  const [ultimateOpen, setUltimateOpen] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [isCompactLandscape, setIsCompactLandscape] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [activeBundleId, setActiveBundleId] = useState('classic');
  const [cinemaOpen, setCinemaOpen] = useState(false);
  const [marketOpen, setMarketOpen] = useState(false);
  const [hospitalOpen, setHospitalOpen] = useState(false);
  const [bankAtmOpen, setBankAtmOpen] = useState(false);
  const [homeHubOpen, setHomeHubOpen] = useState(false);
  const [electionOpen, setElectionOpen] = useState(false);

  // Detect phone orientation: enforce landscape-only play (block vertical portrait)
  useEffect(() => {
    const checkLayout = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const portrait = h > w;
      const compactLand = w > h && h <= 540;
      setIsPortrait(portrait);
      setIsCompactLandscape(compactLand);
      engineRef.current?.setPortraitBlocked(portrait);
      if (compactLand) {
        setDockCollapsed(true);
      }
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    checkLayout();
    window.addEventListener('resize', checkLayout);
    window.addEventListener('orientationchange', checkLayout);
    document.addEventListener('fullscreenchange', checkLayout);
    return () => {
      window.removeEventListener('resize', checkLayout);
      window.removeEventListener('orientationchange', checkLayout);
      document.removeEventListener('fullscreenchange', checkLayout);
    };
  }, []);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const engine = new CityLifeEngine(el, (snapshot) => {
      setHud(snapshot);
    });
    engine.setPortraitBlocked(window.innerHeight > window.innerWidth);
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      if (e.code === 'KeyH') {
        setDockCollapsed((prev) => !prev);
      } else if (e.code === 'KeyT') {
        setPhoneOpen((prev) => !prev);
      } else if (e.code === 'KeyM') {
        setMissionMapOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleToggleFullscreenLandscape = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        const orientation = screen.orientation as ScreenOrientation & {
          lock?: (mode: string) => Promise<void>;
        };
        if (orientation && typeof orientation.lock === 'function') {
          await orientation.lock('landscape').catch(() => {});
        }
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen/orientation lock unavailable in sandboxed desktop iframes
    }
  }, []);

  const handleStart = useCallback(() => engineRef.current?.StartGame(), []);
  const handlePauseToggle = useCallback(() => engineRef.current?.PauseGame(), []);
  const handleRestart = useCallback(() => engineRef.current?.RestartGame(), []);
  const handleWalkChange = useCallback((v: number) => engineRef.current?.setWalkSpeed(v), []);
  const handleSprintChange = useCallback((v: number) => engineRef.current?.setSprintSpeed(v), []);
  const handleVehicleChange = useCallback((v: ActiveVehicle) => engineRef.current?.setActiveVehicle(v), []);
  const handleEnterExit = useCallback(() => engineRef.current?.enterOrExitNearbyVehicle(), []);
  const handleFire = useCallback(() => engineRef.current?.fireBlaster(), []);
  const handleToggleScope = useCallback(() => engineRef.current?.toggleScope(), []);
  const handleCapturePhoto = useCallback(
    () => engineRef.current?.capturePhoto() ?? null,
    []
  );
  const handleDialCheat = useCallback((code: number) => {
    if (!engineRef.current) return { ok: false, message: 'Engine loading' };
    return engineRef.current.spawnVehicleByCheatCode(code);
  }, []);
  const handleCameraChange = useCallback((p: CameraPreset) => engineRef.current?.setCameraPreset(p), []);
  const handleToggleMute = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.setMuted(!hud.muted);
  }, [hud.muted]);

  const handleJoystickMove = useCallback((x: number, y: number) => {
    engineRef.current?.setVirtualInput({ moveX: x, moveZ: y });
  }, []);

  const handleCarSteer = useCallback((steerX: number) => {
    engineRef.current?.setVirtualInput({ moveX: steerX });
  }, []);

  const setCarThrottle = useCallback((moveZ: number) => {
    engineRef.current?.setVirtualInput({ moveZ });
  }, []);

  const handlePlaneSteer = useCallback((steerX: number) => {
    engineRef.current?.setVirtualInput({ moveX: steerX });
  }, []);

  const setPlaneClimb = useCallback((climb: boolean) => {
    engineRef.current?.setVirtualInput({ climb });
  }, []);

  const setPlaneDescend = useCallback((descend: boolean) => {
    engineRef.current?.setVirtualInput({ descend });
  }, []);

  const handleSetAirlinerView = useCallback((mode: 'window_left' | 'window_right' | 'cockpit') => {
    engineRef.current?.setAirlinerViewMode(mode);
  }, []);

  const handleToggleAirlinerFlight = useCallback(() => {
    engineRef.current?.toggleAirlinerAutoFlight();
  }, []);

  const handleJoinRoom = useCallback((roomId: string, name: string) => {
    engineRef.current?.joinMultiplayerRoom(roomId, name);
  }, []);

  const setSprint = useCallback((sprint: boolean) => {
    engineRef.current?.setVirtualInput({ sprint });
  }, []);

  const triggerJump = useCallback(() => {
    engineRef.current?.setVirtualInput({ jumpQueued: true });
  }, []);

  const joystickSize = isCompactLandscape ? 92 : 114;
  const controlBottomClass = isCompactLandscape
    ? 'bottom-12'
    : dockCollapsed
    ? 'bottom-14'
    : 'bottom-28';

  const vehicleHint =
    hud.activeVehicle === 'airliner'
      ? 'Window Seat / Cockpit · Auto-Flight · F exit'
      : hud.activeVehicle === 'plane'
      ? 'Left Yoke steer · Right UP / DOWN · F exit'
      : hud.activeVehicle === 'bicycle'
      ? 'Bicycle · Pedal / Steer · F exit'
      : hud.activeVehicle === 'truck'
      ? 'Heavy Truck · Gas / Steer · F exit'
      : hud.activeVehicle === 'car'
      ? 'Steering wheel · Gas / Reverse · F exit'
      : 'Stick move · G Fire · F Ride / Drive';

  return (
    <div className="relative h-[100dvh] w-[100dvw] overflow-hidden bg-[#c8ddef]">
      {/* Dedicated isolated WebGL canvas container */}
      <div
        ref={mountRef}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* WebGL unavailable fallback */}
      {hud.webglError && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#141d28] p-6 text-center text-white">
          <h1 className="text-2xl font-semibold">City Life</h1>
          <p className="mt-2 max-w-sm text-sm text-white/75">{hud.webglError}</p>
        </div>
      )}

      {/* Landscape-Only Gate: blocks vertical portrait play until phone is rotated sideways */}
      {isPortrait && !hud.webglError && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0d151f] px-8 text-center text-[#f4f7fa]">
          <div className="animate-rotate-phone mb-7 flex h-24 w-14 items-center justify-center rounded-2xl border-[3px] border-[#f0b43c] bg-[#162230] shadow-xl">
            <div className="h-1.5 w-5 rounded-full bg-[#f0b43c]/60 self-start mt-2" />
          </div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
            फोन को रोटेट करें
          </h1>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/75">
            यह गेम आड़े (Landscape) मोड में चलता है। खेलने के लिए अपना फोन घुमाएं।
          </p>
          <p className="mt-1 text-xs text-white/50">
            Rotate your phone sideways to play City Life
          </p>
          <button
            type="button"
            onClick={handleToggleFullscreenLandscape}
            className="mt-7 flex items-center gap-2 rounded-xl bg-[#f0b43c] px-6 py-3 text-sm font-semibold text-[#111820] hover:bg-[#f6c45b] active:scale-[0.98] transition-all cursor-pointer"
          >
            <RotateCw className="h-4 w-4" />
            Landscape में खोलें
          </button>
        </div>
      )}

      {/* Subtle screen edge flash on bump or NPC/player hit */}
      {(hud.hitFlash > 0.02 || hud.hurtFlash > 0.02) && (
        <div
          className="pointer-events-none absolute inset-0 z-10 border-[12px] border-[#d93a2b]/65 transition-opacity"
          style={{ opacity: Math.max(hud.hitFlash, hud.hurtFlash) }}
        />
      )}

      {/* Center Aiming Dot (on foot) & Zoom Scope Reticle Overlay */}
      {hud.phase === 'playing' && hud.activeVehicle === 'foot' && !isPortrait && !phoneOpen && (
        hud.isScoped ? (
          <div className="pointer-events-none fixed inset-0 z-15 flex items-center justify-center">
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at center, transparent 27%, rgba(5, 9, 14, 0.92) 48%)',
              }}
            />
            <div className="relative h-[min(70vh,70vw)] w-[min(70vh,70vw)] rounded-full border-2 border-white/65 shadow-2xl">
              <div className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-white/55" />
              <div className="absolute bottom-0 top-0 left-1/2 w-px -translate-x-1/2 bg-white/55" />
              <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff3b30] shadow-[0_0_8px_#ff3b30]" />
              <div className="absolute left-1/2 top-[38%] h-px w-4 -translate-x-1/2 bg-white/60" />
              <div className="absolute left-1/2 top-[62%] h-px w-4 -translate-x-1/2 bg-white/60" />
            </div>
          </div>
        ) : (
          <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
            <div className="h-2 w-2 rounded-full border border-black/70 bg-white/95 shadow-sm" />
          </div>
        )
      )}

      {/* Top-Left Minimal HUD — adapts compactly in rotated landscape mode */}
      <header
        className={`pointer-events-none fixed z-20 flex flex-col rounded-xl border border-white/14 bg-[#0f1720]/84 text-[#f4f7fa] shadow-lg ${
          isCompactLandscape
            ? 'left-3 top-2.5 gap-0.5 px-3 py-1.5'
            : 'left-4 top-4 gap-1.5 px-4 py-2.5 sm:left-5 sm:top-5'
        }`}
        style={{
          paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
        }}
      >
        <div className="flex items-center gap-2">
          <img
            src={nikunjCityDp}
            alt="Nikunj City"
            className={`shrink-0 rounded-full border border-[#f0b43c]/70 object-cover shadow-md ${
              isCompactLandscape ? 'h-6 w-6' : 'h-7 w-7'
            }`}
          />
          <span
            className={`font-display font-semibold tracking-tight text-white whitespace-nowrap ${
              isCompactLandscape ? 'text-sm' : 'text-lg'
            }`}
          >
            Nikunj City
          </span>
          <span className="text-[11px] text-[#7dd3fc] whitespace-nowrap truncate max-w-[165px]">
            {hud.currentRegion}
          </span>
        </div>

        <div className="flex items-baseline gap-3 font-mono tabular-nums">
          <div className="flex items-baseline gap-1">
            <span
              className={`font-semibold text-[#f0b43c] ${
                isCompactLandscape ? 'text-lg' : 'text-2xl'
              }`}
            >
              {hud.coins}
            </span>
            <span className="text-[11px] text-white/65">hwy coins</span>
          </div>

          <div className="flex items-baseline gap-1 rounded-md bg-[#11281d] px-2 py-0.5 border border-[#4ade80]/40">
            <span className="font-mono text-xs font-bold text-[#4ade80]">
              {formatINR(hud.rupees)}
            </span>
          </div>

          {hud.activeVehicle === 'foot' ? (
            <div className="flex items-baseline gap-1">
              <span className="text-xs font-medium text-white/90">{hud.speedCmPerSec}</span>
              <span className="text-[10px] text-white/55">
                {hud.isSprinting ? 'sprint' : 'cm/s'}
              </span>
            </div>
          ) : (
            <div className="flex items-baseline gap-2.5">
              <div className="flex items-baseline gap-1">
                <span className="text-xs font-medium text-white/90">{hud.speedKmh}</span>
                <span className="text-[10px] text-white/55">km/h</span>
              </div>
              {hud.activeVehicle === 'plane' && (
                <div className="flex items-baseline gap-1">
                  <span className="text-xs font-medium text-[#7dd3fc]">{hud.altitudeMeters}</span>
                  <span className="text-[10px] text-white/55">m</span>
                </div>
              )}
            </div>
          )}

          {hud.bestCoins > 0 && !isCompactLandscape && (
            <div className="hidden sm:flex items-baseline gap-1 text-xs text-white/55">
              <span>best</span>
              <span className="text-white/85">{hud.bestCoins}</span>
            </div>
          )}
        </div>

        {/* HP Bar + Inside House status */}
        {hud.phase !== 'title' && (
          <div className="flex items-center gap-2.5 pt-0.5">
            <div className="flex items-center gap-1.5">
              <Heart className="h-3 w-3 shrink-0 fill-[#ef5a47] text-[#ef5a47]" />
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/15">
                <div
                  className={`h-full transition-[width] duration-100 ${
                    hud.hp <= 30 ? 'bg-[#ef4444]' : 'bg-[#4ade80]'
                  }`}
                  style={{ width: `${Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100))}%` }}
                />
              </div>
              <span className="font-mono text-[10px] tabular-nums text-white/80">
                {hud.hp}
              </span>
            </div>
            {hud.insideHouseName && (
              <span className="text-[10px] font-medium text-[#7dd3fc] whitespace-nowrap">
                Inside: {hud.insideHouseName}
              </span>
            )}
            {hud.highwayKm !== null && (
              <span className="font-mono text-[10px] font-semibold text-[#4ade80] whitespace-nowrap">
                KM {Math.round(hud.highwayKm)}/1000
              </span>
            )}
          </div>
        )}

        {/* Police Wanted Stars (only visible during active chase!) */}
        {hud.wantedLevel > 0 && hud.phase === 'playing' && (
          <div className="flex items-center gap-1 pt-0.5">
            {Array.from({ length: 5 }).map((_, idx) => {
              const active = idx < hud.wantedLevel;
              return (
                <Star
                  key={idx}
                  className={`h-3.5 w-3.5 ${
                    active
                      ? 'fill-[#ff3b30] text-[#ffd24a]'
                      : 'text-white/25'
                  }`}
                />
              );
            })}
            <span className="ml-1 text-[10px] font-bold tracking-wider text-[#ff6b6b] whitespace-nowrap">
              POLICE
            </span>
          </div>
        )}

        {hud.combo >= 2 && hud.phase === 'playing' && (
          <div className="flex items-center gap-2 pt-0.5 text-[11px] text-[#f4c65d]">
            <span className="font-mono font-semibold tabular-nums">{hud.combo}× streak</span>
            <div className="h-1 w-16 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full bg-[#f0b43c] transition-[width] duration-75"
                style={{ width: `${Math.round(hud.comboTimer * 100)}%` }}
              />
            </div>
          </div>
        )}
      </header>

      {/* BUSTED Banner when Police arrest the player */}
      {hud.bustedFlash > 0 && (
        <div className="pointer-events-none fixed inset-x-0 top-1/4 z-40 flex flex-col items-center justify-center">
          <div className="rounded-2xl border-2 border-[#ff3b30] bg-[#0c1218]/92 px-8 py-4 text-center shadow-2xl">
            <div className="font-display text-3xl font-extrabold tracking-widest text-[#ff3b30]">
              BUSTED
            </div>
            <div className="mt-1 text-sm font-medium text-white/90">
              पुलिस ने पकड़ लिया! · Respawned at Police Station
            </div>
          </div>
        </div>
      )}

      {/* Top-Right: Multiplayer + Fullscreen Landscape */}
      <div
        className={`fixed z-20 flex max-w-[70vw] items-center justify-end gap-1.5 overflow-x-auto ${
          isCompactLandscape ? 'right-3 top-2.5' : 'right-4 top-4 sm:right-5 sm:top-5'
        }`}
      >
        <PWAInstallButton />
        {hud.phase === 'playing' && (
          <>
            <button
              type="button"
              onClick={() => engineRef.current?.zoomCamera('in')}
              title="Zoom In"
              aria-label="Zoom In"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/18 bg-[#0f1720]/84 text-white/90 hover:bg-[#1a2634] shadow-lg cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.zoomCamera('out')}
              title="Zoom Out"
              aria-label="Zoom Out"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/18 bg-[#0f1720]/84 text-white/90 hover:bg-[#1a2634] shadow-lg cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.toggleFirstPerson()}
              title="Toggle 1st / 3rd Person (I)"
              aria-label="Toggle First Person"
              className={`flex items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-medium shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                hud.firstPersonManual
                  ? 'border-[#7dd3fc] bg-[#7dd3fc] text-[#0e151d]'
                  : 'border-white/18 bg-[#0f1720]/84 text-white/90 hover:bg-[#1a2634]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{hud.firstPersonManual ? '1P' : '3P'}</span>
            </button>
            <button
              type="button"
              onClick={() => setStoryOpen(true)}
              title="24 Cinematic Story Missions, Choices & Endings"
              aria-label="Open Story Mode"
              className="flex items-center gap-1 rounded-xl border border-[#c084fc]/65 bg-[#0f1720]/90 px-2 py-2 text-xs font-semibold text-[#d8b4fe] hover:bg-[#1a2634] shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Clapperboard className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Story</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveShopModalId(hud.nearbyOpenShopId);
                setShopsOpen(true);
              }}
              title="10 Open Enterable Shops, Mall & Indian Market"
              aria-label="Open Shops"
              className="flex items-center gap-1 rounded-xl border border-[#f472b6]/65 bg-[#0f1720]/90 px-2 py-2 text-xs font-semibold text-[#f9a8d4] hover:bg-[#1a2634] shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Store className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Shops</span>
            </button>
            <button
              type="button"
              onClick={() => setUltimateOpen(true)}
              title="Houses, 5-Star Hotels, Monster Trucks, Virtual Casino, 105 Quests & Staff"
              aria-label="Open Ultimate Hub"
              className="flex items-center gap-1 rounded-xl border border-[#fb923c]/65 bg-[#0f1720]/90 px-2 py-2 text-xs font-semibold text-[#fdba74] hover:bg-[#1a2634] shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Home className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">City+</span>
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.triggerAd('manual', 50_000)}
              title="Watch short ad to earn ₹50,000 virtual money"
              aria-label="Watch Ad for Money"
              className="flex items-center gap-1 rounded-xl border border-[#4ade80]/65 bg-[#0e2017]/92 px-2 py-2 text-xs font-semibold text-[#4ade80] hover:bg-[#173626] shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Gift className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">+₹ Ad</span>
            </button>
            <button
              type="button"
              onClick={() => setMissionMapOpen(true)}
              title="52 Cities Mission Map, ₹ Wallet, Businesses & History"
              aria-label="Open Mission Map and Wallet"
              className="flex items-center gap-1 rounded-xl border border-[#38bdf8]/65 bg-[#0f1720]/90 px-2 py-2 text-xs font-semibold text-[#7dd3fc] hover:bg-[#1a2634] shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Map · ₹</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setHubTab('transport');
                setHubOpen(true);
              }}
              title="52 Cities, 4 Stadiums, 1000km Highway, Showrooms & Passenger Flights"
              aria-label="Open 10 Cities and Transport Hub"
              className="flex items-center gap-1 rounded-xl border border-[#4ade80]/65 bg-[#0f1720]/90 px-2 py-2 text-xs font-semibold text-[#4ade80] hover:bg-[#1a2634] shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Truck className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">52 Cities</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setHubTab('bank');
                setHubOpen(true);
              }}
              title="Shop, Business, City Builder, Modes & Weather"
              aria-label="Open World Hub"
              className="flex items-center gap-1 rounded-xl border border-[#f0b43c]/65 bg-[#0f1720]/90 px-2 py-2 text-xs font-semibold text-[#f0b43c] hover:bg-[#1a2634] shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Hub</span>
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => setPhoneOpen((p) => !p)}
          title="City Phone · Camera & Cheat Codes (T)"
          aria-label="Open Phone"
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            phoneOpen
              ? 'border-[#f0b43c] bg-[#f0b43c] text-[#111820]'
              : 'border-white/18 bg-[#0f1720]/84 text-white/90 hover:bg-[#1a2634]'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Phone</span>
        </button>
        <button
          type="button"
          onClick={() => setMultiplayerOpen(true)}
          title="Multiplayer Rooms"
          aria-label="Open Multiplayer"
          className="flex items-center gap-1.5 rounded-xl border border-white/18 bg-[#0f1720]/84 px-3 py-2 text-xs font-medium text-white/90 hover:bg-[#1a2634] shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Users className={`h-3.5 w-3.5 ${hud.multiplayerConnected ? 'text-[#4ade80]' : 'text-[#7dd3fc]'}`} />
          <span className="font-mono tabular-nums">{hud.onlinePlayers}</span>
        </button>
        <button
          type="button"
          onClick={handleToggleFullscreenLandscape}
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Landscape'}
          aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Landscape'}
          className="flex items-center gap-1.5 rounded-xl border border-white/18 bg-[#0f1720]/84 px-3 py-2 text-xs font-medium text-white/90 hover:bg-[#1a2634] shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : isCompactLandscape ? (
            <Maximize2 className="h-3.5 w-3.5" />
          ) : (
            <RotateCw className="h-3.5 w-3.5 text-[#f0b43c]" />
          )}
          <span className="hidden sm:inline">
            {isFullscreen ? 'Exit' : 'Landscape'}
          </span>
        </button>
      </div>

      {/* Active Cargo Delivery Contract HUD Badge */}
      {hud.phase === 'playing' && hud.activeJobId && !isPortrait && (
        <div className="pointer-events-none fixed left-1/2 top-20 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-[#4ade80]/70 bg-[#0e1915]/92 px-4 py-1.5 text-xs text-white shadow-xl sm:top-16">
          <Truck className="h-4 w-4 text-[#4ade80]" />
          <span className="font-semibold text-[#4ade80] whitespace-nowrap">{hud.activeJobTitle}</span>
          <span className="text-white/70 whitespace-nowrap">→ {hud.activeJobTargetName}</span>
          <span className="font-mono font-bold text-[#f0b43c] tabular-nums whitespace-nowrap">
            {hud.activeJobDistanceM}m
          </span>
          <span className="font-mono text-white/80 tabular-nums whitespace-nowrap">
            {hud.activeJobTimeLeft}s · +{hud.activeJobPayout}c
          </span>
        </div>
      )}

      {/* Active Shopkeeper Mission Tracker Banner */}
      {hud.phase === 'playing' && hud.activeShopMissionId && !isPortrait && (
        <div className="pointer-events-none fixed left-1/2 top-20 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-[#facc15]/75 bg-[#1b170c]/94 px-4 py-1.5 text-xs text-white shadow-xl sm:top-16">
          <Briefcase className="h-4 w-4 text-[#facc15]" />
          <span className="font-bold text-[#facc15] whitespace-nowrap">{hud.activeShopMissionTitle}</span>
          <span className="text-white/75 whitespace-nowrap">→ {hud.activeShopMissionTargetName}</span>
          <span className="font-mono font-bold text-[#7dd3fc] whitespace-nowrap">
            {hud.activeShopMissionDistanceM}m
          </span>
          <span className="font-mono font-bold text-[#4ade80] whitespace-nowrap">
            {formatINR(hud.activeShopMissionRewardInr)}
          </span>
        </div>
      )}

      {/* Interactive Shopkeeper Mission Prompt */}
      {hud.phase === 'playing' && hud.nearbyShopkeeperId && !hud.activeShopMissionId && (
        <button
          type="button"
          onClick={() => setShopkeeperModalId(hud.nearbyShopkeeperId)}
          className="fixed left-1/2 bottom-36 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border-2 border-[#4ade80] bg-[#0e1915]/94 px-5 py-2 text-xs font-bold text-white shadow-2xl hover:bg-[#163024] active:scale-95 transition-all cursor-pointer"
        >
          <Briefcase className="h-4 w-4 text-[#4ade80]" />
          <span>{hud.nearbyShopkeeperBuilding} · Talk for Mission (M)</span>
        </button>
      )}

      {/* Nearby Open Shop / Mall Interior Buy Prompt */}
      {hud.phase === 'playing' && hud.nearbyOpenShopId && !shopsOpen && (
        <button
          type="button"
          onClick={() => {
            setActiveShopModalId(hud.nearbyOpenShopId);
            setShopsOpen(true);
          }}
          className="fixed left-1/2 bottom-48 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border-2 border-[#f472b6] bg-[#210f1d]/94 px-5 py-2 text-xs font-bold text-white shadow-2xl hover:bg-[#35172e] cursor-pointer"
        >
          <Store className="h-4 w-4 text-[#f472b6]" />
          <span>Enter {hud.nearbyOpenShopName} & Buy</span>
        </button>
      )}

      {/* Prominent Clickable Prompt when standing near Car, Truck, or Airplane */}
      {hud.phase === 'playing' && hud.activeVehicle === 'foot' && hud.nearbyVehicle && (
        <button
          type="button"
          onClick={handleEnterExit}
          className={`fixed left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border-2 border-[#f0b43c] bg-[#0f1720]/92 px-5 py-2 text-xs font-semibold text-white shadow-xl hover:bg-[#1a2634] active:scale-95 transition-all cursor-pointer ${
            isCompactLandscape ? 'top-3' : 'top-24 sm:top-6'
          }`}
        >
          {hud.nearbyVehicle === 'truck' ? (
            <>
              <Truck className="h-4 w-4 text-[#f0b43c]" />
              <span>Sit in Truck (F)</span>
            </>
          ) : hud.nearbyVehicle === 'airliner' ? (
            <>
              <Plane className="h-4 w-4 text-[#7dd3fc]" />
              <span>Board {hud.nearbyVehicleName ?? 'Airliner — Free'} (F)</span>
            </>
          ) : hud.nearbyVehicle === 'train' ? (
            <>
              <span>Board {hud.nearbyVehicleName ?? 'Express Train'} (F)</span>
            </>
          ) : hud.nearbyVehicle === 'bicycle' ? (
            <>
              <span>Ride {hud.nearbyVehicleName ?? 'Bicycle'} (F)</span>
            </>
          ) : hud.nearbyVehicle === 'car' ? (
            <>
              <Car className="h-4 w-4 text-[#f0b43c]" />
              <span>Drive {hud.nearbyVehicleName ?? 'Car'} (F)</span>
            </>
          ) : (
            <>
              <Plane className="h-4 w-4 text-[#f0b43c]" />
              <span>Fly Plane (F)</span>
            </>
          )}
        </button>
      )}

      {/* Intro Slideshow + Loading Bar + Mission Select + Bundle Picker */}
      {hud.phase === 'title' && (
        <GameIntroLoader
          hasSavedGame={hud.hasSavedGame}
          activeBundleId={activeBundleId}
          onSelectBundle={(bundle) => {
            setActiveBundleId(bundle.id);
            engineRef.current?.equipBundle(bundle.jacketHex, bundle.pantsHex, bundle.trimHex, bundle.label);
          }}
          onPlay={(missionPreset, bundle) => {
            setIntroDone(true);
            engineRef.current?.equipBundle(bundle.jacketHex, bundle.pantsHex, bundle.trimHex, bundle.label);
            engineRef.current?.startNewGameFresh();
            if (missionPreset !== 'free_roam') {
              engineRef.current?.launchMissionPreset(missionPreset);
            }
          }}
          onContinue={() => {
            setIntroDone(true);
            const bundle = PLAYER_BUNDLES.find((b) => b.id === activeBundleId) ?? PLAYER_BUNDLES[0];
            engineRef.current?.equipBundle(bundle.jacketHex, bundle.pantsHex, bundle.trimHex, bundle.label);
            engineRef.current?.continueSavedGame();
          }}
        />
      )}

      {/* Pause Overlay with Save, Load, Restart Mission, Graphics Quality & Main Menu */}
      {hud.phase === 'paused' && !sourceOpen && !rewardsOpen && !multiplayerOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/62 p-4">
          <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-white/15 bg-[#0f1720]/96 px-6 py-5 text-center text-[#f4f7fa] shadow-2xl">
            <h2 className="text-2xl font-bold text-white">Paused</h2>
            <p className="mt-1 font-mono text-xs tabular-nums text-white/70">
              {formatINR(hud.rupees)} · {hud.coins} coins · HP {hud.hp}
            </p>
            {saveNotice && (
              <div className="mt-2 rounded-lg bg-[#112c1f] px-3 py-1 text-[11px] font-semibold text-[#4ade80]">
                {saveNotice}
              </div>
            )}
            <div className="mt-4 flex w-full flex-col gap-2">
              <button
                type="button"
                onClick={handlePauseToggle}
                className="w-full rounded-xl bg-[#f0b43c] px-5 py-2.5 text-sm font-bold text-[#111820] hover:bg-[#f6c45b] cursor-pointer"
              >
                Resume
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    engineRef.current?.saveFullGame();
                    setSaveNotice('Game Saved!');
                    window.setTimeout(() => setSaveNotice(null), 2200);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[#4ade80]/50 bg-[#0e2218] px-3 py-2 text-xs font-bold text-[#4ade80] hover:bg-[#173626] cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Game
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const ok = engineRef.current?.loadFullGame();
                    setSaveNotice(ok ? 'Save Loaded!' : 'No save found');
                    window.setTimeout(() => setSaveNotice(null), 2200);
                  }}
                  className="rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-xs font-semibold text-white hover:bg-white/16 cursor-pointer"
                >
                  Load Game
                </button>
              </div>
              <button
                type="button"
                onClick={() => engineRef.current?.restartCurrentMission()}
                className="w-full rounded-xl border border-white/15 bg-white/8 px-5 py-2 text-xs font-semibold text-white hover:bg-white/14 cursor-pointer"
              >
                Restart Mission
              </button>
              {/* Change Player Outfit / Bundle Anytime After Play */}
              <div className="rounded-xl border border-white/10 bg-black/30 p-2">
                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-white/60">
                  Change Outfit / Bundle
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {PLAYER_BUNDLES.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setActiveBundleId(b.id);
                        engineRef.current?.equipBundle(b.jacketHex, b.pantsHex, b.trimHex, b.label);
                        setSaveNotice(`Bundle: ${b.label}`);
                        window.setTimeout(() => setSaveNotice(null), 1600);
                      }}
                      className={`flex items-center justify-center gap-1 rounded-lg py-1 text-[9px] font-bold cursor-pointer ${
                        activeBundleId === b.id
                          ? 'bg-[#f0b43c] text-[#101720]'
                          : 'bg-white/8 text-white/80 hover:bg-white/16'
                      }`}
                    >
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: b.swatch }} />
                      {b.label.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
              {/* Android Graphics Quality Preset */}
              <div className="mt-1 rounded-xl border border-white/10 bg-black/30 p-2">
                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-white/60">
                  Graphics Quality (Android)
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['low', 'medium', 'high'] as const).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => engineRef.current?.setGraphicsQuality(q)}
                      className={`rounded-lg py-1.5 text-[11px] font-bold uppercase cursor-pointer ${
                        hud.graphicsQuality === q
                          ? 'bg-[#38bdf8] text-[#081521]'
                          : 'bg-white/8 text-white/75 hover:bg-white/16'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => engineRef.current?.returnToMainMenu()}
                className="w-full rounded-xl border border-white/15 bg-white/6 px-5 py-2 text-xs font-semibold text-white/80 hover:bg-white/14 cursor-pointer"
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Small Manual Airplane: Left = Steering Yoke, Right = UP (Climb) / DOWN (Descend) */}
      {hud.phase === 'playing' && hud.activeVehicle === 'plane' && (
        <>
          <div
            className={`fixed left-4 z-20 flex flex-col items-center gap-1 transition-[bottom] duration-200 sm:left-6 ${controlBottomClass}`}
            style={{ left: 'max(1rem, env(safe-area-inset-left))' }}
          >
            <span className="rounded bg-[#0f1720]/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7dd3fc]">
              Steer
            </span>
            <PlaneYoke
              onControl={handlePlaneSteer}
              steerOnly
              size={isCompactLandscape ? 124 : 148}
            />
          </div>

          <div
            className={`fixed right-4 z-20 flex flex-col items-end gap-2.5 transition-[bottom] duration-200 sm:right-6 ${controlBottomClass}`}
            style={{ right: 'max(1rem, env(safe-area-inset-right))' }}
          >
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                setPlaneClimb(true);
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                setPlaneClimb(false);
              }}
              onPointerCancel={() => setPlaneClimb(false)}
              onPointerLeave={() => setPlaneClimb(false)}
              style={{ touchAction: 'none' }}
              className="flex h-16 w-20 select-none flex-col items-center justify-center rounded-2xl border-2 border-[#7dd3fc]/85 bg-[#0f1720]/90 text-white shadow-xl active:scale-95 active:bg-[#1e3a5f] cursor-pointer"
            >
              <span className="text-lg font-black leading-none text-[#7dd3fc]">▲</span>
              <span className="mt-1 text-[11px] font-bold uppercase tracking-wide">Up</span>
            </button>
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                setPlaneDescend(true);
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                setPlaneDescend(false);
              }}
              onPointerCancel={() => setPlaneDescend(false)}
              onPointerLeave={() => setPlaneDescend(false)}
              style={{ touchAction: 'none' }}
              className="flex h-16 w-20 select-none flex-col items-center justify-center rounded-2xl border-2 border-[#f0b43c]/85 bg-[#0f1720]/90 text-white shadow-xl active:scale-95 active:bg-[#3a2a12] cursor-pointer"
            >
              <span className="text-lg font-black leading-none text-[#f0b43c]">▼</span>
              <span className="mt-1 text-[11px] font-bold uppercase tracking-wide">Down</span>
            </button>
          </div>
        </>
      )}

      {hud.phase === 'playing' && hud.activeVehicle === 'train' && (
        <div className="fixed left-1/2 bottom-36 z-20 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-[#facc15]/70 bg-[#0d1926]/92 px-5 py-2.5 text-xs text-white shadow-2xl">
          <span className="font-semibold text-[#facc15] whitespace-nowrap">
            Express Train · Riding Inside Snowy City Line
          </span>
          <button
            type="button"
            onClick={handleEnterExit}
            className="rounded-lg bg-[#f0b43c] px-3 py-1 font-bold text-[#111820] hover:bg-[#f6c45b] cursor-pointer"
          >
            Exit Train (F)
          </button>
        </div>
      )}

      {hud.phase === 'playing' && hud.activeVehicle === 'airliner' && (
        <>
          {/* Subtle cabin window frame bezel (zero blur!) when seated at Window Left/Right */}
          {hud.airlinerViewMode !== 'cockpit' && (
            <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
              <div
                className="h-full w-full"
                style={{
                  boxShadow: 'inset 0 0 0 18px rgba(15, 23, 32, 0.82), inset 0 0 0 23px rgba(226, 232, 240, 0.55)',
                  borderRadius: '44px',
                }}
              />
            </div>
          )}

          <div
            className={`fixed left-1/2 z-20 flex max-w-[96vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#7dd3fc]/70 bg-[#0d1926]/92 px-3.5 py-2 text-xs text-white shadow-2xl ${
              isCompactLandscape ? 'bottom-3' : 'bottom-28 sm:bottom-32'
            }`}
          >
            <div className="flex items-center gap-1.5 pr-1">
              <Plane className="h-3.5 w-3.5 text-[#7dd3fc]" />
              <span className="font-semibold text-[#7dd3fc] whitespace-nowrap">
                {hud.activeAirlinerName ?? 'Airport Airliner'}
                {hud.airlinerAutoFlight ? ' · Auto-Flight' : ' · Parked (Free)'}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleSetAirlinerView('window_left')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                  hud.airlinerViewMode === 'window_left'
                    ? 'bg-[#7dd3fc] text-[#0d1926]'
                    : 'bg-[#1a2c40] text-slate-200 hover:bg-[#243b55]'
                }`}
              >
                Win L
              </button>
              <button
                type="button"
                onClick={() => handleSetAirlinerView('window_right')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                  hud.airlinerViewMode === 'window_right'
                    ? 'bg-[#7dd3fc] text-[#0d1926]'
                    : 'bg-[#1a2c40] text-slate-200 hover:bg-[#243b55]'
                }`}
              >
                Win R
              </button>
              <button
                type="button"
                onClick={() => handleSetAirlinerView('cockpit')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                  hud.airlinerViewMode === 'cockpit'
                    ? 'bg-[#7dd3fc] text-[#0d1926]'
                    : 'bg-[#1a2c40] text-slate-200 hover:bg-[#243b55]'
                }`}
              >
                Cockpit
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleAirlinerFlight}
              className={`rounded-lg px-3 py-1 text-[11px] font-bold cursor-pointer ${
                hud.airlinerAutoFlight
                  ? 'bg-[#38bdf8]/25 text-[#7dd3fc] border border-[#7dd3fc]/60 hover:bg-[#38bdf8]/35'
                  : 'bg-[#22c55e] text-[#07190e] hover:bg-[#4ade80]'
              }`}
            >
              {hud.airlinerAutoFlight ? 'Park at Airport' : 'Start Auto-Flight'}
            </button>

            <button
              type="button"
              onClick={handleEnterExit}
              className="rounded-lg bg-[#f0b43c] px-3 py-1 text-[11px] font-bold text-[#111820] hover:bg-[#f6c45b] cursor-pointer"
            >
              Exit (F)
            </button>
          </div>
        </>
      )}

      {hud.phase === 'playing' && (hud.activeVehicle === 'car' || hud.activeVehicle === 'bicycle' || hud.activeVehicle === 'truck') && (
        <>
          <div
            className={`fixed left-4 z-20 transition-[bottom] duration-200 sm:left-6 ${controlBottomClass}`}
            style={{ left: 'max(1rem, env(safe-area-inset-left))' }}
          >
            <DriveSteerControls
              onSteer={handleCarSteer}
              size={isCompactLandscape ? 106 : 130}
            />
          </div>

          <div
            className={`fixed right-4 z-20 flex flex-col items-end gap-2.5 transition-[bottom] duration-200 sm:right-6 ${controlBottomClass}`}
            style={{ right: 'max(1rem, env(safe-area-inset-right))' }}
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={hud.turboRemainingSec > 0 || hud.turboCooldownSec > 0}
                onClick={() => engineRef.current?.activateTurbo()}
                className={`flex h-10 items-center justify-center rounded-full border px-3.5 text-[10px] font-extrabold uppercase tracking-wider shadow-lg transition-all ${
                  hud.turboRemainingSec > 0
                    ? 'border-[#38bdf8] bg-[#0284c7] text-white'
                    : hud.turboCooldownSec > 0
                    ? 'border-white/15 bg-[#0f1720]/80 text-white/45 cursor-not-allowed'
                    : 'border-[#facc15] bg-[#ca8a04] text-[#0f172a] hover:bg-[#eab308] active:scale-95 cursor-pointer'
                }`}
                aria-label="Turbo Boost 10 seconds"
              >
                {hud.turboRemainingSec > 0
                  ? `TURBO ${hud.turboRemainingSec.toFixed(1)}s`
                  : hud.turboCooldownSec > 0
                  ? `WAIT ${Math.ceil(hud.turboCooldownSec)}s`
                  : 'TURBO (T)'}
              </button>
              {hud.activeVehicle === 'truck' && (
                <button
                  type="button"
                  onClick={() => engineRef.current?.honkTruckHorn()}
                  className="flex h-10 items-center justify-center rounded-full border border-[#f0b43c]/60 bg-[#0f1720]/88 px-3 text-[10px] font-bold text-[#f0b43c] shadow-lg active:scale-95 transition-transform cursor-pointer"
                  aria-label="Truck Horn"
                >
                  Horn
                </button>
              )}
              <button
                type="button"
                onClick={handleEnterExit}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#0f1720]/86 text-[10px] font-semibold text-white shadow-lg active:scale-95 transition-transform cursor-pointer"
                aria-label="Exit vehicle"
              >
                Exit
              </button>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onPointerDown={() => setCarThrottle(-1)}
                onPointerUp={() => setCarThrottle(0)}
                onPointerCancel={() => setCarThrottle(0)}
                onPointerLeave={() => setCarThrottle(0)}
                aria-label="Reverse"
                style={{ touchAction: 'none' }}
                className="flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-[#f2715a]/80 bg-[#0f1720]/90 text-[#f2715a] shadow-lg active:scale-95 transition-transform cursor-pointer"
              >
                <ArrowDown className="h-5 w-5" />
                <span className="text-[9px] font-bold leading-none">पीछे</span>
              </button>
              <button
                type="button"
                onPointerDown={() => setCarThrottle(1)}
                onPointerUp={() => setCarThrottle(0)}
                onPointerCancel={() => setCarThrottle(0)}
                onPointerLeave={() => setCarThrottle(0)}
                aria-label="Forward"
                style={{ touchAction: 'none' }}
                className="flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-[#ffe29e]/80 bg-[#f0b43c] text-[#111820] shadow-lg active:scale-95 transition-transform cursor-pointer"
              >
                <ArrowUp className="h-6 w-6" />
                <span className="text-[10px] font-bold leading-none">आगे</span>
              </button>
            </div>
          </div>
        </>
      )}

      {hud.phase === 'playing' && hud.activeVehicle === 'foot' && (
        <>
          <div
            className={`fixed left-4 z-20 transition-[bottom] duration-200 sm:left-6 ${controlBottomClass}`}
            style={{
              left: 'max(1rem, env(safe-area-inset-left))',
            }}
          >
            <AnalogJoystick onMove={handleJoystickMove} size={joystickSize} />
          </div>

          <div
            className={`fixed right-4 z-20 flex flex-col items-end gap-2 transition-[bottom] duration-200 sm:right-6 ${controlBottomClass}`}
            style={{
              right: 'max(1rem, env(safe-area-inset-right))',
            }}
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => engineRef.current?.toggleDance()}
                aria-label="Dance"
                title="Dance (B)"
                className={`flex h-11 w-11 items-center justify-center rounded-full border shadow-lg active:scale-95 transition-all cursor-pointer ${
                  hud.isDancing
                    ? 'border-[#f0b43c] bg-[#f0b43c] text-[#111820]'
                    : 'border-white/25 bg-[#0f1720]/84 text-white hover:bg-[#1a2634]'
                }`}
              >
                <Music className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleVehicleChange('plane')}
                aria-label="Fly Plane"
                title="Fly Plane"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#0f1720]/84 text-white shadow-lg hover:bg-[#1a2634] active:scale-95 transition-transform cursor-pointer"
              >
                <Plane className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleVehicleChange('car')}
                aria-label="Sit in Car"
                title="Sit in Car"
                className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#f0b43c]/85 bg-[#0f1720]/90 text-[#f0b43c] shadow-lg hover:bg-[#1a2634] active:scale-95 transition-transform cursor-pointer"
              >
                <Car className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onPointerDown={handleToggleScope}
                aria-label="Toggle Scope"
                title="Scope Zoom (V)"
                className={`flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-lg active:scale-95 transition-all cursor-pointer ${
                  hud.isScoped
                    ? 'border-[#7dd3fc] bg-[#7dd3fc] text-[#0e1621]'
                    : 'border-[#7dd3fc]/75 bg-[#0f1720]/90 text-[#7dd3fc] hover:bg-[#1a2634]'
                }`}
              >
                <Target className="h-4 w-4" />
              </button>
              <button
                type="button"
                onPointerDown={handleFire}
                aria-label="Fire gun"
                title="Fire Gun (G)"
                className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#f2715a]/85 bg-[#0f1720]/90 text-[#f2715a] shadow-lg hover:bg-[#1a2634] active:scale-95 transition-transform cursor-pointer"
              >
                <Crosshair className="h-4 w-4" />
              </button>
              <button
                type="button"
                onPointerDown={() => setSprint(true)}
                onPointerUp={() => setSprint(false)}
                onPointerCancel={() => setSprint(false)}
                onPointerLeave={() => setSprint(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#0f1720]/84 text-[11px] font-semibold text-white shadow-lg active:scale-95 transition-transform cursor-pointer"
              >
                Run
              </button>
              <button
                type="button"
                onPointerDown={triggerJump}
                className="flex h-13 w-13 items-center justify-center rounded-full border-2 border-[#ffe29e]/70 bg-[#f0b43c] text-xs font-bold text-[#111820] shadow-lg active:scale-95 transition-transform cursor-pointer"
              >
                Jump
              </button>
            </div>
          </div>
        </>
      )}

      {/* Collapsible Bottom Control Dock */}
      <ControlDock
        hud={hud}
        collapsed={dockCollapsed}
        onToggleCollapse={() => setDockCollapsed((c) => !c)}
        onWalkSpeedChange={handleWalkChange}
        onSprintSpeedChange={handleSprintChange}
        onVehicleChange={handleVehicleChange}
        onCameraChange={handleCameraChange}
        onToggleMute={handleToggleMute}
        onPauseToggle={handlePauseToggle}
        onRestart={handleRestart}
        onOpenRewards={() => setRewardsOpen(true)}
        onOpenSource={() => setSourceOpen(true)}
      />

      {/* In-Game City Phone (Camera + 1-100 Cheat Codes Dialer) */}
      <GamePhone
        open={phoneOpen}
        onClose={() => setPhoneOpen(false)}
        onCapturePhoto={handleCapturePhoto}
        onDialCheat={handleDialCheat}
        activeCompanionId={hud.activeCompanionId}
        friendIds={hud.friendIds}
        onAddFriend={(id) => engineRef.current?.addFriend(id)}
        onSummonCompanion={(id) => engineRef.current?.summonCompanion(id)}
      />

      {/* Indian World 3D Hub: 10 New Cities, Transport Business, Shop, Business, City Builder, Modes & Weather */}
      <WorldHubModal
        open={hubOpen}
        initialTab={hubTab}
        onClose={() => setHubOpen(false)}
        coins={hud.coins}
        bankBalance={hud.bankBalance}
        ownedGuns={hud.ownedGuns}
        equippedGunId={hud.equippedGunId}
        completedMissions={hud.completedMissions}
        hp={hud.hp}
        maxHp={hud.maxHp}
        currentRegion={hud.currentRegion}
        worldMode={hud.worldMode}
        ownedBusinesses={hud.ownedBusinesses}
        timeMode={hud.timeMode}
        weatherMode={hud.weatherMode}
        activeJobId={hud.activeJobId}
        ownedFleetIds={hud.ownedFleetIds}
        truckEngineLevel={hud.truckEngineLevel}
        truckCargoLevel={hud.truckCargoLevel}
        deliveriesCompleted={hud.deliveriesCompleted}
        transportTotalEarned={hud.transportTotalEarned}
        roadFatalities={hud.roadFatalities}
        onSelectMode={(m) => engineRef.current?.setWorldMode(m)}
        onBuyFood={(item) => engineRef.current?.buyFood(item)}
        onBuyOutfit={(outfit) => engineRef.current?.buyOutfit(outfit)}
        onSelectVehicle={(v) => engineRef.current?.selectShowroomVehicle(v)}
        onBuyBusiness={(b) => engineRef.current?.buyBusiness(b)}
        onBuildStructure={(s) => engineRef.current?.buildStructure(s)}
        onSetTimeMode={(t) => engineRef.current?.setTimeMode(t)}
        onSetWeatherMode={(w) => engineRef.current?.setWeatherMode(w)}
        onDepositBank={(amt) => engineRef.current?.depositBank(amt)}
        onWithdrawBank={(amt) => engineRef.current?.withdrawBank(amt)}
        onBuyOrEquipGun={(g) => engineRef.current?.buyOrEquipGun(g)}
        onClaimAdReward={() => engineRef.current?.claimAdReward()}
        onTeleport={(x, z, yaw, putInTruck) => engineRef.current?.teleportToLocation(x, z, yaw, putInTruck)}
        onStartJob={(id) => engineRef.current?.startCargoJob(id)}
        onCancelJob={() => engineRef.current?.cancelCargoJob()}
        onBuyFleet={(id) => engineRef.current?.buyFleetTruck(id)}
        onUpgradeTruck={(id) => engineRef.current?.upgradeTruck(id)}
        onBoardFlight={(idx) => engineRef.current?.boardBigFlight(idx)}
      />

      {/* Multiplayer Lobby Modal */}
      <MultiplayerModal
        open={multiplayerOpen}
        onClose={() => setMultiplayerOpen(false)}
        connected={hud.multiplayerConnected}
        onlinePlayers={hud.onlinePlayers}
        currentRoomId={hud.roomId}
        currentName={hud.playerName}
        onJoin={handleJoinRoom}
      />

      {/* Coin Rewards Modal */}
      <RewardsModal
        open={rewardsOpen}
        onClose={() => setRewardsOpen(false)}
        coins={hud.coins}
        unlockedIds={hud.unlockedRewards}
      />

      {/* Interactive Shopkeeper Mission Dialogue Modal */}
      <ShopkeeperMissionModal
        open={Boolean(shopkeeperModalId)}
        shopkeeperId={shopkeeperModalId}
        activeMissionId={hud.activeShopMissionId}
        completedMissionIds={hud.completedShopMissionIds}
        onAcceptMission={(m) => engineRef.current?.acceptShopMission(m.id)}
        onTeleportToTarget={(x, z) => engineRef.current?.teleportToLocation(x, z + 38, Math.PI, false)}
        onClose={() => setShopkeeperModalId(null)}
      />

      {/* 52-City Interactive Mission Map, ₹ Wallet, Business Empire & Mission History */}
      <MissionMapModal
        open={missionMapOpen}
        rupees={hud.rupees}
        highwayCoins={hud.coins}
        playerX={hud.playerX}
        playerZ={hud.playerZ}
        activeMissionId={hud.activeShopMissionId}
        activeMissionTargetX={hud.activeShopMissionTargetX}
        activeMissionTargetZ={hud.activeShopMissionTargetZ}
        activeMissionTitle={hud.activeShopMissionTitle}
        completedMissionIds={hud.completedShopMissionIds}
        missionHistory={hud.missionHistory}
        ownedRupeeBusinessIds={hud.ownedRupeeBusinessIds}
        onAcceptMission={(m) => engineRef.current?.acceptShopMission(m.id)}
        onCancelMission={() => engineRef.current?.cancelShopMission()}
        onBuyBusiness={(id) => engineRef.current?.buyRupeeBusiness(id)}
        onTeleport={(x, z) => engineRef.current?.teleportToLocation(x, z, 0, false)}
        onClose={() => setMissionMapOpen(false)}
      />

      {/* Animated Mission Completed Reward Screen (₹1,00,000 – ₹20,00,000) */}
      <MissionRewardOverlay
        reward={hud.pendingMissionReward}
        onCollect={() => engineRef.current?.dismissMissionReward()}
      />

      {/* Auto-Approaching Mission Giver Card & Rotating Destination Arrow */}
      {hud.phase === 'playing' && !isPortrait && !hud.activeCutscene && !hud.activeAd && (
        <MissionArrowOverlay
          arrowAngleRad={hud.missionArrowAngleRad}
          targetName={hud.missionArrowTargetName}
          distanceM={hud.missionArrowDistanceM}
          rewardInr={hud.missionArrowRewardInr}
          progressLabel={hud.missionProgressLabel}
          progressPct={hud.missionProgressPct}
          incomingOffer={hud.incomingMissionOffer}
          onAcceptOffer={() => engineRef.current?.acceptIncomingMissionOffer()}
          onDeclineOffer={() => engineRef.current?.declineIncomingMissionOffer()}
        />
      )}

      {/* GTA Cinematic Story Cutscene Overlay (Letterbox + Voice + Choices) */}
      <StoryCutsceneOverlay
        cutscene={hud.activeCutscene}
        voiceEnabled={hud.storyVoiceEnabled}
        onToggleVoice={() => engineRef.current?.toggleStoryVoice()}
        onAdvance={() => engineRef.current?.advanceCutscene()}
        onSkip={() => engineRef.current?.skipCutscene()}
        onSelectChoice={(optId) => engineRef.current?.selectStoryChoice(optId)}
      />

      {/* 24-Mission Cinematic Story Campaign Modal */}
      <StoryModeModal
        open={storyOpen}
        storyChapterIndex={hud.storyChapterIndex}
        completedCheckpointIds={hud.completedStoryCheckpointIds}
        storyScores={hud.storyScores}
        storyEndingTitle={hud.storyEndingTitle}
        voiceEnabled={hud.storyVoiceEnabled}
        onToggleVoice={() => engineRef.current?.toggleStoryVoice()}
        onStartChapter={(idx) => engineRef.current?.startStoryChapter(idx)}
        onRestartMission={() => engineRef.current?.restartCurrentMission()}
        onClose={() => setStoryOpen(false)}
      />

      {/* 10 Open Enterable Shops, Mega Mall & Indian Market Modal */}
      <ShopInteriorModal
        open={shopsOpen}
        initialShopId={activeShopModalId}
        rupees={hud.rupees}
        purchasedItemIds={hud.purchasedItemIds}
        shopkeeperEarnings={hud.shopkeeperEarnings}
        onBuyProduct={(sId, pId) => engineRef.current?.buyShopProduct(sId, pId)}
        onTeleportToShop={(x, z) => engineRef.current?.teleportToLocation(x, z, Math.PI, false)}
        onClose={() => setShopsOpen(false)}
      />

      {/* Ultimate World Hub: Houses/Decor, 5-Star Hotels, Monster Trucks, Virtual Casino, 105 Quests & Staff/Gang */}
      <UltimateHubModal
        open={ultimateOpen}
        rupees={hud.rupees}
        ownedPropertyIds={hud.ownedPropertyIds}
        ownedDecorIds={hud.ownedDecorIds}
        ownedRupeeBusinessIds={hud.ownedRupeeBusinessIds}
        hiredEmployees={hud.hiredEmployees}
        completedCatalogMissionIds={hud.completedCatalogMissionIds}
        activeCatalogMissionId={hud.activeCatalogMissionId}
        gangName={hud.gangName}
        onOrderFood={(vId, mId) => engineRef.current?.orderVenueFood(vId, mId)}
        onBuyProperty={(id) => engineRef.current?.buyProperty(id)}
        onBuyDecor={(id) => engineRef.current?.buyDecorItem(id)}
        onHireEmployee={(bizId) => engineRef.current?.hireBusinessEmployee(bizId)}
        onSpawnCheatVehicle={(code) => engineRef.current?.spawnVehicleByCheatCode(code)}
        onPlayCasino={(g, bet) =>
          engineRef.current?.playVirtualCasinoGame(g, bet) ?? {
            ok: false,
            label: 'Engine loading',
            deltaInr: 0,
          }
        }
        onAcceptCatalogMission={(id) => engineRef.current?.acceptCatalogMission(id)}
        onSetGangName={(name) => engineRef.current?.setGangName(name)}
        onTeleport={(x, z) => engineRef.current?.teleportToLocation(x, z, Math.PI, false)}
        onClose={() => setUltimateOpen(false)}
      />

      {/* Central Prison Release Options Modal */}
      <PrisonModal
        inPrison={hud.inPrison && hud.phase === 'playing'}
        rupees={hud.rupees}
        workProgress={hud.prisonWorkProgress}
        remainingSec={hud.prisonRemainingSec}
        escapeActive={hud.prisonEscapeActive}
        onPayBail={() => engineRef.current?.payPrisonBail()}
        onDoWork={(id) => engineRef.current?.doPrisonWorkTask(id)}
        onStartEscape={() => engineRef.current?.startPrisonEscapeMission()}
      />

      {/* Free 360° Camera Look Pad (Up / Down / Left / Right / Reset) */}
      {hud.phase === 'playing' && !isPortrait && !hud.activeCutscene && !hud.activeAd && !hud.inPrison && (
        <CameraLookPad
          onLook={(dYaw, dPitch) => engineRef.current?.nudgeCameraLook(dYaw, dPitch)}
          onReset={() => engineRef.current?.resetCameraLook()}
        />
      )}

      {/* Bribe Police Panel (Appears whenever Wanted or in Central Prison — works even with small ₹!) */}
      {hud.phase === 'playing' && !isPortrait && !hud.activeAd && (
        <BribePolicePanel
          wantedLevel={hud.wantedLevel}
          inPrison={hud.inPrison}
          rupees={hud.rupees}
          onBribe={(amt) => engineRef.current?.bribePolice(amt)}
        />
      )}

      {/* Rewarded In-Game Ad Overlay (Purchase Bonus + Every 3–5 Minutes) */}
      <AdRewardModal
        ad={hud.activeAd}
        onClaim={(skipped) => engineRef.current?.claimActiveAdReward(skipped)}
      />

      {/* Compact Left Quick-Access Strip for New City Locations, Fly & Reload */}
      {hud.phase === 'playing' && !isPortrait && !hud.activeCutscene && !hud.activeAd && !hud.inPrison && (
        <div className="pointer-events-auto fixed left-3 top-[60px] z-20 flex flex-wrap gap-1.5 max-w-[290px]">
          <button
            type="button"
            onClick={() => engineRef.current?.toggleFlyingMode()}
            className={`rounded-lg border px-2 py-1 text-[10px] font-bold cursor-pointer ${
              hud.flyingMode
                ? 'border-[#38bdf8] bg-[#0284c7] text-white'
                : 'border-white/15 bg-[#0d1624]/88 text-white/85 hover:bg-[#17253a]'
            }`}
          >
            {hud.flyingMode ? 'FLY ON (H)' : 'FLY (H)'}
          </button>
          <button
            type="button"
            onClick={() => engineRef.current?.reloadGun()}
            className="rounded-lg border border-white/15 bg-[#0d1624]/88 px-2 py-1 font-mono text-[10px] font-bold text-[#fde68a] hover:bg-[#17253a] cursor-pointer"
          >
            {hud.reloading ? 'RELOAD...' : `AMMO ${hud.ammo}/${hud.maxAmmo}`}
          </button>
          <button type="button" onClick={() => setMarketOpen(true)} className="rounded-lg border border-white/15 bg-[#0d1624]/88 px-2 py-1 text-[10px] font-bold text-[#fb923c] hover:bg-[#17253a] cursor-pointer">
            Market
          </button>
          <button type="button" onClick={() => setHospitalOpen(true)} className="rounded-lg border border-white/15 bg-[#0d1624]/88 px-2 py-1 text-[10px] font-bold text-[#2dd4bf] hover:bg-[#17253a] cursor-pointer">
            Hospital
          </button>
          <button type="button" onClick={() => setCinemaOpen(true)} className="rounded-lg border border-white/15 bg-[#0d1624]/88 px-2 py-1 text-[10px] font-bold text-[#f472b6] hover:bg-[#17253a] cursor-pointer">
            Cinema
          </button>
          <button type="button" onClick={() => setBankAtmOpen(true)} className="rounded-lg border border-white/15 bg-[#0d1624]/88 px-2 py-1 text-[10px] font-bold text-[#facc15] hover:bg-[#17253a] cursor-pointer">
            ATM
          </button>
          <button type="button" onClick={() => setHomeHubOpen(true)} className="rounded-lg border border-white/15 bg-[#0d1624]/88 px-2 py-1 text-[10px] font-bold text-[#4ade80] hover:bg-[#17253a] cursor-pointer">
            Home
          </button>
          <button type="button" onClick={() => setElectionOpen(true)} className="rounded-lg border border-white/15 bg-[#0d1624]/88 px-2 py-1 text-[10px] font-bold text-[#c084fc] hover:bg-[#17253a] cursor-pointer">
            Vote
          </button>
        </div>
      )}

      {/* Cinema Hall (5-minute playable movies) */}
      <CinemaModal
        open={cinemaOpen}
        onClose={() => setCinemaOpen(false)}
        onEatPopcorn={() => engineRef.current?.spendRupeesAndHeal(0, 10)}
      />

      {/* Massive Indian Shopping Market (Idli, Dosa, Veg, Non-Veg, Sweets, Lifestyle) */}
      <IndianMarketModal
        open={marketOpen}
        onClose={() => setMarketOpen(false)}
        rupees={hud.rupees}
        ownedIds={hud.purchasedItemIds}
        onBuy={(item) =>
          engineRef.current?.spendRupeesAndHeal(item.price, item.hpRestore ?? 0, item.id) ?? false
        }
      />

      {/* Giant Multi-Speciality Hospital (Doctors, Nurses, ER, Paid Recovery) */}
      <HospitalModal
        open={hospitalOpen}
        onClose={() => setHospitalOpen(false)}
        hp={hud.hp}
        maxHp={hud.maxHp}
        rupees={hud.rupees}
        onTreat={(cost, heal) => engineRef.current?.spendRupeesAndHeal(cost, heal) ?? false}
      />

      {/* Nikunj Reserve Bank & 24x7 ATM */}
      <BankAtmModal
        open={bankAtmOpen}
        onClose={() => setBankAtmOpen(false)}
        wallet={hud.rupees}
        bankBalance={hud.bankBalance}
        onDeposit={(amt) => engineRef.current?.depositToBank(amt) ?? false}
        onWithdraw={(amt) => engineRef.current?.withdrawFromBank(amt) ?? false}
      />

      {/* Luxury Home Interior: TV, Laptop Business Manager, Bedroom & Elevator */}
      <HomeHubModal
        open={homeHubOpen}
        onClose={() => setHomeHubOpen(false)}
        rupees={hud.rupees}
        ownedBusinessCount={hud.ownedRupeeBusinessIds.length}
        onRestHeal={() => engineRef.current?.healFullAtHospital()}
        onCollectIncome={(amt, label) => engineRef.current?.grantElectionReward(amt, label)}
      />

      {/* City Elections & President Policies */}
      <PresidentElectionModal
        open={electionOpen}
        onClose={() => setElectionOpen(false)}
        onPolicyBonus={(amt, label) => engineRef.current?.grantElectionReward(amt, label)}
      />

      {/* Companion Unreal C++ Source Drawer */}
      <CitySourceDrawer
        open={sourceOpen}
        onClose={() => setSourceOpen(false)}
        walkSpeed={hud.walkSpeed}
        sprintSpeed={hud.sprintSpeed}
      />
    </div>
  );
}
