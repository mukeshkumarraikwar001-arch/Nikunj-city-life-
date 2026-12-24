export type GamePhase = 'title' | 'playing' | 'paused' | 'finished';

export type GameMode = 'rush' | 'roam';

export type ActiveVehicle = 'foot' | 'car' | 'bicycle' | 'truck' | 'plane' | 'airliner' | 'train';

export type CameraPreset = 'street' | 'chase' | 'far' | 'overhead';

export interface ACityPlayerConfig {
  walkSpeed: number;   // Unreal units (cm/s), default 600
  sprintSpeed: number; // Unreal units (cm/s), default 1000
}

export interface RewardDef {
  id: string;
  title: string;
  description: string;
  bonusCoins: number;
}

export const COIN_REWARDS: RewardDef[] = [
  { id: 'coins_10', title: 'Bronze Collector', description: 'Collect 10 coins', bonusCoins: 5 },
  { id: 'coins_25', title: 'Street Sprinter', description: 'Collect 25 coins', bonusCoins: 10 },
  { id: 'coins_50', title: 'City Explorer', description: 'Collect 50 coins', bonusCoins: 15 },
  { id: 'coins_100', title: 'Gold Champion', description: 'Collect 100 coins', bonusCoins: 25 },
  { id: 'first_car', title: 'Road Star', description: 'Drive the Sports Car', bonusCoins: 5 },
  { id: 'first_truck', title: 'Highway Trucker', description: 'Drive a Heavy Transport Truck', bonusCoins: 10 },
  { id: 'first_delivery', title: 'Cargo Boss', description: 'Complete a Truck Delivery', bonusCoins: 15 },
  { id: 'first_plane', title: 'Sky Pilot', description: 'Take off in the Airplane', bonusCoins: 10 },
  { id: 'first_target', title: 'Sharpshooter', description: 'Hit an Army Camp target', bonusCoins: 5 },
];

export interface RewardToast {
  id: number;
  title: string;
  bonusCoins: number;
}

import type { TimeOfDayMode, WeatherMode, WorldGameMode } from './indianWorldData';
import type { MissionHistoryEntry } from './infiniteWorldLogic';
import type { GraphicsQuality } from './gtaUpdateLogic';

export interface HudSnapshot {
  phase: GamePhase;
  mode: GameMode;
  worldMode: WorldGameMode;
  currentRegion: string;
  ownedBusinesses: string[];
  timeMode: TimeOfDayMode;
  weatherMode: WeatherMode;
  isDancing: boolean;
  isFlyingHelicopter: boolean;
  firstPersonManual: boolean;
  bankBalance: number;
  ownedGuns: string[];
  equippedGunId: string | null;
  completedMissions: string[];
  activeVehicle: ActiveVehicle;
  nearbyVehicle: 'car' | 'bicycle' | 'truck' | 'plane' | 'airliner' | 'train' | null;
  nearbyVehicleName: string | null;
  isGamePaused: boolean;
  coins: number;
  wave: number;
  waveCollected: number;
  waveTotal: number;
  bestCoins: number;
  speedCmPerSec: number;
  speedKmh: number;
  altitudeMeters: number;
  throttle: number; // 0..1
  isSprinting: boolean;
  isGrounded: boolean;
  combo: number;
  comboTimer: number; // 0..1 normalized
  timeRemaining: number;
  elapsedTime: number;
  walkSpeed: number;
  sprintSpeed: number;
  cameraPreset: CameraPreset;
  muted: boolean;
  lastCoinTime: number;
  hitFlash: number; // 0..1 brief bump feedback
  hurtFlash: number; // 0..1 brief damage feedback from NPCs / players
  hp: number;
  maxHp: number;
  wantedLevel: number; // 0..5 police chase stars
  bustedFlash: number; // > 0 shows BUSTED banner
  insideHouseName: string | null;
  highwayKm: number | null;
  activeAirlinerName: string | null;
  airlinerViewMode: 'window_left' | 'window_right' | 'cockpit';
  airlinerAutoFlight: boolean;
  multiplayerConnected: boolean;
  onlinePlayers: number;
  roomId: string;
  playerName: string;
  isScoped: boolean;
  isRidingBike: boolean;
  // Transport Business & Heavy Truck state
  activeJobId: string | null;
  activeJobTitle: string | null;
  activeJobCargo: string | null;
  activeJobStage: 'idle' | 'to_pickup' | 'to_dropoff';
  activeJobTargetName: string | null;
  activeJobDistanceM: number;
  activeJobTimeLeft: number;
  activeJobPayout: number;
  ownedFleetIds: string[];
  truckEngineLevel: number;
  truckCargoLevel: number;
  deliveriesCompleted: number;
  transportTotalEarned: number;
  roadFatalities: number;
  // ₹ Rupee Wallet & Shopkeeper Mission Empire
  rupees: number;
  playerX: number;
  playerZ: number;
  nearbyShopkeeperId: string | null;
  nearbyShopkeeperName: string | null;
  nearbyShopkeeperRole: string | null;
  nearbyShopkeeperBuilding: string | null;
  activeShopMissionId: string | null;
  activeShopMissionTitle: string | null;
  activeShopMissionType: string | null;
  activeShopMissionDifficulty: string | null;
  activeShopMissionRewardInr: number;
  activeShopMissionTargetName: string | null;
  activeShopMissionTargetX: number;
  activeShopMissionTargetZ: number;
  activeShopMissionDistanceM: number;
  completedShopMissionIds: string[];
  missionHistory: MissionHistoryEntry[];
  pendingMissionReward: {
    id: string;
    title: string;
    difficulty: string;
    rewardInr: number;
  } | null;
  ownedRupeeBusinessIds: string[];
  // GTA Story Mode, Open Shops, Prison & Auto-Save Resume
  hasSavedGame: boolean;
  lastSavedAt: number | null;
  graphicsQuality: GraphicsQuality;
  storyChapterIndex: number;
  completedStoryCheckpointIds: string[];
  activeStoryChapterTitle: string | null;
  activeStoryCheckpointTitle: string | null;
  activeStoryTargetName: string | null;
  activeStoryTargetX: number;
  activeStoryTargetZ: number;
  activeStoryDistanceM: number;
  purchasedItemIds: string[];
  shopkeeperEarnings: Record<string, number>;
  nearbyOpenShopId: string | null;
  nearbyOpenShopName: string | null;
  inPrison: boolean;
  prisonWorkProgress: number;
  prisonRemainingSec: number;
  prisonEscapeActive: boolean;
  // Ultimate World: Story Choices/Endings, Cutscenes, Properties, Decor, Employees, 105 Missions & Rewarded Ads
  storyChoices: Record<string, string>;
  storyScores: { civic: number; syndicate: number; shadow: number };
  storyEndingTitle: string;
  storyVoiceEnabled: boolean;
  activeCutscene: {
    chapterNumber: number;
    missionTitle: string;
    speaker: string;
    role: string;
    text: string;
    lineIndex: number;
    totalLines: number;
    isTwist: boolean;
    choicePrompt: string | null;
    choiceOptions: Array<{
      id: string;
      label: string;
      description: string;
      bonusInr: number;
    }>;
  } | null;
  ownedPropertyIds: string[];
  ownedDecorIds: string[];
  hiredEmployees: Record<string, number>;
  completedCatalogMissionIds: string[];
  activeCatalogMissionId: string | null;
  activeCatalogMissionTitle: string | null;
  activeCatalogMissionRewardInr: number;
  activeCatalogMissionTargetName: string | null;
  activeCatalogMissionDistanceM: number;
  gangName: string;
  activeAd: {
    id: number;
    reason: 'purchase' | 'interval' | 'manual';
    sponsorName: string;
    sponsorTagline: string;
    rewardInr: number;
    durationSec: number;
  } | null;
  nextAdInSec: number;
  // Auto-approaching Mission Giver NPC & 3D/HUD Guidance Arrow
  missionArrowAngleRad: number | null;
  missionArrowTargetName: string | null;
  missionArrowDistanceM: number;
  missionArrowRewardInr: number;
  missionProgressLabel: string | null;
  missionProgressPct: number | null;
  missionGiverApproaching: boolean;
  missionGiverDistanceM: number;
  incomingMissionOffer: {
    id: string;
    giverName: string;
    giverRole: string;
    title: string;
    briefing?: string;
    targetName: string;
    targetX: number;
    targetZ: number;
    rewardInr: number;
    difficulty: string;
  } | null;
  activeCompanionId: string | null;
  friendIds: string[];
  // 10s Turbo Boost, Flying Mode, Ammo/Reload & Enterable Landmark Proximity
  turboRemainingSec: number;
  turboCooldownSec: number;
  flyingMode: boolean;
  ammo: number;
  maxAmmo: number;
  reloading: boolean;
  nearHospital: boolean;
  nearCinema: boolean;
  nearBankAtm: boolean;
  unlockedRewards: string[];
  latestReward: RewardToast | null;
  webglError: string | null;
}

export interface VirtualInputState {
  moveX: number; // -1..1
  moveZ: number; // -1..1 (positive = forward / throttle)
  sprint: boolean; // sprint on foot / boost in car / descend in plane
  jumpQueued: boolean;
  climb: boolean; // Space held for plane climb
  descend: boolean; // C/Shift held for plane descend
}
